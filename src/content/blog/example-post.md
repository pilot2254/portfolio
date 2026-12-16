---
title: "Example post: every feature in one place"
date: "2026-12-11"
description: "Reference post that shows everything the blog can render. It's a draft, so it only exists in npm run dev."
tags: ["example"]
related: ["how-to-start-reverse-engineering"]
draft: true
---

This post is a cheat sheet for writing posts. Open the `.md` file next to the rendered page to see the markdown behind each part. Because it has `draft: true`, it only shows up in `npm run dev` and never gets built or deployed.

## Frontmatter

Every post starts with this block. Only `title` and `date` are required.

```yaml
---
title: "Post title"
date: "2026-12-11"
description: "Shows in the blog list, RSS, search results and link previews."
tags: ["reverse engineering", "malware"]
related: ["how-to-start-reverse-engineering"] # other posts' file names, shown at the bottom
unlisted: false # true = reachable by direct link only
draft: false    # true = only in npm run dev
---
```

## Text

Regular paragraph with **bold**, *italic*, ***both***, ~~strikethrough~~, `inline code` and a [normal link](https://example.com). Internal links work like this: [my RE guide](/blog/how-to-start-reverse-engineering).

Line breaks inside a paragraph need a `<br />` at the end of the line,<br />
like this one.

> A plain blockquote, for quoting someone or something.

---

That line above is a horizontal rule (`---` on its own line).

## Headings

Every `##` heading shows up in the table of contents. Hover a heading to see the `#` link; clicking it copies a link to that section.

### Third level

`###` headings show up indented in the table of contents.

#### Fourth level

`####` headings get an anchor link but are left out of the table of contents.

## Lists

- Unordered item
- Another one
  - Nested item
  - Another nested item

1. Ordered item
2. Second item
3. Third item

- [ ] Task list item
- [x] Finished task

## Tables

| Tool | Type | Free |
| --- | --- | --- |
| x64dbg | Debugger | Yes |
| Ghidra | Disassembler / decompiler | Yes |
| IDA Pro | Disassembler / decompiler | No |

Columns can be aligned with colons:

| Left | Center | Right |
| :--- | :---: | ---: |
| a | b | c |
| 1 | 2 | 3 |

## Callouts

> [!NOTE]
> Useful information the reader should know, even when skimming.

> [!TIP]
> Optional advice that makes something easier.

> [!IMPORTANT]
> Something the reader needs to know to get it right.

> [!WARNING]
> Something that needs attention right away because it can go wrong.

> [!CAUTION]
> Consequences of doing something risky. Good for "don't run this on your host machine".

## Code

Short block with a language. The header shows the language and a Copy button:

```cpp
#include <iostream>

int main() {
    std::cout << "hello\n";
}
```

With a file name, old style (` ```cpp:main.cpp `):

```cpp:main.cpp
int add(int a, int b) { return a + b; }
```

With a file name, new style (` ```py title="unpack.py" `):

```py title="unpack.py"
data = open("sample.bin", "rb").read()
key = 0x5A
print(bytes(b ^ key for b in data)[:64])
```

Assembly and a plain block without a language:

```asm
mov  eax, [ebp+8]
xor  eax, 0x5A
cmp  eax, 0x1337
jne  short loc_fail
```

```
plain text, no highlighting
```

### Long code

Blocks over 50 lines collapse into a preview. **Expand** opens it in place, **Open in panel** shows it in a resizable sidebar with line numbers (fullscreen on phones).

```c:decryptor.c
// Example: a tiny XOR string decryptor of the kind you find in malware.
#include <stdio.h>
#include <stdint.h>
#include <string.h>

#define KEY_LEN 8

static const uint8_t key[KEY_LEN] = { 0x13, 0x37, 0xC0, 0xDE, 0xBA, 0xAD, 0xF0, 0x0D };

typedef struct {
    const char *name;
    uint8_t     data[32];
    size_t      len;
} enc_string;

static enc_string strings[] = {
    { "c2_host",   { 0 }, 0 },
    { "user_agent", { 0 }, 0 },
    { "mutex",     { 0 }, 0 },
};

static void xor_buf(uint8_t *buf, size_t len)
{
    for (size_t i = 0; i < len; i++) {
        buf[i] ^= key[i % KEY_LEN];
    }
}

static void encrypt_demo(enc_string *s, const char *plain)
{
    s->len = strlen(plain);
    memcpy(s->data, plain, s->len);
    xor_buf(s->data, s->len);
}

static void dump_hex(const uint8_t *buf, size_t len)
{
    for (size_t i = 0; i < len; i++) {
        printf("%02X ", buf[i]);
        if ((i + 1) % 16 == 0) {
            printf("\n");
        }
    }
    printf("\n");
}

int main(void)
{
    encrypt_demo(&strings[0], "update.example.com");
    encrypt_demo(&strings[1], "Mozilla/5.0");
    encrypt_demo(&strings[2], "Global\\demo_mutex");

    for (size_t i = 0; i < sizeof(strings) / sizeof(strings[0]); i++) {
        enc_string *s = &strings[i];

        printf("[%s] encrypted:\n", s->name);
        dump_hex(s->data, s->len);

        xor_buf(s->data, s->len);
        printf("[%s] decrypted: %.*s\n\n", s->name, (int)s->len, s->data);
    }

    return 0;
}
```

## Unsafe links

For malware samples, C2 servers, phishing pages and so on. Add `"unsafe"` as the link title, optionally with a reason:

```md
[the sample](https://example.com/sample "unsafe")
[the panel](https://example.com/panel "unsafe: live C2 server")
```

Result: [the sample](https://example.com/sample "unsafe") and [the panel](https://example.com/panel "unsafe: live C2 server, don't log in or download anything"). Click one to see the warning dialog.

For indicators you don't want clickable at all, write them defanged as inline code: `hxxp://update[.]example[.]com/gate.php` or `198.51.100[.]23`.

## Images

Put images in `public/images/blog/<post-file-name>/` and link them with an absolute path. Click the image to see it full size.

![StackOverflow questions per month](/images/blog/stackoverflow-is-dying/graph.png)

GIFs work the same way: `![what it shows](/images/blog/<post-file-name>/demo.gif)`.

## Videos

Same syntax as images, with an `.mp4` or `.webm` file. MP4 (H.264) plays everywhere. Cloudflare won't deploy files over 25 MB, so put longer videos on YouTube and embed them.

```md
![what it shows](/images/blog/my-post/demo.mp4)
![what it shows](/images/blog/my-post/demo.mp4 "loop")
```

The first one gets a player. Click it and use space to play, ← → to skip 5 seconds, M to mute and F for full screen.

![Test clip: a dot moving across the frame](/images/blog/example-post/demo.mp4)

With `"loop"` it acts like a GIF: silent, repeating, plays only while it's on screen, click to pause. Use it instead of a real GIF when you can, the file is much smaller.

![Test clip on a loop](/images/blog/example-post/demo.mp4 "loop")

## Math

Inline math like $E = mc^2$ or $\sin(x)$ goes between single dollar signs. Block math goes between double ones:

$$
H(X) = -\sum_{i=1}^{n} p(x_i) \log_2 p(x_i)
$$

That one is Shannon entropy, handy for spotting packed or encrypted sections.

## Embeds

Raw HTML works, so YouTube embeds can be pasted straight from YouTube's Share → Embed. They scale to the page width automatically.

<iframe src="https://www.youtube.com/embed/AkNAlE80ejc" title="YouTube video player" frameborder="0" allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>

## Footnotes

You can add footnotes like this[^1], and they get collected at the bottom of the post[^note].

[^1]: This is the first footnote.
[^note]: Footnote labels can be words too.
