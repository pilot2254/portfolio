---
title: 'a static look at anticheat expert in arena breakout: infinite'
date: "2026-12-24"
description: "static reverse engineering of the anticheat expert (ACE / tencent) stack as it ships with arena breakout: infinite on steam. everything here is measured off the on-disk binaries and the live service registry, or its called out as unknown. nothing is guessed."
tags: ["reverse engineering"]
related: ["how-to-start-reverse-engineering", "reverse-engineering-tools-i-use", "clickfix-gta-v-chrome-stealer"]
---

> [!NOTE]
> also available at [unknowncheats](https://www.unknowncheats.me/forum/anti-cheat-research/787565-anticheat-expert-ace-tencent-component-attack-surface-map-static.html)

this is the full arc, architecture, one hardening bug i reported to tencent, and their reply. no bypass, no evasion, nothing that helps a cheat get past ACE. the one finding that touches a privilege boundary went through tencent first and they assessed it as not exploitable. i agree with them and ill show why, because the rejection is as useful to document as the finding

## the short version

ACE ships as a layered stack: five-ish kernel drivers, two elevated user-mode services, and a pile of DLLs loaded into the game. i inventoried and hashed all of them.

the kernel drivers dont all chain the same way. most go through microsoft's attestation/WHQL signer. exactly one, ACE-GAME.sys, carries tencent's own cert.

the heavy drivers are wrapped in tencent's code-virtualization obfuscator. a .tvm0 section can be up to 94% of the file. thats why stock IDA on ACE-ADVT.sys runs for an hour and still wont show you the IOCTL handler: the handler is a native stub that jumps straight into the VM.

the most reachable privilege boundary isnt the kernel at all. its the elevated user-mode service ACE-Service64.exe, about 5% virtualized, talking over a named pipe with no OS-level caller auth.

i found one concrete bug there: the service's crash-dump code does path-based file ops under C:\ProgramData with no reparse-point protection. i reported it to tencent's TSRC. they confirmed the behavior but ruled it a hardening gap, not a privilege escalation, and they were right. the full exchange is below.

environment: windows 11 build 26300. game build pulled 2026-12-10. nothing was run during analysis, the stack was sitting Stopped. hashes are SHA-256. addresses are VAs at the preferred image base (0x140000000) unless i say otherwise, and at runtime ASLR/KASLR moves them.

## how i worked

same rules i use for malware writeups.

every build-dependent value, offset, address, SDDL, device name, struct field, is read out of a binary or the live system, or its written down as unknown. i dont let "unknown" and a real value blur together. i note whether a number is a file offset, an RVA or a VA, and i keep in mind static VAs are pre-ASLR.

static first. the analysis box was not a VM, and ACE is a kernel anticheat with anti-debug and anti-tamper, so i ran zero dynamic or debugger steps. all of this came out of pefile and capstone, string and section work, and read-only registry and service queries. that last constraint matters, and it bit me at the end, which ill get to.

## component inventory

three locations matter. the persistent install at C:\Program Files\AntiCheatExpert\, the game's shipped staging set under ...\ABInfinite\Binaries\Win64\AntiCheatExpert\, and the drivers deployed to C:\WINDOWS\system32\drivers\.

### kernel drivers

| file | filever | signer (CN) | SHA-256 (prefix) |
|---|---|---|---|
| ACE-BASE.sys | 1.0.2603.17210 | MS Windows Hardware Compatibility Publisher | FF81F808... |
| ACE-ADVT.sys | 1.0.2611.17272 | MS Windows Hardware Compatibility Publisher | 18B00E94... |
| ACE-GAME.sys | 1.0.2508.1 | Tencent Technology (Shenzhen) | 2B6DB055... |
| ACE-CORE.sys / .sys2 / .sys3 | 28.7 / 30.1 / 1.0 (varies) | MS Windows Hardware Compatibility Publisher | distinct |
| ACE-CORE.sysa / .sysa2 | 0.6.6.6 / 21.0.2506.56 | MS Windows Hardware Compatibility Publisher | distinct |
| ACE-SSC-DRV64.sys | 0.1.2510.522 | MS Windows Hardware Compatibility Publisher | 0C76F917... |

### user-mode services and exes

| file | filever | signer | role (measured / inferred) |
|---|---|---|---|
| ACE-Service64.exe | 29.2.2607.240 | ACEVILLE PTE LTD | service "AntiCheatExpert Protection" |
| SGuardSvc64.exe | 1.0.2508.45 | ACEVILLE PTE LTD | service "AntiCheatExpert Service" (SGuard) |
| SGuard64.exe / SGuardUpdate64.exe | 1.0.2508.45 | ACEVILLE PTE LTD | SGuard agent / updater |
| ACE-Setup64.exe / Uninstaller.exe | 29.2.2607.287 | ACEVILLE PTE LTD | bootstrap / uninstall |

### in-process DLLs (loaded into the game, inferred)

ACE-Base64.dll (74 MB), ACE-DRV64.dll (25 MB), ACE-DFS64.dll (31 MB), plus ACE-ATS64, ACE-CSI64, ACE-IDS64, ACE-IDW64, ACE-PBC-Game64, ACE-SSC64, ACE-Safe, ACE-Trace, SGuardAgent64. all ACEVILLE-signed.

### two signing trust paths

didnt expect this one. the kernel drivers dont all chain the same way. most, every ACE-BASE/ADVT/CORE*/SSC-DRV driver, are signed through microsoft windows hardware compatibility publisher, the attestation/WHQL path. ACE-GAME.sys is the exception, signed with tencent technology (shenzhen)'s own vendor cert, and its the only driver that is. the user-mode code all chains through ACEVILLE PTE LTD, ACE's singapore entity.

ACE-GAME being the odd one out, vendor-signed, the smallest driver, and the only one made with a non-secure device, kept it on my watchlist.

## load flow: whats persistent, whats conjured at runtime

reading the live service registry (read-only) splits whats actually on disk from whats only staged while the game runs.

registered and present at rest:
- ACE-ADVT, kernel driver, demand-start, at system32\drivers\ACE-ADVT.sys. the persistent monitor.
- ACE-GAME, kernel, demand-start. its system32 copy is byte-for-byte the shipped file.
- "AntiCheatExpert Protection" (ACE-Service64.exe) and "AntiCheatExpert Service" (SGuardSvc64.exe). both elevated.

registered but staged only at runtime, files absent when the game is idle:
- ACE-CORE101308/201308/301308.sys, three version-tagged core drivers dropped into the install dir.
- ace-game-0.sys, a renamed copy of ACE-GAME dropped into system32\drivers per session. ACE-GAME.sys references \SystemRoot\System32\drivers\ace-game-0.sys internally.

one thing stands out by being absent: ACE-BASE. the driver exists on disk and makes a device, but its not a registered service. loaded on demand and torn down, not left resident. so the shape is a bootstrap/service layer that stages, renames and loads drivers on demand, keeps little resident, and rotates version-tagged images. that runtime renaming is itself an anti-static-pinning move.

## the kernel devices, and who can open them

every ACE driver that wants a user-mode client makes a device object and a \DosDevices symlink. for any kernel attack surface the question is who gets to open it. thats the security descriptor passed at creation, pulled statically from each driver's embedded SDDL strings and imports.

| user path | create API | embedded SDDL | who can open (by design) |
|---|---|---|---|
| \\.\ACE-BASE | IoCreateDeviceSecure | D:P(A;;GA;;;BA) | administrators only |
| \\.\ACE-ADVT | IoCreateDeviceSecure | D:P(A;;GA;;;SY)(A;;GA;;;BA) | SYSTEM + administrators |
| \\.\ACE-SSC-DRV64 | IoCreateDeviceSecure | D:P(A;;GA;;;SY)(A;;GA;;;BA) | SYSTEM + administrators |
| \Device\ACE-CORE? (no symlink surfaced) | IoCreateDeviceSecure | D:P(A;;GA;;;BA) | administrators only |
| \Device\ACE-GAME (no symlink surfaced) | IoCreateDevice (plain) | none | default SD, open question |

A;;GA;;;BA grants GENERIC_ALL to builtin administrators, the ...;SY variant adds local system, and D:P is a protected DACL with no inheritance. theres no WD/IU/AU (everyone, interactive, authenticated) entry on any device.

plainly: on every ACE device with a user-mode symlink, the designed descriptor keeps a non-admin out. the classic "open \\.\SOMEDRIVER as a normal user and fuzz" move is closed before it starts. the one driver on plain IoCreateDevice with no descriptor is ACE-GAME.sys, but it exposes no user-mode symlink i could find.

caveats i wont paper over: these SDDL strings and the IoCreateDeviceSecure imports are present, but i havent proven in disasm that a given SDDL is the exact arg bound to a given named device, and for ACE-ADVT the descriptor is built a less obvious way. i also tried no runtime open. treat "non-admin: no" as the designed descriptor, pending a disasm binding and a live check.

## why IDA sat there for an hour: tencent code virtualization

i pointed IDA at ACE-ADVT.sys, 7 MB, and auto-analysis ran an hour without finishing. thats not IDA being broken, its measuring something:

```
.text   vsize 0x48ecc (~298 KB)   entropy 6.12   native code
.tvm0   vsize 0x649000 (~6.59 MB) entropy 6.78   R/X   <- 94% of the file
```

.tvm0 is a tencent VM code-virtualization section, their vmprotect equivalent. native .text is a slim ~298 KB. the other 6.6 MB is virtualized handler code, and IDA was trying to auto-analyze it as normal functions. the entropy 6.78, rather than north of 7.9, is the signature of structured virtualized code, not packed/encrypted data.

virtualization is applied selectively, component by component:

| component | .tvm0 share | native .text |
|---|--:|--:|
| ACE-ADVT.sys (kernel) | ~94% | ~298 KB |
| ACE-GAME.sys (kernel) | ~90% | small |
| ACE-BASE.sys (kernel) | ~74% | ~704 KB |
| ACE-Service64.exe (service) | ~5% | ~2.07 MB |
| SGuardSvc64.exe (service) | ~41% | ~919 KB |

the heavy monitors are almost all virtualized. the elevated service is almost all native. hold onto that last row.

### the dispatch is native, the handler is virtualized

working from pefile and capstone, i traced ACE-ADVT's driver init. DriverEntry (entry point in INIT) and the device and dispatch registration are native and clean. the registration fills DRIVER_OBJECT->MajorFunction[]:

```
MajorFunction[IRP_MJ_CREATE]         (+0x70) = 0x1400016b0   native
MajorFunction[IRP_MJ_CLOSE]          (+0x80) = 0x140001680   native
MajorFunction[IRP_MJ_DEVICE_CONTROL] (+0xe0) = 0x140001730   -> jmp 0x1401f9fb0 (.tvm0)
```

so the IOCTL entry at 0x140001730 is a one-line native stub that jumps into .tvm0. the handler body, the IOCTL switch, the per-IOCTL validation, the primitives, is virtualized. about 43 of these jmp .tvm0 trampolines in .text. so even a finished IDA run wont hand you ACE-ADVT's IOCTL logic, the decompiler just shows a jump into VM bytecode. getting past that means VM devirtualization (a big separate effort) or dynamic observation at the native boundaries. neither is a stock-IDA task.

two more notes on this driver. IoCreateDeviceSecure isnt in its import table, but the string is there and MmGetSystemRoutineAddress is imported, so the secure-device API is resolved dynamically. and it imports the raw security-descriptor builders plus SeAccessCheck, so it can build its ACL programmatically and run its own checks. behaviorally it pulls in physical-memory mapping (MmMapIoSpace, MmGetPhysicalAddress, MmGetVirtualForPhysical), process attach/inspect (KeStackAttachProcess, ZwOpenProcess), file scanning, KeIpiGenericCall, ZwUnloadDriver. broad kernel-monitoring surface. ACE-CORE's leaked PDB path and its imports of the HID/input stack (mouclass, kbdclass, i8042prt, hidclass, virtualhid) point at input-device and injected-input monitoring.

## ACE-BASE: a self-protection minifilter with native hooks and VM-held policy

ACE-ADVT showed one half of the pattern, native dispatch glue in front of a virtualized handler. ACE-BASE.sys shows the other half, and its more interesting, because here the handler bodies are native and its the policy data thats in the VM.

of the four drivers on disk at rest, ACE-BASE is the one filesystem minifilter, measured from imports: it pulls the full fltmgr file-IO set, FltCreateFileEx, FltReadFile, FltWriteFile, FltSetInformationFile, FltGetFileNameInformation(Unsafe), FltParseFileNameInformation, FltUnregisterFilter. ACE-ADVT only uses fltmgr pushlocks, ACE-GAME only the name-lookup helpers, ACE-SSC-DRV64 nothing. FltRegisterFilter isnt in the import table, only FltUnregisterFilter is, and MmGetSystemRoutineAddress is imported, so the register call is resolved dynamically, same trick as ADVT.

the registration data is static and readable. a FLT_REGISTRATION at 0x1400adc70, version 0x0202, with an operation-callback array at 0x1400adbb0 for exactly:

```
IRP_MJ_CREATE                           pre 0x14006f584  post 0x14006f4cc
IRP_MJ_SET_INFORMATION                  pre 0x14006f5d4  post 0x14006f514
IRP_MJ_CLEANUP                          pre 0x14006f55c  post 0x14006f4a8
IRP_MJ_ACQUIRE_FOR_SECTION_SYNC (0xff)  pre 0x14006f5fc  post 0x14006f538
IRP_MJ_READ                             pre 0x14006f5ac  post 0x14006f4f0
```

CREATE, SET_INFORMATION, CLEANUP, section-sync and READ. not FILE_SYSTEM_CONTROL, not WRITE. that hook set, opens and reads plus section-sync, looks like file and mapped-image integrity monitoring. InstanceSetup at 0x14006b904 is a five-instruction leaf that returns STATUS_FLT_DO_NOT_ATTACH only for volume device type 3 (CD-ROM filesystem) and SUCCESS otherwise, so it attaches to every ordinary disk and network volume.

each registered pre-op isnt the logic, its a dispatcher thunk. the CREATE pre-op at 0x14006f584:

```
cmp  byte [0x1401efe28], 0      ; a global enable flag
mov  eax, 1                      ; default verdict: SUCCESS_NO_CALLBACK, pass through
je   .skip
mov  r9, [0x1401efdd0]           ; handler pointer, filled in at runtime
test r9, r9
je   .skip
call r9                          ; the installed handler decides
.skip:
ret
```

all five pre-ops share that enable flag at 0x1401efe28, and each reads its handler pointer from a slot table at 0x1401efdd0, pointers that sit in BSS, zero on disk, written at runtime. the installer at 0x14006f624 refuses to install anything unless the enable flag is already non-zero, and a single native site at 0x140042450 wires up the slots with native .text handlers: CREATE to 0x1400419b0, SET_INFORMATION to 0x140041b80, plus three more.

so unlike ADVT, the handler bodies are native and readable. the CREATE handler gates on a second "filter active" byte and acts on delete-intent creates; the SET_INFORMATION handler filters the info class to rename, disposition (delete) and link, pulls the target file name, and hands to a name worker. that shape, watching deletes/renames/links by name, is textbook self-protection: a driver keeping its own files from being tampered with.

the wall here is different from ADVT's. the workers dont compare names against inline strings, they look names up in a table rooted at 0x1401d6e88 via a lookup at 0x14006d128. both things that decide behavior, the enable flag at 0x1401efe28 and the protected-name table at 0x1401d6e88, are only ever written to zero by native code. the one native write to the table root is a teardown clear; every other native reference is a read; nothing native arms the flag or inserts an entry. both are populated from .tvm0. so you can see the mechanism (its a minifilter, these are its hooks, it protects by name) but not the policy (which paths, when armed) without devirt or a live look.

## the soft spot is in user mode

if the kernel devices are admin-gated and the drivers are virtualized, wheres the reachable surface. that 5% row. ACE-Service64.exe, the elevated "AntiCheatExpert Protection" service. 2 MB of native code, 331 imports, no VM in the way, and a privilege boundary: a SYSTEM service a normal-privilege game process talks to.

its imports and strings map the surface:
- a named-pipe server: CreateNamedPipeW, ConnectNamedPipe, PeekNamedPipe, SetNamedPipeHandleState.
- file-mapping plus curl and openssl, a network/update/telemetry path.
- a custom binary deserializer, named in RTTI as AntiCheatExpert::SecConfigImpl::Serialization::BinaryInputArchive.
- microsoft detours (.detourc / .detourd sections), API hooking inside the service.

### the pipe, at the call site

at 0x140013d89, CreateNamedPipeW is called with \\.\pipe\ plus a runtime-built suffix, PIPE_ACCESS_DUPLEX, message-mode, PIPE_UNLIMITED_INSTANCES (255), 0x1000 buffers, and lpSecurityAttributes NULL. i traced the xor esi,esi into the seventh stack arg. a NULL SA means the pipe inherits the default DACL from the SYSTEM token.

a false lead worth flagging: the binary has the wide-open SDDL strings D:(A;;GA;;;WD)(A;;GA;;;AN), everyone plus anonymous. easy to shout the pipe is world-accessible. but those strings have zero code xrefs, theyre unused. the only SDDL actually bound anywhere is the service's own SCM descriptor, SYSTEM plus admins. so i dropped it.

### no OS-level caller auth

does the service check who connected. i searched the import table and all 25 GetProcAddress sites. every windows client-identity primitive is absent, no ImpersonateNamedPipeClient, no GetNamedPipeClientProcessId, no CheckTokenMembership, no AccessCheck, no GetTokenInformation. the service never learns which process connected. no PID, token, SID, impersonation. with the NULL-SA default DACL on top, theres no OS-level caller auth at the pipe boundary.

one honest limit. "no OS-level auth" is proven. "no auth at all" is not. a protocol can still gate messages with an app-level HMAC. the binary has crypto strings, but they match the bundled openssl/curl rather than obviously belonging to the pipe protocol, so i leave the message-level question open.

### the deserializer

through the BinaryInputArchive RTTI i reached its vtable and buffer layout: +0x08 cursor, +0x0c capacity, +0x10 length, +0x18 data. the block-read primitive is bounds-checked, it wants the length 16-byte aligned and no bigger than whats remaining, so a naive oversized-length OOB read is defended. the reserve/grow path uses 32-bit math for pos + need, a classic integer-overflow pattern, but its likely the write/serialize side and i havent shown attacker-controlled sizes reach it.

so no confirmed bug here, just a precisely mapped surface: an elevated service, no OS-layer caller auth, a hand-rolled parser whose easy bugs are guarded, one integer-width lead whose reachability is unproven. the link from the wire to the parser runs through the service's indirect, obfuscated dispatch, which is where static stops paying off and a dynamic trace would take over.

## the one concrete bug, and why tencent said no

this is the part i reported, and the part i got a lesson from. the crash-dump handling in ACE-Service64.

### what i found

the SYSTEM service builds a crash-dump path by appending \CrashDumps\ to SHGetFolderPathA(CSIDL_COMMON_APPDATA), so under C:\ProgramData\AntiCheatExpert\. over the life of a dump it makes the directory, creates/truncates the dump file, sets the file DACL, and deletes the file, all with path-based win32 *A APIs and none of them opening with FILE_FLAG_OPEN_REPARSE_POINT.

measured (VAs at base 0x140000000):

```
base path   SHGetFolderPathA(CSIDL_COMMON_APPDATA = 0x23)  @0x1400321f1
            "\CrashDumps\" @0x1401fdce0, concatenated in 0x140031900
dir create  0x14002b217: GetFileAttributesA tests only 0x10 (DIRECTORY), not 0x400 (REPARSE_POINT);
                         CreateDirectoryA(dir, NULL)   ; NULL security attributes -> default inherited DACL
dump write  0x14002902d: CreateFileA(..., GENERIC_WRITE, CREATE_ALWAYS, ...)  no FILE_FLAG_OPEN_REPARSE_POINT
dump read   0x1400327a0: CreateFileA(..., OPEN_EXISTING, ...)  no reparse flag
DACL set    0x1400328a0: GetNamedSecurityInfoA @0x14003291e, EXPLICIT_ACCESS = Everyone / GENERIC_ALL (0x10000000)
                         / SET_ACCESS, SetEntriesInAclA @0x140032951, SetNamedSecurityInfoA @0x14003298f
delete      0x140028aa0: DeleteFileA([rdi+8]) @0x140028b35
```

and the precondition, measured with icacls: C:\ProgramData gives normal users BUILTIN\Users:(CI)(WD,AD,WEA,WA) (create files + subdirs) plus CREATOR OWNER:(OI)(CI)(IO)(F), and C:\ProgramData\AntiCheatExpert doesnt exist on a clean install until the service makes it. so a normal user can pre-create and own ...\AntiCheatExpert\CrashDumps and drop a directory junction there, no race needed.

that looked like the classic programdata-junction SYSTEM write/delete primitive, so i wrote it up and sent it to tencent's TSRC.

### what they said back

they confirmed every fact above, then explained why it isnt a privilege escalation. the short version, and theyre right on all of it:

- a junction redirects the directory prefix, not the filename. the dump filename is generated by the service's own logic, so the create, DACL-set and delete all land on a file the service itself just made, not on a pre-existing file i chose. without control of the leaf filename theres no "arbitrary file write" or "arbitrary delete" target, which is exactly what those primitives need.
- the trigger isnt controllable. the path only runs when ACE-Service itself crashes, and a normal user cant reliably cause that.
- the resulting file cant be turned into code execution. its content is service-generated and nothing loads or runs it as SYSTEM.
- and a correction i earned: CreateDirectoryA(dir, NULL) passes NULL security attributes, which gives the new directory the default inherited DACL. its not a "NULL DACL" (an empty descriptor that grants everyone). i had used the wrong term.

their verdict: a hardening deficiency (it should still open with reparse protection and validate ownership) but not a demonstrated standard-user-to-SYSTEM escalation. no reward.

### what i take from it

i think the call is correct, and the mistake was mine in two places. i used "NULL DACL" when i meant default inherited DACL, which is just wrong. and the bigger one: my impact section asserted arbitrary write / arbitrary DACL / arbitrary delete as if the chain were closed, when my own evidence notes had the two load-bearing pieces, a controllable filename and a reliable trigger, sitting in the "not proven" column the whole time. i hold my malware writeups to measured-vs-assumed-vs-unknown and i let the external report's impact section drift off that discipline. a vendor security team is exactly who will catch that, and they did.

the finding is real as a hardening gap. its not a vuln, and documenting why not is more useful than pretending otherwise.

## whats hard, whats soft

a fair scorecard.

hardened: the kernel device ACLs, admin or SYSTEM-only on everything with a user symlink. heavy virtualization of the drivers' sensitive logic, extending to policy data (ACE-BASE keeps its enable switch and protected-name table populated only from the VM). dynamic API resolution. runtime driver staging and renaming. anti-debug imports. the deserializer's per-field length guards.

softer, worth a closer look: an elevated user-mode service thats mostly native, reachable over a named pipe with no OS-level caller auth, parsing attacker-influenceable messages with a hand-rolled binary archive. the crash-dump path handling is in that service too, and while it isnt a privesc, "path-based file ops as SYSTEM with no reparse protection" is still the right kind of thing to keep poking at, next to a controllable trigger if one ever turns up.

## status: measured, assumed, open

measured: all hashes, versions, signers. the two signing trust paths. registered services and whats staged at runtime. device names and per-driver create API. embedded SDDLs. the .tvm0 shares. ACE-ADVT's native dispatch and the DEVICE_CONTROL stub into .tvm0. ACE-BASE as the minifilter, its FLT_REGISTRATION, operation set, all-volumes-but-CD attach, native pre-op handlers, and VM-held policy. the service's pipe params and NULL SA, the absence of all client-identity APIs, the BinaryInputArchive layout and guarded block-read. the crash-dump path construction, the missing reparse flags, and the programdata precondition.

assumed or inferred: which service stages which driver, the in-process DLL injection, the ACE-CORE to *1308 mapping, the plugin roles, and that the pipe is reachable by the non-admin game client by design.

unknown or not done: the exact SDDL-to-device binding, ACE-GAME's default device security and how its reached, the virtualized IOCTL tables and their validation, the live pipe name and its effective DACL, whether inbound messages carry an app-level signature, whether the deserializer integer-width lead is attacker-reachable, and whether any reliable low-priv trigger exists for the crash-dump path. all need VM devirtualization or a dynamic trace, which i kept out of this static, non-VM pass.

i stopped where static stops paying off. at the virtualization wall for the kernel, at the obfuscated dispatch for the service, and at the chain-closing steps for the crash-dump bug that a static, non-VM pass just cant reach.

...have a nice day my friend