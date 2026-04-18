(() => {
  const TYPE_EFFECTIVENESS = {
    normal: { rock: 0.5, ghost: 0, steel: 0.5 },
    fire: { fire: 0.5, water: 0.5, grass: 2, ice: 2, bug: 2, rock: 0.5, dragon: 0.5, steel: 2 },
    water: { fire: 2, water: 0.5, grass: 0.5, ground: 2, rock: 2, dragon: 0.5 },
    electric: { water: 2, electric: 0.5, grass: 0.5, ground: 0, flying: 2, dragon: 0.5 },
    grass: { fire: 0.5, water: 2, grass: 0.5, poison: 0.5, ground: 2, flying: 0.5, bug: 0.5, rock: 2, dragon: 0.5, steel: 0.5 },
    ice: { fire: 0.5, water: 0.5, grass: 2, ground: 2, flying: 2, dragon: 2, steel: 0.5, ice: 0.5 },
    fighting: { normal: 2, ice: 2, poison: 0.5, flying: 0.5, psychic: 0.5, bug: 0.5, rock: 2, ghost: 0, dark: 2, steel: 2, fairy: 0.5 },
    poison: { grass: 2, poison: 0.5, ground: 0.5, rock: 0.5, ghost: 0.5, steel: 0, fairy: 2 },
    ground: { fire: 2, electric: 2, grass: 0.5, poison: 2, flying: 0, bug: 0.5, rock: 2, steel: 2 },
    flying: { electric: 0.5, grass: 2, fighting: 2, bug: 2, rock: 0.5, steel: 0.5 },
    psychic: { fighting: 2, poison: 2, psychic: 0.5, dark: 0, steel: 0.5 },
    bug: { fire: 0.5, grass: 2, fighting: 0.5, poison: 0.5, flying: 0.5, psychic: 2, ghost: 0.5, dark: 2, steel: 0.5, fairy: 0.5 },
    rock: { fire: 2, ice: 2, fighting: 0.5, ground: 0.5, flying: 2, bug: 2, steel: 0.5 },
    ghost: { normal: 0, psychic: 2, ghost: 2, dark: 0.5 },
    dragon: { steel: 0.5, fairy: 0, dragon: 2 },
    dark: { fighting: 0.5, psychic: 2, ghost: 2, dark: 0.5, fairy: 0.5 },
    steel: { fire: 0.5, water: 0.5, electric: 0.5, ice: 2, rock: 2, fairy: 2, steel: 0.5 },
    fairy: { fire: 0.5, fighting: 2, poison: 0.5, dragon: 2, dark: 2, steel: 0.5 }
  };

  function normalizeType(raw) {
    return (raw || '').trim().toLowerCase();
  }

  function parseMoveType(button) {
    const classes = Array.from(button.classList || []);
    const typeClass = classes.find((c) => c.startsWith('type-'));
    if (typeClass) {
      return normalizeType(typeClass.replace('type-', ''));
    }

    const titleText = button.getAttribute('title') || '';
    const match = titleText.match(/Type:\s*([A-Za-z]+)/i);
    return match ? normalizeType(match[1]) : '';
  }

  function parseMovePower(button) {
    const titleText = button.getAttribute('title') || '';
    const match = titleText.match(/Base Power:\s*(\d+)/i);
    if (match) {
      return Number(match[1]);
    }

    const powerEl = button.querySelector('.movepower');
    return powerEl ? Number(powerEl.textContent.trim()) || 0 : 0;
  }

  function scoreMove(move, opponentTypes) {
    const basePower = move.basePower || 0;
    const stabBonus = move.isSTAB ? 1.2 : 1;
    const typeMultiplier = opponentTypes.reduce((acc, targetType) => {
      const moveChart = TYPE_EFFECTIVENESS[move.type] || {};
      const multiplier = moveChart[targetType] ?? 1;
      return acc * multiplier;
    }, 1);

    const utilityBonus = basePower === 0 ? 15 : 0;
    const score = basePower * stabBonus * typeMultiplier + utilityBonus;

    return {
      score,
      typeMultiplier,
      reason: buildReason(move, typeMultiplier, basePower)
    };
  }

  function buildReason(move, multiplier, basePower) {
    if (multiplier === 0) {
      return `${move.name} will have no effect.`;
    }
    if (multiplier >= 2) {
      return `${move.name} is super effective (${multiplier}x).`;
    }
    if (multiplier < 1) {
      return `${move.name} is resisted (${multiplier}x).`;
    }
    if (basePower === 0) {
      return `${move.name} is a status move; used as fallback utility.`;
    }
    return `${move.name} has solid neutral damage.`;
  }

  function recommendMove(state) {
    const { moves, opponentTypes } = state;
    if (!moves.length) {
      return null;
    }

    const scored = moves.map((move) => {
      const details = scoreMove(move, opponentTypes);
      return { ...move, ...details };
    });

    scored.sort((a, b) => b.score - a.score);
    return {
      top: scored[0],
      ranked: scored
    };
  }

  window.ShowdownAdvisorEngine = {
    parseMoveType,
    parseMovePower,
    recommendMove,
    normalizeType
  };
})();
