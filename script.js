
    const box = document.getElementById('escapeBox');

    let boxX = 0;
    let boxY = 0;
    let moveTimer = null;

    function getBounds() {
      const boxRect = box.getBoundingClientRect();
      const padding = 14;
      const maxX = Math.max(0, window.innerWidth - boxRect.width - padding);
      const maxY = Math.max(0, window.innerHeight - boxRect.height - padding);
      return { boxRect, padding, maxX, maxY };
    }

    function placeBoxRandomly() {
      const { maxX, maxY } = getBounds();
      boxX = Math.random() * maxX;
      boxY = Math.random() * maxY;
      box.style.left = `${boxX}px`;
      box.style.top = `${boxY}px`;
    }

    function moveBoxAwayFrom(x, y) {
      const { boxRect, padding, maxX, maxY } = getBounds();
      const boxCenterX = boxX + boxRect.width / 2;
      const boxCenterY = boxY + boxRect.height / 2;

      const dx = boxCenterX - x;
      const dy = boxCenterY - y;
      const distance = Math.max(1, Math.hypot(dx, dy));

      const pushStrength = window.innerWidth < 600 ? 260 : 180;
      let nextX = boxX + (dx / distance) * pushStrength;
      let nextY = boxY + (dy / distance) * pushStrength;

      nextX = Math.min(Math.max(padding, nextX), maxX);
      nextY = Math.min(Math.max(padding, nextY), maxY);

      boxX = nextX;
      boxY = nextY;
      box.style.left = `${boxX}px`;
      box.style.top = `${boxY}px`;
    }

    function smartEscape(e) {
      clearTimeout(moveTimer);
      moveBoxAwayFrom(e.clientX, e.clientY);
      moveTimer = setTimeout(() => {
        if (window.innerWidth < 700) {
          placeBoxRandomly();
        }
      }, 180);
    }

    function smartTapEscape(e) {
      const touch = e.touches && e.touches[0];
      if (!touch) return;
      clearTimeout(moveTimer);
      moveBoxAwayFrom(touch.clientX, touch.clientY);
      moveTimer = setTimeout(placeBoxRandomly, 120);
    }

    function centerSafeStart() {
      const { boxRect, maxX, maxY } = getBounds();
      boxX = Math.min(Math.max(16, (window.innerWidth - boxRect.width) / 2), maxX);
      boxY = Math.min(Math.max(120, (window.innerHeight - boxRect.height) / 2), maxY);
      box.style.left = `${boxX}px`;
      box.style.top = `${boxY}px`;
    }

    // Initial placement
    centerSafeStart();

    // Escape on hover / pointer movement
    document.addEventListener('pointermove', (e) => {
      const boxRect = box.getBoundingClientRect();
      const pointerInsideZone =
        e.clientX > boxRect.left - 40 &&
        e.clientX < boxRect.right + 40 &&
        e.clientY > boxRect.top - 40 &&
        e.clientY < boxRect.bottom + 40;

      if (pointerInsideZone) smartEscape(e);
    });

    // Touch support
    box.addEventListener('touchstart', smartTapEscape, { passive: true });

    // Hover makes it react on desktop
    box.addEventListener('mouseenter', () => {
      const fakeX = boxX + box.offsetWidth / 2 - 120;
      const fakeY = boxY + box.offsetHeight / 2 - 120;
      moveBoxAwayFrom(fakeX, fakeY);
    });

    // Click/tap also escapes
    box.addEventListener('click', () => {
      placeBoxRandomly();
    });

    // Keep it inside screen on resize/orientation change
    window.addEventListener('resize', () => {
      centerSafeStart();
    });

    // Extra playful movement when page is idle
    setInterval(() => {
      if (window.innerWidth < 700) {
        const chance = Math.random();
        if (chance > 0.72) placeBoxRandomly();
      }
    }, 2200);