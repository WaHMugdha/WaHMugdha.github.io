(() => {
  const welcomeScreen = document.querySelector(".welcome-screen");
  const entryButton = welcomeScreen?.querySelector(".welcome-entry");
  const welcomeCopy = welcomeScreen?.querySelector(".welcome-copy");
  const welcomeTitle = welcomeScreen?.querySelector("#welcome-title");
  const welcomeMessage = welcomeScreen?.querySelector(".welcome-copy > p");
  const continueButton = welcomeScreen?.querySelector(".welcome-continue");
  const orbs = welcomeScreen?.querySelectorAll("[data-dodge]");

  if (!(welcomeScreen instanceof HTMLElement) ||
      !(entryButton instanceof HTMLButtonElement) ||
      !(welcomeCopy instanceof HTMLElement) ||
      !(welcomeTitle instanceof HTMLHeadingElement) ||
      !(welcomeMessage instanceof HTMLParagraphElement) ||
      !(continueButton instanceof HTMLButtonElement) ||
      !orbs?.length) {
    throw new Error("The welcome screen markup is missing or incomplete.");
  }

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  document.body.classList.add("is-gated");

  const allOrbs = [...Array.from(orbs), entryButton];

  const randomSize = (minimum, maximum) => {
    const steps = Math.floor((maximum - minimum) / 2);
    return minimum + Math.floor(Math.random() * (steps + 1)) * 2;
  };

  const randomizeOrbAppearance = () => {
    allOrbs.forEach((orb) => {
      orb.style.setProperty("--orb-hue", String(Math.floor(Math.random() * 360)));
      const size = orb === entryButton ? randomSize(50, 64) : randomSize(24, 84);
      orb.style.setProperty("--orb-size", `${size}px`);
    });
  };

  const placeOrbs = (elements) => {
    const screenBounds = welcomeScreen.getBoundingClientRect();
    const copyBounds = welcomeCopy.getBoundingClientRect();
    const gap = 12;
    const placed = [];
    const sizedOrbs = elements
      .map((orb) => ({ orb, radius: orb.offsetWidth / 2 }))
      .sort((first, second) => second.radius - first.radius);

    for (const { orb, radius } of sizedOrbs) {
      const minX = radius + gap;
      const maxX = screenBounds.width - radius - gap;
      const minY = radius + gap;
      const maxY = screenBounds.height - radius - gap;
      let bestPosition = null;
      let bestClearance = Number.NEGATIVE_INFINITY;

      for (let attempt = 0; attempt < 120; attempt += 1) {
        const x = minX + Math.random() * (maxX - minX);
        const y = minY + Math.random() * (maxY - minY);
        const clearsCopy = x + radius + gap < copyBounds.left ||
          x - radius - gap > copyBounds.right ||
          y + radius + gap < copyBounds.top ||
          y - radius - gap > copyBounds.bottom;

        if (!clearsCopy) {
          continue;
        }

        const clearance = placed.reduce((minimum, other) => {
          const distance = Math.hypot(x - other.x, y - other.y);
          return Math.min(minimum, distance - radius - other.radius);
        }, Number.POSITIVE_INFINITY);

        if (clearance > bestClearance) {
          bestPosition = { x, y };
          bestClearance = clearance;
        }

        if (clearance >= gap) {
          break;
        }
      }

      if (bestPosition) {
        const offset = orb === entryButton ? 0 : radius;
        const left = ((bestPosition.x - offset) / screenBounds.width) * 100;
        const top = ((bestPosition.y - offset) / screenBounds.height) * 100;
        orb.style.setProperty("--orb-left", `${left}%`);
        orb.style.setProperty("--orb-top", `${top}%`);
        orb.style.removeProperty("--dodge-x");
        orb.style.removeProperty("--dodge-y");
        placed.push({ ...bestPosition, radius });
      }
    }
  };

  randomizeOrbAppearance();
  placeOrbs(allOrbs);

  const resetOrbs = () => {
    orbs.forEach((orb) => {
      orb.style.removeProperty("--dodge-x");
      orb.style.removeProperty("--dodge-y");
    });
  };

  welcomeScreen.addEventListener("pointermove", (event) => {
    if (reducedMotion.matches || event.pointerType === "touch") {
      return;
    }

    orbs.forEach((orb) => {
      const bounds = orb.getBoundingClientRect();
      const deltaX = bounds.left + bounds.width / 2 - event.clientX;
      const deltaY = bounds.top + bounds.height / 2 - event.clientY;
      const distance = Math.hypot(deltaX, deltaY);
      const radius = 170;

      if (distance >= radius) {
        orb.style.removeProperty("--dodge-x");
        orb.style.removeProperty("--dodge-y");
        return;
      }

      const angle = distance === 0 ? Math.PI / 4 : Math.atan2(deltaY, deltaX);
      const strength = (1 - distance / radius) * 70;
      orb.style.setProperty("--dodge-x", `${Math.cos(angle) * strength}px`);
      orb.style.setProperty("--dodge-y", `${Math.sin(angle) * strength}px`);
    });
  });

  welcomeScreen.addEventListener("pointerleave", resetOrbs);

  entryButton.addEventListener("click", () => {
    welcomeTitle.textContent = "You found me!";
    welcomeMessage.textContent = "Now get to know me a little more.";
    welcomeScreen.classList.add("is-found");
    placeOrbs(Array.from(orbs));
    continueButton.focus();
  });

  continueButton.addEventListener("click", () => {
    welcomeScreen.setAttribute("aria-hidden", "true");
    document.body.classList.remove("is-gated");

    const brandLink = document.querySelector(".brand");
    if (brandLink instanceof HTMLAnchorElement) {
      brandLink.focus();
    }
  });
})();
