(() => {
  "use strict";

  const card = document.querySelector(".auth-card");
  const mark = card.querySelector(".brand-mark");
  const buttons = card.querySelectorAll(".btn");
  const enabled = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");

  function reset() {
    card.classList.remove("motion-lit");
    card.style.removeProperty("--light-x");
    card.style.removeProperty("--light-y");
    mark.style.removeProperty("transform");
    buttons.forEach(button => button.style.removeProperty("translate"));
  }

  card.addEventListener("pointermove", event => {
    if (!enabled.matches || event.pointerType !== "mouse") return;
    const rect = card.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    card.style.setProperty("--light-x", `${x * 100}%`);
    card.style.setProperty("--light-y", `${y * 100}%`);
    card.classList.add("motion-lit");
    mark.style.transform = `perspective(500px) rotateX(${(0.5 - y) * 6}deg) rotateY(${(x - 0.5) * 6}deg)`;
  });
  card.addEventListener("pointerleave", reset);
  buttons.forEach(button => {
    button.addEventListener("pointermove", event => {
      if (!enabled.matches || event.pointerType !== "mouse") return;
      const rect = button.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      button.style.translate = `${x * 4}px ${y * 4}px`;
    });
    const release = () => button.style.removeProperty("translate");
    button.addEventListener("pointerleave", release);
    button.addEventListener("blur", release);
  });
  enabled.addEventListener("change", reset);
})();
