const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

const state = {
  index: 0,
  startMs: performance.now(),
  showTranslation: false,
  showNotes: false,
  laser: false,
  spotlight: false,
  curtain: null, // "black" | "white" | null
  toastTimer: null,
};

function formatClock(ms) {
  const total = Math.floor(ms / 1000);
  const m = String(Math.floor(total / 60)).padStart(2, "0");
  const s = String(total % 60).padStart(2, "0");
  return `${m}:${s}`;
}

function toast(message) {
  const el = $("#toast");
  if (!el) return;
  el.textContent = message;
  el.classList.add("is-on");
  clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(() => el.classList.remove("is-on"), 1400);
}

function supportsDialog() {
  const el = $("#help");
  return !!(el && typeof el.showModal === "function");
}

function openHelp() {
  const el = $("#help");
  if (!el) return;
  if (supportsDialog()) el.showModal();
  else el.setAttribute("open", "");
}

function closeHelp() {
  const el = $("#help");
  if (!el) return;
  if (supportsDialog()) el.close();
  else el.removeAttribute("open");
}

function helpOpen() {
  const el = $("#help");
  if (!el) return false;
  return supportsDialog() ? el.open : el.hasAttribute("open");
}

function setBodyFlag(flag, on) {
  document.body.classList.toggle(flag, on);
}

function updateBadges() {
  const el = $("#badges");
  if (!el) return;
  el.innerHTML = "";

  const add = (label, tone = "default") => {
    const b = document.createElement("div");
    b.className = "badge";
    if (tone === "warn") b.style.borderColor = "rgba(245, 158, 11, 0.38)";
    b.textContent = label;
    el.appendChild(b);
  };

  if (state.showTranslation) add("แปล (T)");
  if (state.showNotes) add("โน้ต (N)");
  if (state.laser) add("เลเซอร์ (L)", "warn");
  if (state.spotlight) add("สปอตไลต์ (S)", "warn");
  if (state.curtain === "black") add("จอดำ (B)", "warn");
  if (state.curtain === "white") add("จอขาว (W)", "warn");
}

function slides() {
  return $$(".slide");
}

function currentSlide() {
  return slides()[state.index];
}

function fragmentsOf(slideEl) {
  if (!slideEl) return [];
  return $$(".fragment", slideEl);
}

function resetFragments(slideEl, { showAll = false } = {}) {
  if (!slideEl) return;
  const frags = fragmentsOf(slideEl);
  for (const frag of frags) frag.classList.toggle("is-visible", showAll);
}

function visibleFragmentCount(slideEl) {
  return $$(".fragment.is-visible", slideEl).length;
}

function showNextFragment(slideEl) {
  const frags = fragmentsOf(slideEl);
  const visible = visibleFragmentCount(slideEl);
  if (visible >= frags.length) return false;
  frags[visible].classList.add("is-visible");
  return true;
}

function hidePrevFragment(slideEl) {
  const frags = fragmentsOf(slideEl);
  const visible = visibleFragmentCount(slideEl);
  if (visible <= 0) return false;
  frags[visible - 1].classList.remove("is-visible");
  return true;
}

function updateHud() {
  const total = slides().length;
  const counter = $("#counter");
  if (counter) counter.textContent = `${state.index + 1} / ${total}`;

  const bar = $("#progressBar");
  if (bar) bar.style.width = `${((state.index + 1) / total) * 100}%`;

  updateBadges();
}

function setActiveSlide(nextIndex, direction = 1) {
  const all = slides();
  if (all.length === 0) return;
  const prevIndex = state.index;
  const next = clamp(nextIndex, 0, all.length - 1);
  if (next === prevIndex) return;

  const prevSlide = all[prevIndex];
  const nextSlide = all[next];

  prevSlide.classList.remove("is-active");
  prevSlide.classList.add(direction < 0 ? "is-exiting-right" : "is-exiting-left");

  nextSlide.classList.add("is-active");
  nextSlide.classList.remove("is-exiting-left", "is-exiting-right");

  state.index = next;
  resetFragments(nextSlide, { showAll: direction < 0 });

  window.setTimeout(() => {
    prevSlide.classList.remove("is-exiting-left", "is-exiting-right");
  }, 480);

  history.replaceState(null, "", `#/${state.index + 1}`);
  updateHud();
}

function next() {
  const slideEl = currentSlide();
  if (!slideEl) return;
  if (showNextFragment(slideEl)) return;
  setActiveSlide(state.index + 1, 1);
}

function prev() {
  const slideEl = currentSlide();
  if (!slideEl) return;
  if (hidePrevFragment(slideEl)) return;
  setActiveSlide(state.index - 1, -1);
}

async function toggleFullscreen() {
  const root = document.documentElement;
  try {
    if (document.fullscreenElement) {
      await document.exitFullscreen();
      toast("ออกจากเต็มจอ");
    } else {
      await root.requestFullscreen();
      toast("เข้าเต็มจอ");
    }
  } catch {
    toast("เบราว์เซอร์ไม่อนุญาตโหมดเต็มจอ");
  }
}

