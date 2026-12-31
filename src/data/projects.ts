export interface Project {
  title: string;
  year: number;
  description: string;
  tags: string[];
  github?: string;
  link?: string;
  /** the project runs on this site: its page is src/pages/projects/<slug>.astro */
  slug?: string;
  /** paths under /public, e.g. "/images/dagoose/1.png" */
  images?: string[];
  /** not finished yet: listed first, under "In development" instead of a year */
  inDevelopment?: boolean;
  /** position on the home page (1 = first); leave it out to keep the project off it */
  featured?: number;
}

const img = (dir: string, ...files: string[]) => files.map((f) => `/images/${dir}/${f}`);

// newest first inside each year; the projects page groups by year, unfinished ones on top
export const projects: Project[] = [
  {
    title: "SeraphFPS",
    year: 2028,
    inDevelopment: true,
    description: "Multiplayer FPS in Unreal Engine 5.8, originally built for a friend but then i got more into it",
    tags: ["Unreal Engine 5", "C++", "Multiplayer"],
    //github: "https://github.com/pilot2254/seraph-fps",
    link: "https://redfox-studios.com/games/seraph",
    images: img("seraph", "1.jpg", "2.jpg", "3.jpg", "4.jpg", "5.jpg", "6.jpg", "7.jpg", "8.jpg", "9.jpg", "10.jpg", "11.jpg"
    ),
    featured: 1,
  },
  {
    title: "FPV Drone Simulator",
    year: 2027,
    inDevelopment: true,
    description: "FPV drone simulator game with customized unreal engine physics. Not just another game.",
    tags: ["C++", "Unreal Engine"],
    link: "https://fpvdronesim.redfox-studios.com/",
    featured: 2,
  },
  {
    title: "RedFox' dashboard page",
    year: 2027,
    inDevelopment: true,
    description: "Connected with RedFox' product page. Licenses that never expire, and every download in one account.",
    tags: ["React", "Cloudflare", "Workers", "R2", "D1"],
    link: "https://my.redfox-studios.com/",
    images: img("redfox-dashboard", "1.png", "2.png", "3.png", "4.png", "5.png", "6.png", "7.png"),
  },
  {
    title: "RedFox' product page",
    year: 2027,
    inDevelopment: true,
    description: "Home for the tools and assets we build for our own games, available for yours.",
    tags: ["React", "Ecommerce", "Cloudflare"],
    link: "https://products.redfox-studios.com/",
    images: img("redfox-products", "1.png", "2.png", "3.png"),
  },




  // ---------------------------------------------------------------- 2026




  {
    title: "Realtime Black Hole Raytracer",
    year: 2026,
    description: "Realtime black hole raytracer to test claude capabilities after a long time, rendered with OpenGL.",
    tags: ["C++", "OpenGL", "ImGui"],
    github: "https://github.com/pilot2254/realtime-blackhole-raytracer",
    images: img("blackhole-raytracer", "1.png", "2.png", "3.png", "4.png", "5.png", "6.png"),
    featured: 4,
  },
  {
    title: "logging",
    year: 2026,
    description: "Small header-only C++ logger: colored console output, file output, thread safe, std::format-style arguments, severity filtering and custom sinks.",
    tags: ["C++", "Library"],
    github: "https://github.com/pilot2254/logging",
    images: img("logging", "1.png"),
  },
  {
    title: "mikelib",
    year: 2026,
    description: "My own C++ and x64 assembly library for Windows, a revival of an old one I wrote earlier.",
    tags: ["C++", "Assembly", "Library"],
    github: "https://github.com/pilot2254/mikelib",
    featured: 5,
  },
  {
    title: "Bomberman3D",
    year: 2026,
    description: "School project: a 3D remake of the NES Bomberman, written in UE5 C++ and Blueprints.",
    tags: ["Unreal Engine 5", "C++", "Blueprints", "Blender", "Substance Painter"],
    github: "https://github.com/redfox-studios/Bomberman3D",
    images: img("bomberman3d", "1.png", "2.png", "3.png", "4.png"),
    featured: 3,
  },
  {
    title: "Persona Combat System",
    year: 2026,
    description: "School assignment: a Persona-style combat system.",
    tags: ["Game Development", "Unreal Engine"],
  },
  {
    title: "Raspberry Pi Pico",
    year: 2026,
    description: "Firmware and experiments from my IoT class.",
    tags: ["C", "CMake", "Embedded"],
    github: "https://github.com/pilot2254/raspberry-pico",
  },
  {
    title: "C++ Web",
    year: 2026,
    description: "A website and small API served straight from C++ with cpp-httplib.",
    tags: ["C++", "httplib"],
    github: "https://github.com/pilot2254/cpp_web",
    images: img("cpp_web", "1.png", "2.png"),
  },




  // ---------------------------------------------------------------- 2025




  // {
  //   title: "ioctl kernel driver",
  //   year: 2025,
  //   description: "Windows kernel driver that reads and writes the memory of any process through IOCTLs. A learning project for Windows internals.",
  //   tags: ["C", "WDK", "Windows Kernel"],
  //   github: "https://github.com/pilot2254/driver",
  //   featured: true,
  // },
  // {
  //   title: "Flux Archive",
  //   year: 2025,
  //   description: "Archiving tool with its own .flux format: packs files and folders, extracts them, and checks integrity with CRC32.",
  //   tags: ["C++", "Windows API", "ImGui"],
  //   github: "https://github.com/michal-flaska/flux-archive",
  //   images: img("flux-archive", "1.png", "2.png"),
  //   featured: true,
  // },
  {
    title: "DaGoose",
    year: 2025,
    description: "Pixel-art tycoon game with a goose.",
    tags: ["Unity", "C#", "Aseprite"],
    github: "https://github.com/redfox-studios/dagoose",
    images: img("dagoose", "1.png", "2.png", "3.png"),
  },
  {
    title: "Contrast Bot",
    year: 2025,
    description: "Discord bot written in TypeScript with an SQLite backend. Hosted on my Raspberry PI.",
    tags: ["TypeScript", "Node.js", "Discord.js", "SQLite"],
    github: "https://github.com/redfox-studios/contrast",
    link: "https://contrast.redfox-studios.com/",
    images: img("contrast", "1.png", "2.png", "3.png"),
  },
  // {
  //   title: "MAC Spoofer",
  //   year: 2025,
  //   description: "Windows utility that changes the MAC address of physical network adapters.",
  //   tags: ["C++", "Windows API"],
  //   github: "https://github.com/pilot2254/mac-spoofer",
  // },
  // {
  //   title: "Task Cleaner",
  //   year: 2025,
  //   description: "Watches for listed processes and kills them, for apps that keep restarting themselves.",
  //   tags: ["C++", "ImGui", "Windows API"],
  //   github: "https://github.com/pilot2254/task-cleaner",
  // },
  // {
  //   title: "Message Encoder",
  //   year: 2025,
  //   description: "XOR message encoder and decoder with an ImGui front end, for Windows and Linux.",
  //   tags: ["C++", "ImGui"],
  //   github: "https://github.com/michal-flaska/message-encoder",
  // },
  // {
  //   title: "Unnamed Translator",
  //   year: 2025,
  //   description: "Desktop app that turns normal text into internet shorthand.",
  //   tags: ["C++", "ImGui"],
  //   github: "https://github.com/michal-flaska/unnamed-translator",
  // },
  // {
  //   title: "Auto Clicker",
  //   year: 2025,
  //   description: "My winapi learning project. Minimal autoclicker on the Windows API, configured from an .ini file. No GUI, no dependencies.",
  //   tags: ["C++", "Windows API"],
  //   github: "https://github.com/pilot2254/autoclicker",
  // },
  // {
  //   title: "Calculator",
  //   year: 2025,
  //   description: "Configurable desktop calculator, my first Electron project.",
  //   tags: ["Electron", "TypeScript"],
  //   github: "https://github.com/michal-flaska/calculator",
  // },
  {
    title: "RasPI Web",
    year: 2025,
    description: "Template for self-hosting websites on a Raspberry Pi 5.",
    tags: ["Node.js", "Vite"],
    github: "https://github.com/pilot2254/raspi-web",
    images: img("raspi-web", "1.png", "2.png"),
  },
  {
    title: "C++ Projects",
    year: 2025,
    description: "The small programs I wrote while learning C++. (And assembly).",
    tags: ["C++"],
    github: "https://github.com/pilot2254/cpp_projects",
    images: img("cpp_projects", "1.png", "2.png"),
  },
  {
    title: "ShardDash",
    year: 2025,
    description:
      "Final-year school project with RedFox Studios: a 3D platformer in Unreal Engine 5.4 inspired by Crash Bandicoot, with parkour and shard collecting. I did the game design, part of the art and the music.",
    tags: ["Unreal Engine 5", "Blueprints", "Game Design", "Team"],
    github: "https://github.com/redfox-studios/ShardDash",
    link: "https://martinarthur.itch.io/shard-dash",
    images: img("shard-dash", "1.png", "2.png", "3.png", "4.png"),
  },
  {
    title: "Czech Rocket Challenge 2025",
    year: 2025,
    description:
      "Our RedFox Studios entry for the Czech Rocket Challenge. We designed the rocket in OpenRocket and wrote the first reports, then had to stop because of our final-year school project.",
    tags: ["OpenRocket", "Pico", "C++"],
  },




  // ---------------------------------------------------------------- 2024




  {
    title: "Guitar Tone Finder",
    year: 2024,
    description: "Web app for practicing note recognition on the guitar fretboard.",
    tags: ["TypeScript", "Astro"],
    slug: "guitar-tone-finder",
    github: "https://github.com/pilot2254/portfolio/blob/dev/src/pages/projects/guitar-tone-finder.astro",
    images: img("guitar-tone-finder", "1.png"),
  },
  {
    title: "Reusable Unity Scripts",
    year: 2024,
    description: "C# scripts for 2D and 3D games in Unity 6 that I kept reusing between projects.",
    tags: ["Unity", "C#"],
    github: "https://github.com/pilot2254/reusable-unity-scripts",
    images: img("reusable-unity-scripts", "1.png", "2.png", "3.png"),
  },
  {
    title: "Steam Playtime Farmer",
    year: 2024,
    description: ".NET app that idles several Steam games at once.",
    tags: ["C#", ".NET", "SteamKit2"],
    github: "https://github.com/pilot2254/steam-playtime-farmer",
  },




  // ---------------------------------------------------------------- 2023




  {
    title: "RedFox Studios",
    year: 2023,
    description: "Indie team of developers and artists working on games.",
    tags: ["Game Development"],
    github: "https://github.com/redfox-studios",
    link: "https://redfox-studios.com",
    images: img("redfox-studios-website", "1.png", "2.png", "3.png", "4.png", "5.png", "6.png"),
  },
];
