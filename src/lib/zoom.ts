/**
 * Image lightbox. The image grows out of its thumbnail, fits the screen, and
 * if it's bigger than that, clicking it shows it at full size (drag or scroll
 * to pan). Arrows switch between images, Esc / backdrop / × closes.
 */

export type ZoomItem = { src: string; alt: string; el?: HTMLElement | null };

const EASE = "cubic-bezier(0.2, 0.8, 0.2, 1)";
const MS = 260;

const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

function button(cls: string, label: string, text: string) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = cls;
  b.setAttribute("aria-label", label);
  b.textContent = text;
  return b;
}

function visible(el?: HTMLElement | null) {
  if (!el) return null;
  const r = el.getBoundingClientRect();
  const onScreen = r.width > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
  return onScreen ? r : null;
}

/** animate `img` from where `from` was to where it is now */
function flip(img: HTMLElement, from: DOMRect | null) {
  if (!from || reduceMotion()) return;
  const to = img.getBoundingClientRect();
  if (!to.width || !to.height) return;
  img.style.transition = "none";
  img.style.transform = `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width}, ${from.height / to.height})`;
  img.getBoundingClientRect(); // commit the start frame
  img.style.transition = `transform ${MS}ms ${EASE}`;
  img.style.transform = "";
}

export function openZoom(items: ZoomItem[], start = 0) {
  if (!items.length || document.querySelector(".zoom")) return;
  let index = start;
  let full = false;

  const overlay = document.createElement("div");
  overlay.className = "zoom";
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  overlay.tabIndex = -1;

  const backdrop = document.createElement("div");
  backdrop.className = "zoom-backdrop";
  const stage = document.createElement("div");
  stage.className = "zoom-stage";
  const img = document.createElement("img");
  img.className = "zoom-img";
  img.draggable = false;
  const caption = document.createElement("p");
  caption.className = "zoom-caption";
  const closeBtn = button("zoom-btn zoom-close", "Close", "×");
  const prevBtn = button("zoom-btn zoom-prev", "Previous image", "‹");
  const nextBtn = button("zoom-btn zoom-next", "Next image", "›");

  stage.append(img);
  overlay.append(backdrop, stage, caption, closeBtn);
  if (items.length > 1) overlay.append(prevBtn, nextBtn);

  // lock page scroll without the layout jumping where the scrollbar was
  const html = document.documentElement;
  const scrollbar = innerWidth - html.clientWidth;
  const prevOverflow = html.style.overflow;
  const prevPadding = html.style.paddingRight;
  html.style.overflow = "hidden";
  if (scrollbar > 0) html.style.paddingRight = `${scrollbar}px`;

  const returnFocus = document.activeElement as HTMLElement | null;
  document.body.append(overlay);
  overlay.focus({ preventScroll: true });

  const canZoom = () => {
    const r = img.getBoundingClientRect();
    return img.naturalWidth > r.width + 2 || img.naturalHeight > r.height + 2;
  };

  const setFull = (on: boolean, at?: { x: number; y: number }) => {
    const from = img.getBoundingClientRect();
    // point on the image that should stay under the cursor, as 0..1
    const fx = at ? (at.x - from.left) / from.width : 0.5;
    const fy = at ? (at.y - from.top) / from.height : 0.5;
    full = on;
    overlay.classList.toggle("is-full", on);
    if (on) {
      stage.scrollLeft = fx * img.offsetWidth - (at ? at.x : stage.clientWidth / 2);
      stage.scrollTop = fy * img.offsetHeight - (at ? at.y : stage.clientHeight / 2);
    }
    img.classList.toggle("can-zoom", !on && canZoom());
    flip(img, from);
  };

  const show = async (i: number, animateFrom: DOMRect | null) => {
    index = (i + items.length) % items.length;
    const item = items[index];
    if (full) setFull(false);
    overlay.setAttribute("aria-label", item.alt || "Image");
    caption.textContent = item.alt;
    caption.hidden = !item.alt;
    img.style.visibility = "hidden";
    img.src = item.src;
    img.alt = item.alt;
    await img.decode().catch(() => {});
    if (!overlay.isConnected || items[index] !== item) return;
    img.style.visibility = "";
    img.classList.toggle("can-zoom", canZoom());
    flip(img, animateFrom);
  };

  let closing = false;
  const close = (instant = false) => {
    if (closing) return;
    closing = true;
    document.removeEventListener("keydown", onKey);
    document.removeEventListener("astro:before-swap", onSwap);
    removeEventListener("pointermove", onMove);
    removeEventListener("pointerup", onUp);
    const done = () => {
      overlay.remove();
      html.style.overflow = prevOverflow;
      html.style.paddingRight = prevPadding;
      returnFocus?.focus({ preventScroll: true });
    };
    if (instant || reduceMotion()) return done();

    overlay.classList.remove("is-open");
    const target = visible(items[index].el);
    if (target && !full) {
      const from = img.getBoundingClientRect();
      img.style.transition = `transform ${MS}ms ${EASE}`;
      img.style.transform = `translate(${target.left - from.left}px, ${target.top - from.top}px) scale(${target.width / from.width}, ${target.height / from.height})`;
    } else {
      img.style.transition = `opacity ${MS}ms ease`;
      img.style.opacity = "0";
    }
    setTimeout(done, MS);
  };

  const onSwap = () => close(true);
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape") close();
    else if (e.key === "ArrowRight" && items.length > 1) show(index + 1, null);
    else if (e.key === "ArrowLeft" && items.length > 1) show(index - 1, null);
    else if (e.key === "Tab") {
      // keep focus inside the dialog
      const buttons = [...overlay.querySelectorAll<HTMLButtonElement>("button")];
      const i = buttons.indexOf(document.activeElement as HTMLButtonElement);
      e.preventDefault();
      buttons[(i + (e.shiftKey ? -1 : 1) + buttons.length) % buttons.length]?.focus();
    }
  };
  document.addEventListener("keydown", onKey);
  document.addEventListener("astro:before-swap", onSwap);

  closeBtn.addEventListener("click", () => close());
  prevBtn.addEventListener("click", () => show(index - 1, null));
  nextBtn.addEventListener("click", () => show(index + 1, null));

  // drag to pan at full size (mouse only, touch scrolls natively)
  let drag: { x: number; y: number; left: number; top: number; moved: boolean } | null = null;
  stage.addEventListener("pointerdown", (e) => {
    if (!full || e.pointerType !== "mouse" || e.button !== 0) return;
    drag = { x: e.clientX, y: e.clientY, left: stage.scrollLeft, top: stage.scrollTop, moved: false };
  });
  const onMove = (e: PointerEvent) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 4) return;
    drag.moved = true;
    overlay.classList.add("is-dragging");
    stage.scrollLeft = drag.left - dx;
    stage.scrollTop = drag.top - dy;
  };
  const onUp = () => {
    overlay.classList.remove("is-dragging");
    setTimeout(() => (drag = null)); // let the click handler see `moved` first
  };
  addEventListener("pointermove", onMove);
  addEventListener("pointerup", onUp);

  stage.addEventListener("click", (e) => {
    if (drag?.moved) return;
    if (e.target !== img) return close(); // backdrop
    if (full) setFull(false);
    else if (canZoom()) setFull(true, { x: e.clientX, y: e.clientY });
    else close();
  });

  requestAnimationFrame(() => overlay.classList.add("is-open"));
  show(index, visible(items[index].el));
}
