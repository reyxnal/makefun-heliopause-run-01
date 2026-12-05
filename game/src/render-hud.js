function renderGameHud(state) {
  renderResourceHud(state);
  renderObjective(state);
  renderSystemPanel(state);
  renderPlanetCards(state);
  renderRoutePreview(state);
  renderDepotControls(state);
  renderUpgradeStatus(state);
  renderStatusBanner(state);
  renderDiscoveryLog(state, document.getElementById('discoveryLog'));
}

function renderResourceHud(state) {
  document.getElementById('fuelValue').textContent = state.fuel;
  document.getElementById('hullValue').textContent = state.hull;
  document.getElementById('dataValue').textContent = state.data;
  document.getElementById('chartedValue').textContent = `${getChartedCount(state)}/15`;
  document.getElementById('fuelBar').style.width = `${Math.max(0, Math.min(100, state.fuel))}%`;
  document.getElementById('hullBar').style.width = `${Math.max(0, Math.min(100, state.hull))}%`;
}

function renderObjective(state) {
  const charted = getChartedCount(state);
  const beaconText = isBeaconUnlocked(state) ? 'Beacon open.' : `Beacon locked (${9 - charted} more).`;
  document.getElementById('objectiveText').textContent = `Objective: chart 9 systems → Heliopause Beacon. ${beaconText}`;
}

function renderSystemPanel(state) {
  const system = getCurrentSystem(state);
  document.getElementById('systemName').textContent = system.name;
  const kindText = system.kind === 'depot' ? 'Depot system' : system.kind === 'beacon' ? 'Beacon system' : 'Exploration system';
  const chartedText = isSystemCharted(state, system.id) ? 'Charted' : 'Uncharted';
  document.getElementById('systemMeta').textContent = `${kindText} · ${chartedText} · ${system.note}`;
}

function renderPlanetCards(state) {
  const list = document.getElementById('planetList');
  list.innerHTML = '';
  const system = getCurrentSystem(state);
  const scanned = isSystemScanned(state, system.id);
  const planets = scanned ? state.planetsBySystem[system.id] : generatePlanetsForSystem(system.id);
  planets.forEach((planet) => {
    const card = document.createElement('article');
    card.className = scanned ? 'planet-card found' : 'planet-card unknown';
    const orb = document.createElement('div');
    orb.className = planet.hasRing ? 'planet-orb ringed' : 'planet-orb';
    orb.style.background = scanned
      ? `radial-gradient(circle at 32% 28%, #ffffff 0 12%, ${planet.color} 34%, #10233f 100%)`
      : 'radial-gradient(circle at 32% 28%, #9fb3cc 0 10%, #38506f 42%, #0b1626 100%)';
    const text = document.createElement('div');
    text.className = 'planet-text';
    const name = document.createElement('strong');
    name.textContent = scanned ? planet.name : 'Unnamed world';
    const detail = document.createElement('span');
    detail.textContent = scanned ? `${planet.description} — ${planet.rewardText}` : 'Scan to name this planet';
    text.appendChild(name);
    text.appendChild(detail);
    card.appendChild(orb);
    card.appendChild(text);
    list.appendChild(card);
  });
}

function renderRoutePreview(state) {
  const previewBox = document.getElementById('routePreview');
  const jumpButton = document.getElementById('jumpButton');
  const scanButton = document.getElementById('scanButton');
  const system = getCurrentSystem(state);
  scanButton.disabled = state.status !== 'playing' || Boolean(state.shipAnimation) || isSystemScanned(state, system.id) || system.kind === 'beacon';
  scanButton.textContent = isSystemScanned(state, system.id) ? 'SCANNED' : 'SCAN SYSTEM';
  if (state.shipAnimation) {
    const target = getSystemById(state.shipAnimation.toId);
    previewBox.textContent = `In transit to ${target.name}. Engine trail lit; arrival imminent.`;
    jumpButton.disabled = true;
    jumpButton.textContent = 'JUMPING';
    return;
  }
  if (state.selectedSystemId === null) {
    previewBox.textContent = 'Select a neighboring system to preview fuel and hull cost.';
    jumpButton.disabled = true;
    jumpButton.textContent = 'JUMP';
    return;
  }
  const preview = getRoutePreview(state, state.selectedSystemId);
  if (!preview) {
    previewBox.textContent = 'No active route to that system.';
    jumpButton.disabled = true;
    return;
  }
  const stormText = preview.route.storm ? ` Storm route: -${preview.hullCost} HULL.` : '';
  const lockText = preview.enterable ? '' : ` ${preview.lockedReason}.`;
  previewBox.textContent = `Route to ${preview.target.name}: ${preview.fuelCost} FUEL.${stormText}${lockText}`;
  jumpButton.disabled = state.status !== 'playing' || !preview.enterable || !preview.canAfford;
  jumpButton.textContent = `JUMP · ${preview.fuelCost} FUEL`;
}

function renderDepotControls(state) {
  const depotPanel = document.getElementById('depotPanel');
  const atDepot = isAtDepot(state) && state.status === 'playing' && !state.shipAnimation;
  depotPanel.style.display = atDepot ? 'grid' : 'none';
  if (!atDepot) return;
  document.getElementById('exchangeFuelButton').disabled = state.data < DEPOT_FUEL_DATA_COST;
  document.getElementById('repairHullButton').disabled = state.data < DEPOT_REPAIR_DATA_COST || state.hull >= 100;
  document.getElementById('engineButton').disabled = state.upgrades.engine || state.data < ENGINE_UPGRADE_DATA_COST;
  document.getElementById('sensorButton').disabled = state.upgrades.sensor || state.data < SENSOR_UPGRADE_DATA_COST;
  document.getElementById('engineButton').textContent = state.upgrades.engine ? 'ENGINE INSTALLED' : `ENGINE · ${ENGINE_UPGRADE_DATA_COST} DATA`;
  document.getElementById('sensorButton').textContent = state.upgrades.sensor ? 'SENSOR INSTALLED' : `SENSOR · ${SENSOR_UPGRADE_DATA_COST} DATA`;
}

function renderUpgradeStatus(state) {
  const engineText = state.upgrades.engine ? 'Engine refit: jump fuel -20%' : 'Engine: standard drive';
  const sensorText = state.upgrades.sensor ? 'Sensor array: DATA findings +50%' : 'Sensor: standard array';
  document.getElementById('upgradeStatus').textContent = `${engineText} · ${sensorText}`;
}

function renderStatusBanner(state) {
  const banner = document.getElementById('statusBanner');
  if (state.status === 'won' && state.finalScore) {
    banner.className = 'status-banner won';
    banner.textContent = `RUN COMPLETE — Charted ${state.finalScore.charted}/15 · Discoveries ${state.finalScore.discoveries} · Fuel left ${state.finalScore.fuel} · Hull ${state.finalScore.hull}`;
    return;
  }
  if (state.status === 'lost' && state.finalScore) {
    banner.className = 'status-banner lost';
    banner.textContent = `RUN LOST — Charted ${state.finalScore.charted}/15 · Discoveries ${state.finalScore.discoveries} · ${state.statusMessage}`;
    return;
  }
  banner.className = 'status-banner';
  banner.textContent = state.statusMessage;
}
