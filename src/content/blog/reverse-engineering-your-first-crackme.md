---
title: 'Reverse Engineering your FIRST CRACKME'
date: "2026-12-20"
description: "A step by step guide on how to reverse engineer your first crackme and get into reverse engineering."
tags: ["reverse engineering"]
related: ["how-to-start-reverse-engineering", "reverse-engineering-tools-i-use"]
draft: true
---

hey there fella, im very glad you want to learn reverse engineering even tho AI is already getting so good at it. its gonna be my pleasure to teach you as much as possible. first we have to understand some basics first, such as what are we even gonna look at, and what are the types of reverse engineering or what tools to use.

i wont be going into much of theory detail here because i already explained it in my [reverse engineering theory guide](/blog/how-to-start-reverse-engineering), but i sure will explain the least here too:

when somebody writes a program in C, they write readable code with names and comments. then a compiler turns it into machine code, which is just bytes the cpu understands. most of the names and all of the comments are gone at that point, and the exe is what you get. reverse engineering is going the other way: you have the exe and you want to figure out what the original code was doing.

there are three words you will see all the time:

- **assembly** is machine code written in a way humans can read. one line is one cpu instruction, like `mov` (copy something) or `call` (run a function)
- a **disassembler** turns the bytes into assembly. this is exact, what you see is what the cpu runs
- a **decompiler** goes one step further and tries to turn the assembly back into something that looks like C. this one is a guess. usually a very good guess, but still a guess

now when we have this done we have to understand the two main types of reverse engineering - dynamic reverse engineering and static reverse engineering.

**static** means you look at the program without running it. you open it in a disassembler, read the code, look at the strings and figure out what it would do. its safe because nothing gets executed, and you can see all of the code, even the parts that would normally never run.

**dynamic** means you run the program and watch it. you attach a debugger, stop it wherever you want, look inside the registers and memory, and go one instruction at a time. you dont have to guess what a value is, you just look at it. but you only see the code that actually ran.

neither one is better, you use both. usually you start static to find the interesting place, and then go dynamic to see what really happens there. thats exactly how we will do it in this post: first IDA, then x64dbg.