function setCurtain(mode) {
  const curtain = $("#curtain");
  if (!curtain) return;

  if (!mode) {
    state.curtain = null;
    setBodyFlag("curtain-on", false);
    curtain.hidden = true;
    return;
  }

  state.curtain = mode;
  curtain.hidden = false;
  curtain.style.background = mode === "white" ? "#ffffff" : "#000000";
  setBodyFlag("curtain-on", true);
}

function toggleCurtain(mode) {
  if (state.curtain === mode) {
    setCurtain(null);
    toast("ปิดจอพัก");
  } else {
    setCurtain(mode);
    toast(mode === "white" ? "จอขาว" : "จอดำ");
  }
  updateBadges();
}

function setLaser(on) {
  state.laser = on;
  const el = $("#laser");
  if (el) el.hidden = !on;
  updateBadges();
}

function setSpotlight(on) {
  state.spotlight = on;
  const el = $("#spotlight");
  if (el) el.hidden = !on;
  updateBadges();
}

function toggleTranslation() {
  state.showTranslation = !state.showTranslation;
  setBodyFlag("show-translation", state.showTranslation);
  toast(state.showTranslation ? "แสดงคำแปล" : "ซ่อนคำแปล");
  updateBadges();
}

function toggleNotes() {
  state.showNotes = !state.showNotes;
  setBodyFlag("show-notes", state.showNotes);
  toast(state.showNotes ? "แสดงโน้ตผู้พูด" : "ซ่อนโน้ตผู้พูด");
  updateBadges();
}

function syncPointerVars(ev) {
  document.documentElement.style.setProperty("--px", `${ev.clientX}px`);
  document.documentElement.style.setProperty("--py", `${ev.clientY}px`);
}

function initFromHash() {
  const m = location.hash.match(/#\/?(\d+)/);
  if (!m) return;
  const n = Number(m[1]);
  if (!Number.isFinite(n)) return;
  const idx = clamp(n - 1, 0, slides().length - 1);
  state.index = idx;
  for (const s of slides()) s.classList.remove("is-active", "is-exiting-left", "is-exiting-right");
  const cur = currentSlide();
  if (cur) {
    cur.classList.add("is-active");
    resetFragments(cur, { showAll: false });
  }
  updateHud();
}

function bindEvents() {
  document.addEventListener("pointermove", syncPointerVars, { passive: true });

  const deck = $("#deck");
  if (deck) {
    deck.addEventListener("click", (ev) => {
      if (helpOpen()) return;
      if (state.curtain) return;
      if (ev.target instanceof HTMLElement && ev.target.closest("a, button, input, textarea, select, dialog"))
        return;
      if (ev.shiftKey) prev();
      else next();
    });
  }

  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape") {
      if (helpOpen()) {
        closeHelp();
        ev.preventDefault();
        return;
      }
      if (state.curtain) {
        setCurtain(null);
        updateBadges();
        ev.preventDefault();
        return;
      }
      if (state.laser) setLaser(false);
      if (state.spotlight) setSpotlight(false);
      return;
    }

    if (helpOpen()) return;

    switch (ev.key) {
      case "ArrowRight":
      case "PageDown":
      case " ":
        next();
        ev.preventDefault();
        break;
      case "ArrowLeft":
      case "PageUp":
        prev();
        ev.preventDefault();
        break;
      case "Home":
        setActiveSlide(0, -1);
        ev.preventDefault();
        break;
      case "End":
        setActiveSlide(slides().length - 1, 1);
        ev.preventDefault();
        break;
      case "f":
      case "F":
        toggleFullscreen();
        ev.preventDefault();
        break;
      case "h":
      case "H":
      case "?":
        openHelp();
        ev.preventDefault();
        break;
      case "t":
      case "T":
        toggleTranslation();
        ev.preventDefault();
        break;
      case "n":
      case "N":
        toggleNotes();
        ev.preventDefault();
        break;
      case "l":
      case "L":
        setLaser(!state.laser);
        toast(state.laser ? "เปิดเลเซอร์" : "ปิดเลเซอร์");
        ev.preventDefault();
        break;
      case "s":
      case "S":
        setSpotlight(!state.spotlight);
        toast(state.spotlight ? "เปิดสปอตไลต์" : "ปิดสปอตไลต์");
        ev.preventDefault();
        break;
      case "b":
      case "B":
        toggleCurtain("black");
        ev.preventDefault();
        break;
      case "w":
      case "W":
        toggleCurtain("white");
        ev.preventDefault();
        break;
      default:
        break;
    }
  });

  window.addEventListener("hashchange", () => initFromHash());
}

function tick() {
  const clock = $("#clock");
  if (clock) clock.textContent = formatClock(performance.now() - state.startMs);
  requestAnimationFrame(tick);
}

function main() {
  initFromHash();
  resetFragments(currentSlide(), { showAll: false });
  updateHud();
  bindEvents();
  tick();
  toast("กด ? เพื่อดูคีย์ลัด");
}

main();
