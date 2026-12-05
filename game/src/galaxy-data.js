const GALAXY_SYSTEMS = [
  { id: 0, name: 'Pelagic Anchorage', x: 0.08, y: 0.55, kind: 'depot', starColor: '#ffd166', note: 'Home berth of the SV Pelagic' },
  { id: 1, name: 'Vesper Shoal', x: 0.18, y: 0.29, kind: 'system', starColor: '#9be7ff', note: 'Shallow comet lanes' },
  { id: 2, name: 'Cinder Reef', x: 0.20, y: 0.74, kind: 'system', starColor: '#ff9f6e', note: 'Warm dust and old wrecks' },
  { id: 3, name: 'Threnody Drift', x: 0.32, y: 0.48, kind: 'system', starColor: '#c3b6ff', note: 'A slow river of ice' },
  { id: 4, name: 'Auric Hollow', x: 0.40, y: 0.22, kind: 'depot', starColor: '#ffe29a', note: 'Fuel brokers in a hollow moon' },
  { id: 5, name: 'Glassmere Reach', x: 0.43, y: 0.70, kind: 'system', starColor: '#8ff5d2', note: 'Transparent storms over bright seas' },
  { id: 6, name: 'Nadir Vault', x: 0.53, y: 0.42, kind: 'system', starColor: '#f7a8ff', note: 'A vault of silent relays' },
  { id: 7, name: 'Sable Meridian', x: 0.57, y: 0.79, kind: 'system', starColor: '#b8c7ff', note: 'Black sand tides' },
  { id: 8, name: 'Ion Orchard', x: 0.65, y: 0.25, kind: 'depot', starColor: '#a7f3a1', note: 'Charged groves and repair docks' },
  { id: 9, name: 'Kestrel Expanse', x: 0.69, y: 0.57, kind: 'system', starColor: '#ffd6a5', note: 'Fast winds, faster rumors' },
  { id: 10, name: 'Pale Observatory', x: 0.77, y: 0.35, kind: 'system', starColor: '#e8f6ff', note: 'Telescopes aimed beyond the rim' },
  { id: 11, name: 'Umbral Shelf', x: 0.79, y: 0.74, kind: 'system', starColor: '#a0a8ff', note: 'Shadowed cliffs of frozen gas' },
  { id: 12, name: 'Choir of Static', x: 0.87, y: 0.50, kind: 'system', starColor: '#ffb3c7', note: 'Signals that almost form words' },
  { id: 13, name: 'Far Lantern', x: 0.92, y: 0.27, kind: 'system', starColor: '#fff3b0', note: 'Last lamp before the edge' },
  { id: 14, name: 'Heliopause Beacon', x: 0.96, y: 0.59, kind: 'beacon', starColor: '#ffb703', note: 'The amber gate out of the solar wind' }
];

const GALAXY_ROUTES = [
  { id: '0-1', from: 0, to: 1, storm: false, shortcut: false },
  { id: '0-2', from: 0, to: 2, storm: false, shortcut: false },
  { id: '0-3', from: 0, to: 3, storm: false, shortcut: false },
  { id: '1-3', from: 1, to: 3, storm: false, shortcut: false },
  { id: '1-4', from: 1, to: 4, storm: false, shortcut: false },
  { id: '2-3', from: 2, to: 3, storm: false, shortcut: false },
  { id: '2-5', from: 2, to: 5, storm: false, shortcut: false },
  { id: '3-4', from: 3, to: 4, storm: false, shortcut: false },
  { id: '3-5', from: 3, to: 5, storm: false, shortcut: false },
  { id: '3-6', from: 3, to: 6, storm: true, shortcut: false },
  { id: '4-6', from: 4, to: 6, storm: false, shortcut: false },
  { id: '4-8', from: 4, to: 8, storm: false, shortcut: false },
  { id: '5-6', from: 5, to: 6, storm: false, shortcut: false },
  { id: '5-7', from: 5, to: 7, storm: false, shortcut: false },
  { id: '6-8', from: 6, to: 8, storm: false, shortcut: false },
  { id: '6-9', from: 6, to: 9, storm: true, shortcut: false },
  { id: '7-9', from: 7, to: 9, storm: false, shortcut: false },
  { id: '7-11', from: 7, to: 11, storm: false, shortcut: false },
  { id: '8-10', from: 8, to: 10, storm: false, shortcut: false },
  { id: '9-10', from: 9, to: 10, storm: false, shortcut: false },
  { id: '9-11', from: 9, to: 11, storm: false, shortcut: false },
  { id: '9-12', from: 9, to: 12, storm: true, shortcut: false },
  { id: '10-12', from: 10, to: 12, storm: false, shortcut: false },
  { id: '10-13', from: 10, to: 13, storm: false, shortcut: false },
  { id: '11-12', from: 11, to: 12, storm: false, shortcut: false },
  { id: '12-13', from: 12, to: 13, storm: false, shortcut: false },
  { id: '12-14', from: 12, to: 14, storm: false, shortcut: false },
  { id: '13-14', from: 13, to: 14, storm: false, shortcut: false },
  { id: '4-9', from: 4, to: 9, storm: false, shortcut: true },
  { id: '5-10', from: 5, to: 10, storm: false, shortcut: true },
  { id: '8-12', from: 8, to: 12, storm: false, shortcut: true }
];