and now for the tools. if you are a beginner and you dont want to have a big painful time, then i recommend you [Ghidra](https://github.com/NationalSecurityAgency/ghidra/releases) or [IDA Free](https://hex-rays.com/ida-free), IDA is the industry standard, ive been using it for a longer time now (as seen in other of my blog posts). but if you want my honest opinion, its just about what you like. i like IDA because its straightforward, i can install it and just do my work, the f5 hotkey is very nice, the ui is nice, and speed is also very nice. and as for ghidra, ghidra is fully free even for commercial purposes, you dont pay anything, comes from the nsa itself but you have to install java dependencies and for a beginner learning project it can be uncomfortable. so i recommend you IDA. and if you get too addicted to it, you can either pay for it or crack it. i dont care

anyway

now what are even the crackmes and where do we get them? crackme is basically a built software which people distribute to reverse engineers to crack. its not illegal, and its always safe to reverse. if there is a malware (unlikely), it will be marked as one and you want to run it in a vm. each of these crackmes have their own difficulty and quality levels. there are plenty of sites for crackmes but i recommend [crackmes.one](https://crackmes.one/). you dont have to login, you can filter things easily and the crackmes are actually useful.

![crackmes.one search page with ACrack in the results](/images/blog/reverse-engineering-your-first-crackme/find-it.png)

now how do i get the crackme and run it? good question, first find any crackme you like. you want to look for low difficulty and high quality. for this tutorial i chosen [MicrosoftStorage's ACrack](https://crackmes.one/crackme/694013390992a052ab222338), its level 1 and learning quality is 3.3. its ok for beginners. you open the site and you download it.

![ACrack page on crackmes.one with the download button highlighted](/images/blog/reverse-engineering-your-first-crackme/download-it.png)

after you download it you just need to extract it. now there comes that big part that trips a lot of people. there is a zip password and some people think that the zip password is what they need to crack. please no dont do that. the password is always `crackmes.one` or `crackmes.de`, as stated [here](https://crackmes.one/faq#password-protected).

![7-Zip extract window with crackmes.one filled in as the password](/images/blog/reverse-engineering-your-first-crackme/extract-it.png)

after you do the extract the files its time to test it out first. you can either run the program normally by double clicking on it or via terminal. i prefer terminal because if the exe is just a console app and you open it and something fails, the window is just gonna disappear, so in order to see the failure or whatever, you want to run it in terminal. you do that just by going to the path where your executable is located and then just running the executable as so:

![Going to the folder with cd and running acrack.exe](/images/blog/reverse-engineering-your-first-crackme/cmd-start.png)

it asks for a nickname. we dont know it, so just type anything:

```
Mini crackme by @microsoftstorage writed on C!
Nickname: test
bad nickname! try again
```

and it ends. this looks useless but we already learned a lot:

- it wants a nickname, and it probably wants something else after that
- when we are wrong, it prints `bad nickname! try again`

remember that text. the program has to store it somewhere, and the code that prints it has to be right next to the code that checks our nickname. so if we find the text, we find the check.

## static analysis: opening it in IDA

open IDA, click **New** and pick `acrack.exe` (or just drag it in). you get a window with a lot of options. ignore all of them, IDA already recognized that its a 64-bit windows exe, so just press **OK**. then give it a few seconds to analyze the file.

now you see a lot of stuff. dont panic, for this crackme you only need these:

| key | what it does |
| --- | --- |
| `Shift+F12` | shows all strings in the program |
| `X` | shows where the selected thing is used (cross references, or xrefs) |
| `Space` | switches between graph view and text view |
| `F5` | decompiles the current function into C-like code |
| `N` | renames the selected thing |
| `Esc` | goes back |

## look at the strings first

press `Shift+F12`. a lot of these strings are junk which the compiler added, like `Mingw-w64 runtime failure:` or fifty times `GCC: (GNU) 13.2.0`. the junk is actually useful too, because it tells us this was compiled with GCC (MinGW). but look at what is at the top:

```
0x140011000  Mini crackme by @microsoftstorage writed on C!
0x140011030  Nickname: 
0x14001103B  %s[^\n]
0x140011042  CrackMeOne
0x14001104D  True!
0x140011054  Password: 
0x14001105F  t.me/Umno223
0x14001106C  Bad password, try again
0x140011085  bad nickname! try again
```

there is our `bad nickname! try again`. and there are also two strings which the program never showed us: `CrackMeOne` and `t.me/Umno223`. you can probably already guess what they are :D

you could type them in right now and be done. but then you only solved this one crackme and learned nothing for the next one, where the password wont just lie there. so lets prove it.

## follow the string to the code

double click on `bad nickname! try again`. IDA takes you to the place where the string is stored. now click on its name (`aBadNicknameTry`) and press `X`. there is only one result, and its inside of a function called `main`. press enter and you are there.

this trick, string -> xref -> code, is something you will do in almost every program you ever reverse. learn it.

> [!NOTE]
> `main` is where the code written by the author starts. here you can also just find it in the functions list on the left, because the author left the symbols (function names) in the exe. a lot of programs dont have them, and then you only see names like `sub_1400014F8`. thats why the string trick is better to know.

## reading main with F5

press `F5` while you are in `main`. IDA Free has the decompiler too, but it runs in the cloud, so you need internet for it. this is what comes out:

```c
int __fastcall main(int argc, const char **argv, const char **envp)
{
  char *v4; // [rsp+20h] [rbp-10h]
  char *Str1; // [rsp+28h] [rbp-8h]

  _main();
  printf(Format: "Mini crackme by @microsoftstorage writed on C!\n");
  printf(Format: "Nickname: ");
  scanf(Format: "%s[^\n]", Str1);
  if ( strcmp(Str1, Str2: "CrackMeOne") == 0 )
  {
    printf(Format: "True!\n");
    printf(Format: "Password: ");
    scanf(Format: "%s[^\n]", v4);
    if ( strcmp(Str1: v4, Str2: "t.me/Umno223") == 0 )
      printf(Format: "True!\n");
    else
      printf(Format: "Bad password, try again\n");
  }
  else
  {
    printf(Format: "bad nickname! try again\n");
  }
  return 0;
}
```

thats the whole crackme. the `Format:` and `Str2:` things are not part of C, its just IDA telling you the names of the parameters. and `_main()` is something MinGW puts there by itself, ignore it.

lets go through it:

1. `printf` prints text. so it prints the intro and `Nickname: `
2. `scanf` reads what you typed and saves it into `Str1`
3. `strcmp` compares two strings. **it returns 0 when they are the same.** this confuses everybody at the beginning, because 0 usually means false. here 0 means "zero differences"
4. if your nickname is `CrackMeOne`, it prints `True!` and asks for the password. if not, you get the bad nickname message
5. then the same thing again with the password, this time with `t.me/Umno223`

names like `v4` are made up by IDA, because the names of local variables are usually lost. click on `v4`, press `N` and call it `password`. then rename `Str1` to `nickname`. its a small thing here, but in a function with 40 variables it will save you.

## the same thing in assembly

you could stop at F5, but please dont. the decompiler can be wrong, some programs break it on purpose, and in x64dbg we will only have assembly. so lets look at the nickname check. go back to the assembly with `Esc`:

```asm
mov     rax, [rbp+Str1]      ; our input
lea     rdx, Str2            ; "CrackMeOne"
mov     rcx, rax             ; Str1
call    strcmp
test    eax, eax
jnz     short loc_1400015BD  ; "bad nickname! try again"
```

its only 6 lines:

- on 64-bit windows the first argument of a function goes to `rcx` and the second one to `rdx`. so this is `strcmp(our input, "CrackMeOne")`
- the result of a function comes back in `rax`. `eax` is just the lower half of it
- `test eax, eax` checks if `eax` is zero
- `jnz` means "jump if not zero". not zero means the strings are different, so it jumps to the bad message. if its zero, it doesnt jump and continues to `True!`

so call, test, jump. this is how an `if` with a function call looks in assembly, and you will see it everywhere. press `Space` to see it as a graph: at the `jnz` it splits into two arrows. green is when the jump happens, red is when it doesnt.

the password check is the same 6 lines again, just with `t.me/Umno223` and a jump to `loc_1400015AC`.

## does it work?

```
Mini crackme by @microsoftstorage writed on C!
Nickname: CrackMeOne
True!
Password: t.me/Umno223
True!
```

congrats, you just cracked your first crackme :D

## two bugs the author didnt notice

we are done, but if you read the code carefully, there are two weird things in it. looking for stuff like this is how you get better.

**the first one is `%s[^\n]`.** the author probably wanted `%[^\n]`, which reads the whole line. but with the `s` there, its a normal `%s`, which stops at the first space. the rest of what you typed just waits for the next `scanf`. so you can type both answers at once into the nickname and it solves itself:

```
Nickname: CrackMeOne t.me/Umno223
True!
Password: True!
```

**the second one is worse.** look at the variables again:

```c
char *v4;
char *Str1;
```

these are pointers, so they should hold an address of some memory where the text can be saved. but nobody ever gives them an address. there is no `malloc`, no array, nothing. `scanf` just takes whatever random value was left on the stack and writes your nickname there. this program should crash, and it only works by luck. (if pointers are still black magic for you, i have a [post about them](/blog/pointers-in-cpp).)

so where does our nickname actually go? IDA cant tell us, because that value only exists when the program is running. and thats exactly where static analysis ends and dynamic analysis starts.

## dynamic analysis: opening it in x64dbg

download [x64dbg](https://x64dbg.com/), extract it and run `x64dbg.exe`. there is also `x32dbg.exe`, thats for 32-bit programs, and our crackme is 64-bit. then press `F3` and open `acrack.exe`.

these are the keys you need:

| key | what it does |
| --- | --- |
| `F9` | run until something stops it |
| `F2` | put a breakpoint on the selected line (or remove it) |
| `F8` | run one line, and if its a `call`, run the whole function |
| `F7` | run one line, and if its a `call`, go inside of it |
| `Ctrl+G` | go to an address |

a **breakpoint** means "stop here". the program runs normally, and when it gets to that line, it freezes and you can look at everything.

when you open the crackme, its already frozen, but not in our code. look at the title of the window, it says `ntdll.dll`. thats windows still preparing the program. so press `F9`. it will stop again, and again, because x64dbg stops by default at a few places before `main` (TLS callbacks and the entry point). thats normal, nothing is broken. for me it was 3 stops. keep going until the status says `acrack.exe` and `EntryPoint`.

## why are the addresses different?

in IDA our first `strcmp` was at `0x140001547`. if you go to that address in x64dbg, there is nothing. for me its at `0x7FF6C85E1547`, and for you it will be something else again.

this is **ASLR**. windows loads the program to a random address so its harder to exploit. IDA never runs the program, so it just shows the address the file asks for. but look at the end of both addresses:

```
IDA      0x140001547
x64dbg   0x7FF6C85E1547
```

both end with `1547`. only the start (the base) moves, the distance from it is always the same. so press `Ctrl+G` and write this:

```
acrack:base+1547
```

x64dbg puts in the real base for you. this works for every address: take it from IDA, cut off the `0x140000000` and add the rest to the base.

> [!TIP]
> you can also find it without IDA. right click in the code, then **Search for -> Current module -> String references**, and double click on `bad nickname! try again`. its the same string trick as before. just do it when you are already in `acrack.exe`, because "current module" is the one you are looking at.

## stop at strcmp and read the password

you should see this:

```asm
mov     rax, qword ptr ss:[rbp-8]
lea     rdx, qword ptr ds:[7FF6C85F1042]
mov     rcx, rax
call    <JMP.&strcmp>
test    eax, eax
jne     acrack.7FF6C85E15BD
```

its the same 6 lines as in IDA. x64dbg just writes `jne` (jump if not equal) instead of `jnz`, but its the same instruction. and there is no `Str1`, only `[rbp-8]`, which is where that variable really lives on the stack.

click on the `call` line, press `F2` so it turns red, and then `F9`. now the program is running and waits for you, so go to its console window, type `test` and press enter. x64dbg stops it right before the `strcmp`.

now look at the registers on the right:

```
rcx = 0x12F382813E0   "test"
rdx = 0x7FF6C85F1042  "CrackMeOne"
```

there it is. your input in `rcx`, and the right answer in `rdx`. we didnt have to understand any code for this, the program prepared both strings and we just looked at them at the right moment.

here it looks like more work than in IDA. but imagine a crackme where the password is encrypted and gets decrypted only when the program runs. in IDA you see garbage, but if the program compares it with `strcmp` at the end, it has to be readable right here. this is why dynamic analysis is so strong.

## lying to the program

press `F8` to go over the `strcmp`. now `rax` is `1`. thats not 0, so the strings are different, exactly like we said before.

press `F8` again to go over the `test`. this is the part which is hard to imagine from text: `test` doesnt save its result to a register, it changes **flags**. flags are tiny values in the cpu which are only 0 or 1. we care about `ZF`, the zero flag. its 1 when the result was zero, and `jne` jumps only when its 0.

now `ZF` is `0`, so the `jne` is going to jump to the bad nickname message. but we are in a debugger and we can change anything. double click on `ZF` in the registers so it becomes `1`, and press `F8`.

it didnt jump. the program continues to `True!` and asks for the password, even though our nickname is `test`. the check worked fine, we just changed the answer after it :D

## making it permanent

doing this every time would be annoying, so lets change the program itself. this is called **patching**.

click on the `jne`, right click, **Binary -> Fill with NOPs** and confirm it. `nop` is an instruction that does nothing. so where the program had a decision, now it has nothing and it always continues to `True!`:

```
before:  75 6D    jne acrack.7FF6C85E15BD
after:   90 90    nop, nop
```

do the same with the second `jne`, after the password `strcmp`. its at `acrack:base+1599`, and it changes from `75 11` to `90 90`. then press `Ctrl+P`, click **Patch File** and save it under a new name, like `acrack_patched.exe`. never overwrite the original, you will want it back.

and now it takes anything:

```
Mini crackme by @microsoftstorage writed on C!
Nickname: test
True!
Password: wrong
True!
```

4 bytes changed and the whole protection is gone.

> [!NOTE]
> a lot of crackmes say "no patching" in the description, because they want you to find the real password or write a keygen. so patch to learn, but check the rules before you call it solved.

## so where did our nickname go?

back to the bug from before. `main` never gave those two pointers an address, so lets look at what was in them. restart with `Ctrl+F2`, put a breakpoint on `acrack:base+1505` (the first line after `_main()`) and look at the stack around `rbp`:

```
[rbp-10] = 0x12F382813C8   <- the password goes here
[rbp-8]  = 0x12F382813E0   <- the nickname goes here
```

nobody in `main` put them there, but they are not random garbage, they are real addresses on the heap. thats why it doesnt crash.

i wanted to know who left them there, so i put a hardware breakpoint on those two places. it stops the program every time somebody writes there. it was the startup code, the stuff that runs before `main`. it used the same part of the stack, finished, and left its old values behind. then `main` took that place and never cleaned it.

and the password one is really funny. `main` gets a list called `argv`, with the path of the program first and then everything you wrote after it in the terminal. for me that list was at `0x12F382813C0`, and each item has 8 bytes. so `0x12F382813C8` is the second item. **your password gets written over the list of command line arguments.** nobody notices, because the author never uses it.

so the crackme works only because the startup code accidentally left two usable addresses in the right places. with a different compiler it could crash on the first input. if you write C, always give your pointers some memory, or just use an array:

```c
char nickname[64];
scanf(" %63[^\n]", nickname);
```

## what now

look at what you did today. you found the important code from one string, read it in C and in assembly, proved it in a debugger, changed the result of a check, patched the exe and found a bug the author doesnt know about. this is the same process i use on bigger things, they just have more code and more ways to annoy you.

so now:

1. do this crackme again, but without reading this post
2. go to [crackmes.one](https://crackmes.one/) and take another level 1 crackme. then five more
3. when they get boring, go to level 2, where the password is usually calculated from your name and not just written there

and if you get stuck, thats normal. i get stuck all the time. take a break, come back and look at it again.

good luck fella, and if you crack something cool, let me know :D
