(() => {
  const menuBtn = document.getElementById("menuBtn");
  const mobileNav = document.getElementById("mobileNav");

  if (!(menuBtn instanceof HTMLElement) || !(mobileNav instanceof HTMLElement)) return;

  function setExpanded(isExpanded) {
    menuBtn.setAttribute("aria-expanded", String(isExpanded));
  }

  menuBtn.addEventListener("click", () => {
    const willOpen = mobileNav.classList.contains("hidden");
    mobileNav.classList.toggle("hidden", !willOpen);
    setExpanded(willOpen);
  });

  mobileNav.addEventListener("click", (e) => {
    const target = e.target;
    if (!(target instanceof Element)) return;
    if (!target.closest("a")) return;
    mobileNav.classList.add("hidden");
    setExpanded(false);
  });
})();
