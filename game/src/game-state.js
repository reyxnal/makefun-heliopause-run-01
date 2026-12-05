function createInitialState() {
  return {
    currentSystemId: 0,
    selectedSystemId: null,
    fuel: 100,
    hull: 100,
    data: 0,
    chartedSystemIds: [],
    scannedSystemIds: [],
    visitedSystemIds: [0],
    planetsBySystem: {},
    discoveries: [],
    upgrades: { engine: false, sensor: false },
    unlockedShortcuts: [],
    status: 'playing',
    statusMessage: 'Chart 9 systems, then ride the amber signal to the Heliopause Beacon.',
    shipAnimation: null,
    scanPulse: null,
    lastFindingFlash: null,
    shotMode: null,
    finalScore: null
  };
}

function getCurrentSystem(state) {
  return getSystemById(state.currentSystemId);
}

function getChartedCount(state) {
  return state.chartedSystemIds.length;
}

function isSystemCharted(state, systemId) {
  return state.chartedSystemIds.includes(systemId);
}

function isSystemScanned(state, systemId) {
  return state.scannedSystemIds.includes(systemId);
}

function isBeaconUnlocked(state) {
  return getChartedCount(state) >= 9;
}

function getNeighborSystemIds(state, systemId) {
  return getRoutesForSystem(systemId, state.unlockedShortcuts).map((route) => getOtherSystemId(route, systemId));
}

function canEnterSystem(state, systemId) {
  const system = getSystemById(systemId);
  if (!system) return false;
  if (system.kind === 'beacon' && !isBeaconUnlocked(state)) return false;
  return true;
}

function markSystemVisited(state, systemId) {
  if (!state.visitedSystemIds.includes(systemId)) state.visitedSystemIds.push(systemId);
}

function markSystemCharted(state, systemId) {
  if (!state.chartedSystemIds.includes(systemId)) state.chartedSystemIds.push(systemId);
}

function evaluateStranded(state) {
  if (state.status !== 'playing' || state.shipAnimation) return false;
  const currentSystem = getCurrentSystem(state);
  if (currentSystem.kind === 'depot') return false;
  const previews = getNeighborSystemIds(state, state.currentSystemId).map((systemId) => getRoutePreview(state, systemId));
  const hasAffordableRoute = previews.some((preview) => preview && preview.canAfford && preview.enterable);
  if (!hasAffordableRoute) {
    state.status = 'lost';
    state.statusMessage = 'Stranded: the Pelagic has no fuel for any neighboring route.';
    state.finalScore = buildFinalScore(state);
    return true;
  }
  return false;
}

function buildFinalScore(state) {
  return {
    charted: getChartedCount(state),
    discoveries: state.discoveries.length,
    fuel: state.fuel,
    hull: state.hull,
    data: state.data
  };
}

function finishRunAsWin(state) {
  state.status = 'won';
  state.statusMessage = 'Beacon reached. The Pelagic slips beyond the solar wind.';
  state.finalScore = buildFinalScore(state);
}

function finishRunAsHullLoss(state) {
  state.status = 'lost';
  state.statusMessage = 'Hull failure: storm shear tore the Pelagic open.';
  state.finalScore = buildFinalScore(state);
}
