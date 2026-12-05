const FINDING_DESCRIPTIONS = {
  data: ['Survey lattice', 'Star catalogue', 'Polar archive'],
  fuel: ['Cryo-fuel cache', 'Tanker pod', 'Ice refinery'],
  hull: ['Repair swarm', 'Alloy reef', 'Lifeboat cache'],
  shortcut: ['Hidden-lane bearing', 'Slingshot chart', 'Gate beacon']
};

function generatePlanetsForSystem(systemId) {
  const planetCount = 2 + Math.floor(seededUnit(systemId * 101 + 7) * 3);
  const planets = [];
  const usedNames = new Set();
  for (let index = 0; index < planetCount; index += 1) {
    let nameIndex = Math.floor(seededUnit(systemId * 1009 + index * 97 + 13) * PLANET_NAME_POOL.length);
    while (usedNames.has(nameIndex)) nameIndex = (nameIndex + 7) % PLANET_NAME_POOL.length;
    usedNames.add(nameIndex);
    const typeRoll = (systemId * 7 + index * 3 + Math.floor(seededUnit(systemId * 313 + index) * 2)) % 4;
    const type = ['data', 'fuel', 'hull', 'shortcut'][typeRoll];
    const amountSeed = seededUnit(systemId * 733 + index * 41 + 5);
    let amount = 0;
    if (type === 'data') amount = 5 + Math.floor(amountSeed * 8);
    if (type === 'fuel') amount = 8 + Math.floor(amountSeed * 7);
    if (type === 'hull') amount = 10 + Math.floor(amountSeed * 9);
    const descriptions = FINDING_DESCRIPTIONS[type];
    planets.push({
      name: PLANET_NAME_POOL[nameIndex],
      color: PLANET_COLORS[(systemId + index * 2) % PLANET_COLORS.length],
      hasRing: seededUnit(systemId * 59 + index * 17) > 0.62,
      finding: { type, amount },
      description: descriptions[Math.floor(seededUnit(systemId * 211 + index * 31) * descriptions.length)],
      rewardText: ''
    });
  }
  return planets;
}

function scanCurrentSystem(state, now) {
  if (state.status !== 'playing' || state.shipAnimation) return false;
  const system = getCurrentSystem(state);
  if (system.kind === 'beacon' || isSystemScanned(state, system.id)) return false;
  const planets = generatePlanetsForSystem(system.id);
  state.planetsBySystem[system.id] = planets;
  state.scannedSystemIds.push(system.id);
  markSystemCharted(state, system.id);
  planets.forEach((planet) => {
    planet.rewardText = applyFindingReward(state, planet.finding);
    recordDiscovery(state, system, planet, planet.rewardText);
  });
  state.scanPulse = { systemId: system.id, startedAt: now, progress: 0 };
  state.statusMessage = `${system.name} charted. ${planets.length} planets named and logged.`;
  evaluateStranded(state);
  return true;
}

function updateScanPulse(state, now) {
  if (!state.scanPulse) return;
  state.scanPulse.progress = Math.min(1, (now - state.scanPulse.startedAt) / 1100);
  if (state.scanPulse.progress >= 1 && !state.shotMode) state.scanPulse = null;
}