const PLANET_NAME_POOL = [
  'Aster Vale', 'Brine Crown', 'Cinder Lark', 'Dusk Anvil', 'Ember Silt', 'Fable Rock',
  'Garnet Shallows', 'Halo Fen', 'Iolite Steppe', 'Juniper Wake', 'Kite Harbor', 'Lumen Scar',
  'Mica Garden', 'Nacre Basin', 'Opal Throat', 'Pumice Choir', 'Quartz Mire', 'Ribbon Mesa',
  'Saffron Deep', 'Tidal Forge', 'Umber Orchard', 'Velvet Shoal', 'Willow Static', 'Xenon Hollow',
  'Yellow Archive', 'Zephyr Vault', 'Amber Relay', 'Beryl Current', 'Cobalt Nest', 'Drift Chapel',
  'Eider Plain', 'Frost Ledger', 'Golden Undertow', 'Harbor of Teeth', 'Ivory Tempest', 'Jade Sump',
  'Keel Garden', 'Lantern Reef', 'Magnet Meadow', 'Night Orchard', 'Ochre Signal', 'Pearl Trench'
];

const PLANET_COLORS = ['#6ee7ff', '#ffb86b', '#b8f7a1', '#f7a8ff', '#ffe29a', '#8ff5d2', '#ff9fb2', '#c3b6ff'];

function getSystemById(systemId) {
  return GALAXY_SYSTEMS.find((system) => system.id === systemId);
}

function getBeaconSystem() {
  return GALAXY_SYSTEMS.find((system) => system.kind === 'beacon');
}

function findRouteBetween(fromId, toId) {
  return GALAXY_ROUTES.find((route) => {
    return (route.from === fromId && route.to === toId) || (route.from === toId && route.to === fromId);
  }) || null;
}

function getOtherSystemId(route, systemId) {
  return route.from === systemId ? route.to : route.from;
}

function isRouteActive(route, unlockedShortcuts) {
  return !route.shortcut || unlockedShortcuts.includes(route.id);
}

function getRoutesForSystem(systemId, unlockedShortcuts) {
  return GALAXY_ROUTES.filter((route) => {
    const touchesSystem = route.from === systemId || route.to === systemId;
    return touchesSystem && isRouteActive(route, unlockedShortcuts);
  });
}

function getRouteDistance(route) {
  const from = getSystemById(route.from);
  const to = getSystemById(route.to);
  const dx = from.x - to.x;
  const dy = from.y - to.y;
  return Math.sqrt(dx * dx + dy * dy);
}

function getBaseRouteFuelCost(route) {
  const distanceCost = Math.round(7 + getRouteDistance(route) * 34);
  const clampedCost = Math.max(6, Math.min(18, distanceCost));
  if (!route.storm) return clampedCost;
  return Math.max(6, Math.round(clampedCost * 0.68));
}

function seededUnit(seed) {
  let value = Math.imul(seed + 1, 2654435761) >>> 0;
  value ^= value >>> 16;
  value = Math.imul(value, 2246822519) >>> 0;
  value ^= value >>> 13;
  return (value >>> 0) / 4294967296;
}
