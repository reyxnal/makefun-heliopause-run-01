function recordDiscovery(state, system, planet, rewardText) {
  const entry = {
    systemName: system.name,
    planetName: planet.name,
    description: planet.description,
    rewardText
  };
  state.discoveries.push(entry);
  state.lastFindingFlash = { systemId: system.id, planetName: planet.name, startedAt: performance.now() };
  return entry;
}

function formatDiscoveryEntry(entry) {
  return `${entry.systemName} · ${entry.planetName}: ${entry.description} (${entry.rewardText})`;
}

function getRecentDiscoveries(state, count) {
  return state.discoveries.slice(-count).reverse();
}

function renderDiscoveryLog(state, logElement) {
  logElement.innerHTML = '';
  const entries = getRecentDiscoveries(state, 5);
  if (entries.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'log-entry empty';
    empty.textContent = 'No discoveries yet. Scan a system to name its planets.';
    logElement.appendChild(empty);
    return;
  }
  entries.forEach((entry) => {
    const row = document.createElement('div');
    row.className = 'log-entry';
    const title = document.createElement('strong');
    title.textContent = `${entry.systemName} · ${entry.planetName}`;
    const detail = document.createElement('span');
    detail.textContent = `${entry.description} — ${entry.rewardText}`;
    row.appendChild(title);
    row.appendChild(detail);
    logElement.appendChild(row);
  });
}
