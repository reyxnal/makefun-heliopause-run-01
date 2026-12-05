function bindInputControls(game) {
  bindCanvasMouseControls(game);
  bindButtonControls(game);
  bindKeyboardControls(game);
}

function bindCanvasMouseControls(game) {
  game.canvas.addEventListener('click', (event) => {
    const rect = game.canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * (game.canvas.width / rect.width);
    const y = (event.clientY - rect.top) * (game.canvas.height / rect.height);
    const system = findSystemAtPoint(game.state, x, y, game.canvas.width, game.canvas.height);
    if (!system) return;
    if (system.id === game.state.currentSystemId) {
      scanCurrentSystem(game.state, performance.now());
      game.render(performance.now());
      return;
    }
    if (game.state.selectedSystemId === system.id) {
      beginJumpToSelected(game.state, performance.now());
    } else {
      selectNeighborSystem(game.state, system.id);
    }
    game.render(performance.now());
  });
}

function bindButtonControls(game) {
  document.getElementById('scanButton').addEventListener('click', () => {
    scanCurrentSystem(game.state, performance.now());
    game.render(performance.now());
  });
  document.getElementById('jumpButton').addEventListener('click', () => {
    beginJumpToSelected(game.state, performance.now());
    game.render(performance.now());
  });
  document.getElementById('restartButton').addEventListener('click', () => {
    game.restart();
  });
  document.getElementById('exchangeFuelButton').addEventListener('click', () => {
    exchangeDataForFuel(game.state);
    game.render(performance.now());
  });
  document.getElementById('repairHullButton').addEventListener('click', () => {
    repairHullWithData(game.state);
    game.render(performance.now());
  });
  document.getElementById('engineButton').addEventListener('click', () => {
    buyEngineUpgrade(game.state);
    game.render(performance.now());
  });
  document.getElementById('sensorButton').addEventListener('click', () => {
    buySensorUpgrade(game.state);
    game.render(performance.now());
  });
}

function bindKeyboardControls(game) {
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') {
      event.preventDefault();
      cycleNeighborSelection(game.state, event.shiftKey ? -1 : 1);
      game.render(performance.now());
      return;
    }
    if (event.key.startsWith('Arrow')) {
      event.preventDefault();
      selectNeighborByDirection(game.state, event.key);
      game.render(performance.now());
      return;
    }
    if (event.key === 'Enter') {
      beginJumpToSelected(game.state, performance.now());
      game.render(performance.now());
      return;
    }
    if (event.key.toLowerCase() === 's') {
      scanCurrentSystem(game.state, performance.now());
      game.render(performance.now());
      return;
    }
    if (event.key.toLowerCase() === 'r') {
      game.restart();
    }
  });
}

function cycleNeighborSelection(state, direction) {
  const neighbors = getNeighborSystemIds(state, state.currentSystemId);
  if (neighbors.length === 0) return;
  const currentIndex = neighbors.indexOf(state.selectedSystemId);
  const nextIndex = currentIndex === -1 ? 0 : (currentIndex + direction + neighbors.length) % neighbors.length;
  selectNeighborSystem(state, neighbors[nextIndex]);
}

function selectNeighborByDirection(state, key) {
  const current = getCurrentSystem(state);
  const neighbors = getNeighborSystemIds(state, state.currentSystemId);
  let bestId = null;
  let bestScore = -Infinity;
  neighbors.forEach((systemId) => {
    const system = getSystemById(systemId);
    const dx = system.x - current.x;
    const dy = system.y - current.y;
    let score = 0;
    if (key === 'ArrowRight') score = dx;
    if (key === 'ArrowLeft') score = -dx;
    if (key === 'ArrowDown') score = dy;
    if (key === 'ArrowUp') score = -dy;
    if (score > bestScore) {
      bestScore = score;
      bestId = systemId;
    }
  });
  if (bestId !== null) selectNeighborSystem(state, bestId);
}
