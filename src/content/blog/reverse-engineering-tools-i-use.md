---
title: "Tools I Actually Use for Reverse Engineering"
date: "2025-12-23"
description: "The tools I use for reverse engineering and game hacking, and why I picked them."
related: ["how-to-start-reverse-engineering", "how-to-start-game-hacking", "the-right-way-to-learn-a-programming-language"]
tags: ["reverse engineering"]
draft: true
---

I've been doing reverse engineering since November 2024. I'm still pretty early, but I've tried enough tools to have opinions. It's all personal preference though, ask someone else and you'll get a different list.

## How I got here

I started with [Cheat Engine](https://www.cheatengine.org/) on games. Then in July 2025 I got my heart broken by some random ass girl who absolutely destroyed my summer holidays, and in August I switched to [crackmes](https://crackmes.one/) and actual reverse engineering instead of just goofing around in games.

## Disassemblers and debuggers

I tried IDA, Ghidra, Cutter and x64dbg.

- **[IDA](https://hex-rays.com/ida-free):** industry standard. The free version is limited as hell and Pro costs \$1k–\$9k, which I'm not paying just to learn, especially when my parents already pay \$6k a year for my school.
- **[Ghidra](https://github.com/NationalSecurityAgency/ghidra):** really good, but I didn't want to deal with the Java setup. Might go back to it later.
- **[x64dbg](https://x64dbg.com/):** good debugger, no decompiler. I still use it when I need to debug something.
- **[Cutter](https://cutter.re/):** my favourite. Fast, portable, open source, and it has [Ghidra's decompiler](https://cutter.re/docs/user-docs/features.html#decompiler) built in without the Java setup.

People act like you need IDA to do RE. You don't, at least not while you're learning.

## Memory

[Cheat Engine](https://www.cheatengine.org/), still. It's simple and does what I need.

## Unity games

For .NET/Mono Unity games I use [dnSpyEx](https://github.com/dnspyex), the maintained fork of the [original dnSpy](https://github.com/dnSpy/dnSpy). Games built with [IL2CPP](https://docs.unity3d.com/530/Documentation/Manual/IL2CPP) are native code, so for those I use [Il2CppDumper](https://github.com/Perfare/Il2CppDumper) and then Cutter.

## Python

I write automation scripts in Python (honestly, mostly AI writes them for me). When I was making cheats for GTFO (Unity, IL2CPP), Il2CppDumper spat out almost **1 million lines**, so I wrote a script that pulls out only the offsets and structures I actually needed. If you keep doing the same thing by hand, script it.

## Anti-cheat

I can't bypass serious anti-cheats yet. For something simple like **VAC** I can grab a random kernel driver, test it in a VM, pack it with my cheat and call it a day. EAC, BattlEye and Vanguard are a whole different level, I'll get there eventually (I hope).

## Where I learned

YouTube, the UnknownCheats forum, and Claude for specific questions and debugging. No paid courses.

## My workflow

**Games:** check the build files to see if it's Unity, Unreal or something else. If it's Unity, check if it's .NET or IL2CPP, and pick the tools from there.

**Crackmes:**
1. Open Cutter
2. Start doing funny shit
3. ???
4. Solve it

## Tools I wish existed

- A decompiler with AI built in, that spots repetitive patterns so I don't have to trace the same logic by hand over and over.
- A C/C++ decompiler that gives you readable code instead of a pointer mess. I'd pay for that one.

---

**TL;DR:** Cutter for disassembly and decompiling, x64dbg for debugging, Cheat Engine for memory, dnSpyEx for .NET, Python for automation. Free tools are enough while you're learning, and if someone tells you that you *need* IDA Pro to learn RE, they're full of shit.
