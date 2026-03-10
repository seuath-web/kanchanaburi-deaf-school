(() => {
  function createIframe({ src, height, width, title }) {
    const iframe = document.createElement("iframe");
    iframe.src = src;
    iframe.width = String(width);
    iframe.height = String(height);
    iframe.title = title;
    iframe.loading = "lazy";
    iframe.allowFullscreen = true;
    iframe.allow = "autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share";
    iframe.referrerPolicy = "strict-origin-when-cross-origin";
    iframe.scrolling = "no";
    iframe.frameBorder = "0";
    iframe.style.border = "none";
    iframe.style.overflow = "hidden";
    iframe.className = "w-full max-w-[500px] rounded-xl bg-white shadow";
    return iframe;
  }

  function asInt(value, fallback) {
    const n = Number.parseInt(String(value || ""), 10);
    return Number.isFinite(n) && n > 0 ? n : fallback;
  }

  const featuredHost = document.getElementById("fbFeatured");
  if (featuredHost instanceof HTMLElement) {
    const href = (featuredHost.dataset.href || "").trim();
    if (href) {
      const width = asInt(featuredHost.dataset.width, 500);
      const height = asInt(featuredHost.dataset.height, 650);
      const showText = (featuredHost.dataset.showText || "true").toLowerCase() !== "false";

      const src =
        "https://www.facebook.com/plugins/post.php" +
        `?href=${encodeURIComponent(href)}` +
        `&show_text=${showText ? "true" : "false"}` +
        `&width=${width}`;

      featuredHost.replaceChildren(
        createIframe({
          src,
          height,
          width,
          title: "โพสต์แนะนำจาก Facebook",
        }),
      );
    }
  }

  const timelineHost = document.getElementById("fbTimeline");
  if (timelineHost instanceof HTMLElement) {
    const href = (timelineHost.dataset.href || "").trim();
    if (href) {
      const width = asInt(timelineHost.dataset.width, 500);
      const height = asInt(timelineHost.dataset.height, 1200);
      const smallHeader = (timelineHost.dataset.smallHeader || "false").toLowerCase() === "true";
      const hideCover = (timelineHost.dataset.hideCover || "false").toLowerCase() === "true";
      const showFacepile = (timelineHost.dataset.showFacepile || "false").toLowerCase() === "true";

      const src =
        "https://www.facebook.com/plugins/page.php" +
        `?href=${encodeURIComponent(href)}` +
        "&tabs=timeline" +
        `&width=${width}` +
        `&height=${height}` +
        `&small_header=${smallHeader ? "true" : "false"}` +
        "&adapt_container_width=true" +
        `&hide_cover=${hideCover ? "true" : "false"}` +
        `&show_facepile=${showFacepile ? "true" : "false"}`;

      timelineHost.replaceChildren(
        createIframe({
          src,
          height,
          width,
          title: "โพสต์ล่าสุดจาก Facebook",
        }),
      );
    }
  }
})();

