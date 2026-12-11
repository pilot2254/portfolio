/** show an image full size in an overlay; click or Esc closes it */
export function openZoom(src: string, alt = "") {
  const overlay = document.createElement("div");
  overlay.className = "zoom";
  const img = document.createElement("img");
  img.src = src;
  img.alt = alt;
  overlay.append(img);
  const close = () => {
    overlay.remove();
    document.removeEventListener("keydown", onKey);
    document.removeEventListener("astro:before-swap", close);
  };
  const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
  overlay.addEventListener("click", close);
  document.addEventListener("keydown", onKey);
  document.addEventListener("astro:before-swap", close);
  document.body.append(overlay);
}
