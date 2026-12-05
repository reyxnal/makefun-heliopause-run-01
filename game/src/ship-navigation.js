function getRoutePreview(state, targetSystemId) {
  const route = findRouteBetween(state.currentSystemId, targetSystemId);
  if (!route || !isRouteActive(route, state.unlockedShortcuts)) return null;
  const target = getSystemById(targetSystemId);
  const fuelCost = getEffectiveRouteFuelCost(state, route);
  const hullCost = route.storm ? 8 : 0;
  const enterable = canEnterSystem(state, targetSystemId);
  return {
    route,
    target,
    fuelCost,
    hullCost,
    enterable,
    canAfford: state.fuel >= fuelCost,
    lockedReason: enterable ? '' : 'Beacon locked: chart 9 systems first'
  };
}

function selectNeighborSystem(state, targetSystemId) {
  if (state.status !== 'playing' || state.shipAnimation) return null;
  const preview = getRoutePreview(state, targetSystemId);
  if (!preview) return null;
  state.selectedSystemId = targetSystemId;
  if (!preview.enterable) {
    state.statusMessage = preview.lockedReason + '.';
  } else if (!preview.canAfford) {
    state.statusMessage = `Not enough fuel for ${preview.target.name}: needs ${preview.fuelCost}.`;
  } else if (preview.route.storm) {
    state.statusMessage = `Storm route to ${preview.target.name}: ${preview.fuelCost} fuel, -8 hull.`;
  } else {
    state.statusMessage = `Route plotted to ${preview.target.name}: ${preview.fuelCost} fuel.`;
  }
  return preview;
}

function beginJumpToSelected(state, now) {
  if (state.status !== 'playing' || state.shipAnimation || state.selectedSystemId === null) return false;
  const preview = getRoutePreview(state, state.selectedSystemId);
  if (!preview || !preview.enterable || !preview.canAfford) return false;
  applyRouteCost(state, preview);
  state.shipAnimation = {
    fromId: state.currentSystemId,
    toId: state.selectedSystemId,
    routeId: preview.route.id,
    startedAt: now,
    duration: 950,
    progress: 0
  };
  state.statusMessage = `Jumping to ${preview.target.name}...`;
  if (state.hull <= 0) finishRunAsHullLoss(state);
  return true;
}

function updateShipAnimation(state, now) {
  if (!state.shipAnimation) return false;
  const elapsed = now - state.shipAnimation.startedAt;
  state.shipAnimation.progress = Math.min(1, elapsed / state.shipAnimation.duration);
  if (state.shipAnimation.progress >= 1) {
    completeJump(state);
    return true;
  }
  return false;
}

function completeJump(state) {
  if (!state.shipAnimation) return false;
  const destinationId = state.shipAnimation.toId;
  state.currentSystemId = destinationId;
  state.selectedSystemId = null;
  state.shipAnimation = null;
  markSystemVisited(state, destinationId);
  const destination = getSystemById(destinationId);
  if (destination.kind === 'beacon' && isBeaconUnlocked(state)) {
    finishRunAsWin(state);
    return true;
  }
  state.statusMessage = `Arrived at ${destination.name}. Scan the system or plot the next route.`;
  evaluateStranded(state);
  return true;
}

function travelToNeighbor(state, targetSystemId, now) {
  const preview = selectNeighborSystem(state, targetSystemId);
  if (!preview) return false;
  if (!beginJumpToSelected(state, now)) return false;
  return completeJump(state);
}
