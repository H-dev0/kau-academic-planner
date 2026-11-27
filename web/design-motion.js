(() => {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const mouse = matchMedia("(hover: hover) and (pointer: fine)");
  const header = document.querySelector(".siteHeader");
  const menu = document.querySelector("#menuToggle");
  // The SVG transitions keep their current position when hover is interrupted.
  for (const card of document.querySelectorAll(".featureCard, .summaryCard")) {
    let touchTimer;
    card.addEventListener("pointerenter", (event) => {
      if (event.pointerType !== "touch" && !reduced.matches) card.setAttribute("data-icon-active", "");
    });
    card.addEventListener("pointerleave", (event) => {
      if (event.pointerType !== "touch") card.removeAttribute("data-icon-active");
    });
    card.addEventListener("pointerdown", (event) => {
      if (event.pointerType !== "touch" || reduced.matches) return;
      clearTimeout(touchTimer);
      card.setAttribute("data-icon-active", "");
      touchTimer = setTimeout(() => card.removeAttribute("data-icon-active"), 700);
    }, { passive: true });
  }
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && document.body.classList.contains("menuOpen")) {
      menu?.click();
      menu?.focus();
    }
  });
  if (header && "IntersectionObserver" in window) {
    const hero = document.querySelector(".heroCopy");
    if (hero) {
      new IntersectionObserver(([entry]) => {
        header.classList.toggle("isScrolled", !entry.isIntersecting);
      }).observe(hero);
    }
  }

  // Animate only sections that were below the viewport at load. Content is never hidden by default.
  if (!reduced.matches && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(({ target, isIntersecting }, index) => {
        if (!isIntersecting) return;
        observer.unobserve(target);
        if (reduced.matches || target.matches(":focus-within")) return;
        const distance = target.matches("h2") ? 14 : target.matches("p") ? 8 : 20;
        target.animate?.(
          [{ opacity: .78, translate: `0 ${distance}px` }, { opacity: 1, translate: "0 0" }],
          { duration: 400, delay: Math.min(index, 3) * 45, easing: "cubic-bezier(.16, 1, .3, 1)" },
        );
      });
    }, { threshold: .12 });
    document.querySelectorAll(".featureSection h2, .featureSection .eyebrow, .featureCard, .sourceCopy, .feedbackCopy")
      .forEach((target) => {
        if (target.getBoundingClientRect().top > innerHeight) observer.observe(target);
      });
  }

  const stiffness = 13.5;
  let frame = 0, position = 0, target = 0, speed = 0, previous = 0, lastWritten = 0;
  const cancelGlide = () => {
    cancelAnimationFrame(frame);
    frame = 0;
  };

  function step(time) {
    if (Math.abs(scrollY - lastWritten) > 2) return cancelGlide();
    let dt = Math.min((time - previous) / 1000, .032);
    previous = time;
    while (dt > 0) {
      const h = Math.min(dt, .008);
      speed += (stiffness ** 2 * (target - position) - 2 * stiffness * speed) * h;
      position += speed * h;
      dt -= h;
    }
    if (Math.abs(position - target) < .6 && Math.abs(speed) < 5) {
      window.scrollTo({ top: target, behavior: "instant" });
      return cancelGlide();
    }
    window.scrollTo({ top: position, behavior: "instant" });
    lastWritten = scrollY;
    frame = requestAnimationFrame(step);
  }

  function glide(event) {
    // Pixel wheels need evidence of a whole notch; leave ambiguous trackpad deltas native.
    const notch = event.deltaMode === 1 || (event.deltaMode === 0 &&
      Math.abs(event.deltaY) >= 40 && event.wheelDeltaY && event.wheelDeltaY % 120 === 0);
    const element = event.target;
    if (!notch || !event.cancelable || event.defaultPrevented || event.ctrlKey || event.metaKey ||
        event.shiftKey || event.altKey || event.deltaX || !event.deltaY ||
        element.closest?.("input,select,textarea,[contenteditable],dialog") ||
        document.body.classList.contains("menuOpen")) return cancelGlide();

    for (let parent = element; parent && parent !== document.body && parent !== document.documentElement; parent = parent.parentElement) {
      if (parent.scrollHeight > parent.clientHeight + 1 && /auto|scroll|overlay/.test(getComputedStyle(parent).overflowY)) return cancelGlide();
    }
    const delta = event.deltaY * (event.deltaMode === 1 ? 40 : 1);
    const max = Math.max(0, document.scrollingElement.scrollHeight - innerHeight);
    if ((delta < 0 && scrollY <= 0) || (delta > 0 && scrollY >= max)) return cancelGlide();
    event.preventDefault();
    if (!frame) {
      target = position = lastWritten = scrollY;
      speed = 0;
      previous = performance.now();
      frame = requestAnimationFrame(step);
    } else if (Math.sign(target - position) !== Math.sign(delta)) {
      target = position;
      speed = 0;
    }
    const reach = .9 * innerHeight;
    target = Math.max(0, Math.min(max, scrollY + reach, Math.max(scrollY - reach, target + delta)));
  }

  function syncWheelPreference() {
    window.removeEventListener("wheel", glide);
    cancelGlide();
    if (!reduced.matches && mouse.matches) window.addEventListener("wheel", glide, { passive: false });
  }
  reduced.addEventListener("change", syncWheelPreference);
  mouse.addEventListener("change", syncWheelPreference);
  ["keydown", "pointerdown", "hashchange"].forEach((type) => window.addEventListener(type, cancelGlide, { passive: true }));
  syncWheelPreference();
})();
