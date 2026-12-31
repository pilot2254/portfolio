export const site = {
  name: "Michal Flaška",
  handle: "mike",
  url: "https://michal-flaska.cc",
  email: "hi@michal-flaska.cc",
  description: "Michal Flaška: game developer and reverse engineer from Slovakia. C++, Unreal Engine, and malware analysis write-ups.",
  location: "Slovakia",
  // YYYY-MM-DD. The about page works out the age from this, at build time and again in the browser.
  birthday: "2009-08-10",
  // same picture as on GitHub, so it stays in sync
  // Analytics is injected by Cloudflare itself (Web Analytics → "Enable" = automatic), so this stays empty.
  // Only fill it in if you switch Cloudflare to "Enable with JS Snippet installation"; never both, or visits count twice.
  cfAnalyticsToken: "",
  avatar: "https://avatars.githubusercontent.com/u/109202734?s=240&v=4",
  // put the PDF in public/ under this name; the CV links only show up once the file exists
  cv: null, // "/Michal Flaska CV.pdf"
};

export const socials = [
  { name: "GitHub", href: "https://github.com/pilot2254", handle: "@pilot2254" },
  { name: "LinkedIn", href: "https://www.linkedin.com/in/michal-flaska/", handle: "@michal-flaska" },
  { name: "Twitter", href: "https://twitter.com/pilot2254", handle: "@pilot2254" },
  { name: "Discord", href: "https://discord.com/users/806496372093616128", handle: "@pilot2254" },
  //{ name: "Telegram", href: "https://t.me/michalflaska", handle: "@michalflaska" },
  //{ name: "Steam", href: "https://steamcommunity.com/id/pilot2254", handle: "id/pilot2254" },
  //{ name: "PayPal", href: "https://paypal.me/pilot2254", handle: "@pilot2254" },
  //{ name: "Ko-fi", href: "https://ko-fi.com/pilot2254", handle: "pilot2254" },
];
