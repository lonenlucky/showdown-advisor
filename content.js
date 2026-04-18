(() => {
  const OVERLAY_ID = 'showdown-advisor-overlay';

  function getOrCreateOverlay() {
    let overlay = document.getElementById(OVERLAY_ID);
    if (overlay) return overlay;

    overlay = document.createElement('aside');
    overlay.id = OVERLAY_ID;
    overlay.innerHTML = `
      <header>Showdown Advisor</header>
      <div class="advisor-body">
        <p class="advisor-recommendation">Waiting for move options…</p>
        <p class="advisor-reason"></p>
      </div>
    `;

    document.body.appendChild(overlay);
    return overlay;
  }

  function readOpponentTypes() {
    const typeEls = document.querySelectorAll('.rstatbar .type, .lstatbar .type, .statbar .type');
    const visibleTypes = Array.from(typeEls)
      .map((el) => window.ShowdownAdvisorEngine.normalizeType(el.textContent))
      .filter(Boolean);

    return [...new Set(visibleTypes)].slice(0, 2);
  }

  function inferSTAB(moveType) {
    const ownTypeEls = document.querySelectorAll('.trainer-near .type, .lstatbar .type');
    const ownTypes = new Set(
      Array.from(ownTypeEls)
        .map((el) => window.ShowdownAdvisorEngine.normalizeType(el.textContent))
        .filter(Boolean)
    );

    return ownTypes.has(moveType);
  }

  function readMoves() {
    const buttons = Array.from(document.querySelectorAll('.movemenu button[type="button"], .movebuttons button'));

    return buttons
      .filter((button) => !button.disabled)
      .map((button) => {
        const name = button.querySelector('.movename')?.textContent?.trim() || button.textContent.trim().split('\n')[0];
        const type = window.ShowdownAdvisorEngine.parseMoveType(button);
        const basePower = window.ShowdownAdvisorEngine.parseMovePower(button);

        return {
          name,
          type,
          basePower,
          isSTAB: inferSTAB(type)
        };
      })
      .filter((move) => move.name);
  }

  function updateOverlay(recommendation) {
    const overlay = getOrCreateOverlay();
    const recEl = overlay.querySelector('.advisor-recommendation');
    const reasonEl = overlay.querySelector('.advisor-reason');

    if (!recommendation?.top) {
      recEl.textContent = 'No recommendation available yet.';
      reasonEl.textContent = 'Open a turn with selectable moves to get guidance.';
      return;
    }

    const { top } = recommendation;
    recEl.textContent = `Recommended: ${top.name}`;
    reasonEl.textContent = top.reason;
  }

  function tick() {
    const moves = readMoves();
    const opponentTypes = readOpponentTypes();
    const recommendation = window.ShowdownAdvisorEngine.recommendMove({ moves, opponentTypes });
    updateOverlay(recommendation);
  }

  function start() {
    getOrCreateOverlay();
    tick();

    const observer = new MutationObserver(() => tick());
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      characterData: true
    });

    setInterval(tick, 1500);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();
