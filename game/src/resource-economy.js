const DEPOT_FUEL_DATA_COST = 10;
const DEPOT_FUEL_GAIN = 25;
const DEPOT_REPAIR_DATA_COST = 8;
const DEPOT_REPAIR_GAIN = 20;
const ENGINE_UPGRADE_DATA_COST = 30;
const SENSOR_UPGRADE_DATA_COST = 25;

function getEffectiveRouteFuelCost(state, route) {
  const baseCost = getBaseRouteFuelCost(route);
  if (!state.upgrades.engine) return baseCost;
  return Math.max(5, Math.round(baseCost * 0.8));
}

function applyRouteCost(state, preview) {
  state.fuel = Math.max(0, state.fuel - preview.fuelCost);
  state.hull = Math.max(0, state.hull - preview.hullCost);
}

function applyFindingReward(state, finding) {
  if (finding.type === 'data') {
    const sensorBonus = state.upgrades.sensor ? Math.round(finding.amount * 0.5) : 0;
    const gained = finding.amount + sensorBonus;
    state.data += gained;
    return `+${gained} DATA`;
  }
  if (finding.type === 'fuel') {
    state.fuel += finding.amount;
    return `+${finding.amount} FUEL cache`;
  }
  if (finding.type === 'hull') {
    state.hull = Math.min(100, state.hull + finding.amount);
    return `+${finding.amount} HULL repair`;
  }
  if (finding.type === 'shortcut') {
    const lockedShortcut = GALAXY_ROUTES.find((route) => route.shortcut && !state.unlockedShortcuts.includes(route.id));
    if (lockedShortcut) {
      state.unlockedShortcuts.push(lockedShortcut.id);
      const fromName = getSystemById(lockedShortcut.from).name.split(' ')[0];
      const toName = getSystemById(lockedShortcut.to).name.split(' ')[0];
      return `Shortcut ${fromName}↔${toName}`;
    }
    state.data += 10;
    return '+10 DATA bearing cache';
  }
  return 'No usable signal';
}

function isAtDepot(state) {
  return getCurrentSystem(state).kind === 'depot';
}

function exchangeDataForFuel(state) {
  if (!isAtDepot(state) || state.data < DEPOT_FUEL_DATA_COST || state.status !== 'playing') return false;
  state.data -= DEPOT_FUEL_DATA_COST;
  state.fuel += DEPOT_FUEL_GAIN;
  state.statusMessage = `Depot exchange complete: -${DEPOT_FUEL_DATA_COST} DATA, +${DEPOT_FUEL_GAIN} FUEL.`;
  return true;
}

function repairHullWithData(state) {
  if (!isAtDepot(state) || state.data < DEPOT_REPAIR_DATA_COST || state.hull >= 100 || state.status !== 'playing') return false;
  state.data -= DEPOT_REPAIR_DATA_COST;
  state.hull = Math.min(100, state.hull + DEPOT_REPAIR_GAIN);
  state.statusMessage = `Hull patched at the depot: -${DEPOT_REPAIR_DATA_COST} DATA, +${DEPOT_REPAIR_GAIN} HULL.`;
  return true;
}

function buyEngineUpgrade(state) {
  if (!isAtDepot(state) || state.upgrades.engine || state.data < ENGINE_UPGRADE_DATA_COST || state.status !== 'playing') return false;
  state.data -= ENGINE_UPGRADE_DATA_COST;
  state.upgrades.engine = true;
  state.statusMessage = 'Engine refit installed: every jump now costs 20% less fuel.';
  return true;
}

function buySensorUpgrade(state) {
  if (!isAtDepot(state) || state.upgrades.sensor || state.data < SENSOR_UPGRADE_DATA_COST || state.status !== 'playing') return false;
  state.data -= SENSOR_UPGRADE_DATA_COST;
  state.upgrades.sensor = true;
  state.statusMessage = 'Sensor array installed: DATA findings now pay 50% more.';
  return true;
}
