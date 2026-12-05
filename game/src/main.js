function bootHeliopauseRun() {
  const canvas = document.getElementById('galaxyMap');
  const game = {
    canvas,
    state: createInitialState(),
    render(now) {
      renderAll(game, now);
    },
    restart() {
      game.state = createInitialState();
      renderAll(game, performance.now());
    }
  };
  applyShotStateFromUrl(game.state);
  bindInputControls(game);
  if (game.state.shotMode) {
    renderAll(game, 1400);
    return;
  }
  requestAnimationFrame((now) => gameLoop(game, now));
}

function gameLoop(game, now) {
  updateShipAnimation(game.state, now);
  updateScanPulse(game.state, now);
  renderAll(game, now);
  requestAnimationFrame((nextNow) => gameLoop(game, nextNow));
}

function renderAll(game, now) {
  const ctx = game.canvas.getContext('2d');
  drawGalaxyMap(ctx, game.state, now);
  renderGameHud(game.state);
}

function applyShotStateFromUrl(state) {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (!shot) return;
  state.shotMode = shot;
  if (shot === 'cover') buildCoverShotState(state);
  if (shot === 'scan') buildScanShotState(state);
  if (shot === 'beacon') buildBeaconShotState(state);
}

function travelAndScan(state, systemId, now) {
  const arrived = travelToNeighbor(state, systemId, now);
  if (arrived) scanCurrentSystem(state, now + 10);
  return arrived;
}

function prepareAtDepot(state, minimumFuel) {
  if (state.data >= ENGINE_UPGRADE_DATA_COST && !state.upgrades.engine) buyEngineUpgrade(state);
  while (state.fuel < minimumFuel && state.data >= DEPOT_FUEL_DATA_COST) {
    if (!exchangeDataForFuel(state)) break;
  }
}

function buildCoverShotState(state) {
  scanCurrentSystem(state, 0);
  travelAndScan(state, 1, 100);
  travelAndScan(state, 3, 200);
  travelAndScan(state, 4, 300);
  travelAndScan(state, 6, 400);
  travelAndScan(state, 9, 500);
  travelAndScan(state, 10, 600);
  selectNeighborSystem(state, 12);
  beginJumpToSelected(state, 5000);
  if (state.shipAnimation) state.shipAnimation.progress = 0.5;
  state.scanPulse = null;
  state.statusMessage = 'Mid-route to Choir of Static: fuel spent, trail lit, beacon still locked.';
}

function buildScanShotState(state) {
  scanCurrentSystem(state, 0);
  travelAndScan(state, 1, 100);
  travelAndScan(state, 3, 200);
  travelToNeighbor(state, 6, 300);
  scanCurrentSystem(state, 1000);
  if (state.scanPulse) state.scanPulse.progress = 0.45;
  selectNeighborSystem(state, 9);
  state.statusMessage = 'Scan pulse over Nadir Vault: planets named, findings landing in the log.';
}

function buildBeaconShotState(state) {
  scanCurrentSystem(state, 0);
  travelAndScan(state, 1, 100);
  travelAndScan(state, 3, 200);
  travelAndScan(state, 4, 300);
  prepareAtDepot(state, 42);
  travelAndScan(state, 6, 400);
  travelAndScan(state, 8, 500);
  prepareAtDepot(state, 48);
  travelAndScan(state, 10, 600);
  travelAndScan(state, 12, 700);
  travelAndScan(state, 11, 800);
  travelAndScan(state, 9, 900);
  travelAndScan(state, 7, 1000);
  travelToNeighbor(state, 9, 1100);
  travelToNeighbor(state, 12, 1200);
  state.scanPulse = null;
  selectNeighborSystem(state, 14);
  state.statusMessage = 'Eleven systems charted. The Heliopause Beacon is open and burning amber.';
}

window.addEventListener('DOMContentLoaded', bootHeliopauseRun);
