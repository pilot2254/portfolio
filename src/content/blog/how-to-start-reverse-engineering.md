---
title: "How to start Reverse Engineering"
date: "2026-01-05" # yy mm dd
description: "The roadmap I wish I had when I started: what to learn first, which tools to use, and where to practice."
related: ["reverse-engineering-tools-i-use", "how-to-start-game-hacking", "the-right-way-to-learn-a-programming-language", "pointers-in-cpp"]
tags: ["reverse engineering"]
draft: true
---

Reverse engineering is hard as fuck. I got serious about it in mid-2025, because game dev and web dev started to feel too surface level and I wanted to know what actually happens after my code compiles.

I'm not an expert and I'm still learning, so this is just the roadmap I wish I had when I started.

## Learn C or C++ first

If you can't program yet, go learn that first. And learn C or C++, not Python or JavaScript.

When you reverse a native program you're reading assembly that was compiled from something like C/C++. Python hides memory, types and pointers from you, so the first time you see `mov eax, [ebp-4]` you'll have no idea what's going on. C++ makes you deal with the stack, pointers and segfaults, and that's exactly the mental model you need.

- [C++ full beginner tutorial (6 hours, best one I've found)](https://www.youtube.com/watch?v=-TkoO8Z07hI)
- [How to learn C++ the Correct Way](https://youtu.be/kr8Hb9idWqo)

## How a computer works (the parts you need)

You don't need a CS degree, just a few basics.

The CPU reads an instruction from memory, runs it and moves to the next one. **Registers** are tiny, fast storage slots inside the CPU. The ones you'll see all the time on x64:
- `rax`, `rbx`, `rcx`, `rdx`: general purpose
- `rcx`, `rdx`, `r8`, `r9`: the first four function arguments on Windows (Linux uses `rdi`, `rsi`, `rdx`, `rcx`)
- `rsp`: top of the stack
- `rbp`: base of the current stack frame
- `rip`: the next instruction to run

`r` means 64-bit, `e` is 32-bit (`eax`), no prefix is 16-bit (`ax`).

Everything else (code, globals, heap) lives in **memory**. The **stack** is the part of memory used for function calls and local variables, and it grows downward.

Sizes: a byte is 8 bits, an `int32` / `dword` is 4 bytes, an `int64` / `qword` is 8 bytes, and a pointer on 64-bit is 8 bytes. So `mov dword ptr [rbp-4], 5` just writes a 4-byte int into a local variable.

- [How computers work (Crash Course)](https://youtu.be/QZwneRb-zqA)
- [Registers and RAM](https://youtu.be/fpnE6UAfbtU)
- [CPU Architecture Explained](https://youtu.be/GtVDTp826DE)
- [Memory Segments in C++](https://youtu.be/2htbIR2QpaM)
- [Pointers and dynamic memory, stack vs heap](https://youtu.be/_8-ht2AKyH4)

## How compilers work (the parts you need)

Compiling goes preprocessing → compiling to assembly → assembling into machine code → linking. For RE the important part is that the compiler optimizes, so `x = 5; y = x + 3;` can just become `y = 8`. That's why reversed code often looks nothing like the source.

GCC, Clang and MSVC also produce different assembly from the same code, and x86-64 and ARM are completely different instruction sets, so always check what you're looking at first.

- [How GCC compiles C program](https://youtu.be/XJC5WB2Bwrc?t=227) by Core Dumped
- [How the C++ Compiler Works](https://youtu.be/3tIqpEmWMLI) by TheCherno
- [How does a compiler work?](https://youtu.be/Fj90r4l5rds) by Nathan Baggs

## Assembly

There's no way around it. Decompilers help, but they're not perfect and you'll end up reading raw assembly at some point.

```nasm
push rbp
mov rbp, rsp
mov dword ptr [rbp - 4], 0
mov eax, dword ptr [rbp - 4]
pop rbp
ret
```

`push` and `pop` put things on and off the stack, `mov` moves data, `ret` returns. You don't need to master it before you start, learn the basics and pick up the rest as you go.

- [x86 Assembly Crash Course](https://www.youtube.com/watch?v=75gBFiFtAb8)
- [Assembly Language Tutorial (TutorialsPoint)](https://www.tutorialspoint.com/assembly_programming/index.htm)

## Tools

I wrote a whole post about [the tools I use](/blog/reverse-engineering-tools-i-use). Short version: start with [Cutter](https://cutter.re/). It shows Ghidra's decompiler output next to the assembly, which helps a lot while you're learning. x64dbg is the better debugger but has no decompiler, so it gets more useful once assembly stops scaring you.

Watch a tutorial before you open either one instead of staring at the UI confused: [Cutter by RazviOverflow](https://youtu.be/zrXA3AC_658?si=qv6ebylT5F0bwll6) (20 min) or [x64dbg by aXXo](https://youtu.be/7jtJ34Rc7jk?si=BOgvhCE68zqYOLkU).

## Crackmes

Crackmes are small programs made to be reversed. They usually ask for a password or serial, and your job is to find it or patch the check out. They're legal to reverse and small enough to actually finish.

Go to the search page on [crackmes.one](https://crackmes.one/) and use:
- **Difficulty:** 1
- **Quality:** 3.0 to 6.0 (filters out garbage)
- **Language:** C/C++, or whatever interests you
- **Arch / OS:** whatever you're on

The zips are password protected and the password is in the [FAQ](https://crackmes.one/faq). Don't try to crack the zip lol.

Creators have to say if something is malware, so well-rated level 1–3 crackmes are fine to run directly. If the description or comments mention anything sketchy, use a VM.

Run them from a terminal (`nameOfCrackme.exe`) so the window doesn't close the second the program ends.

### How I approach one

1. Run it and see what it asks for.
2. Open it in Cutter and check the strings. Something like "Correct password!" tells you where to look.
3. Find `main` and follow it to the `cmp` / `test` that decides if your input is right.
4. Figure out what it compares against (a hardcoded string? some math on your input?), then either find the right input or patch the jump.

On the really easy ones you can just search the strings for "wrong password" or "bad boy", scroll up a bit and the password is sitting right there.

I'll be making a video where I solve one step by step, and I'll link it here once it's up.

## Reverse your own code

One of the best ways to learn. Write something like this:

```cpp:main.cpp
#include <iostream>
#include <string>

int main() {
    std::string password = "secret_12345";
    std::string input;

    std::cout << "Enter password: ";
    std::cin >> input;

    if (input == password) {
        std::cout << "Correct!\n";
    } else {
        std::cout << "Wrong!\n";
    }

    return 0;
}
```

```bash
g++ -o test main.cpp
```

Open it in Cutter and compare what you wrote with what came out. Then add loops, functions and more variables, and compile with `-O2` to see how much the optimizer changes things.

## If you're here for game hacking

Unity games built with .NET/Mono are C#, so you open them in [dnSpyEx](https://github.com/dnspyex) (the maintained fork, not the original dnSpy) and read C# instead of assembly. IL2CPP Unity games are compiled to native code, so you need everything above plus [Il2CppDumper](https://github.com/Perfare/Il2CppDumper) by Perfare. My full setup is in the [tools post](/blog/reverse-engineering-tools-i-use).

## Stuff to learn later

You'll run into these on harder crackmes, so look them up when you get there:
- calling conventions
- stack frames
- heap vs stack
- anti-debugging
- packing and obfuscation
- static vs dynamic analysis

Don't try to learn all of it before you start, that's a trap.

## Last thing

You'll spend hours on an "easy" crackme and feel like an idiot. I still do sometimes. But finally cracking one feels great. My first one felt amazing, and once I did one in 12 seconds which felt even better.

So go download a level 1 crackme, load it in Cutter and start messing around. And if you find any good ones, send them my way :D
