function getSystemScreenPosition(system, width, height) {
  return {
    x: 54 + system.x * (width - 108),
    y: 48 + system.y * (height - 96)
  };
}

function drawGalaxyMap(ctx, state, now) {
  const width = ctx.canvas.width;
  const height = ctx.canvas.height;
  drawSpaceBackground(ctx, width, height);
  drawRoutes(ctx, state, width, height);
  drawScanPulse(ctx, state, width, height, now);
  drawSystemNodes(ctx, state, width, height, now);
  drawShipAndTrail(ctx, state, width, height, now);
}

function drawSpaceBackground(ctx, width, height) {
  const gradient = ctx.createRadialGradient(width * 0.55, height * 0.45, 40, width * 0.55, height * 0.45, width * 0.85);
  gradient.addColorStop(0, '#10233f');
  gradient.addColorStop(0.55, '#081426');
  gradient.addColorStop(1, '#030812');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
  drawNebula(ctx, width * 0.24, height * 0.30, 170, 'rgba(80, 140, 255, 0.16)');
  drawNebula(ctx, width * 0.72, height * 0.62, 210, 'rgba(255, 120, 180, 0.10)');
  drawNebula(ctx, width * 0.86, height * 0.24, 130, 'rgba(255, 190, 80, 0.12)');
  ctx.fillStyle = 'rgba(190, 225, 255, 0.75)';
  for (let i = 0; i < 150; i += 1) {
    const x = seededUnit(i * 17 + 3) * width;
    const y = seededUnit(i * 29 + 11) * height;
    const radius = 0.7 + seededUnit(i * 43 + 5) * 1.7;
    ctx.globalAlpha = 0.35 + seededUnit(i * 61 + 7) * 0.6;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawNebula(ctx, x, y, radius, color) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

function drawRoutes(ctx, state, width, height) {
  GALAXY_ROUTES.forEach((route) => {
    if (!isRouteActive(route, state.unlockedShortcuts)) return;
    const from = getSystemScreenPosition(getSystemById(route.from), width, height);
    const to = getSystemScreenPosition(getSystemById(route.to), width, height);
    const isPreview = state.selectedSystemId !== null && findRouteBetween(state.currentSystemId, state.selectedSystemId) === route;
    const isActiveJump = state.shipAnimation && state.shipAnimation.routeId === route.id;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    if (isPreview || isActiveJump) {
      ctx.strokeStyle = '#7df9ff';
      ctx.lineWidth = 5;
      ctx.shadowColor = '#7df9ff';
      ctx.shadowBlur = 16;
    } else if (route.storm) {
      ctx.strokeStyle = 'rgba(255, 150, 80, 0.82)';
      ctx.lineWidth = 2.4;
      ctx.setLineDash([8, 6]);
    } else if (route.shortcut) {
      ctx.strokeStyle = 'rgba(125, 249, 255, 0.72)';
      ctx.lineWidth = 2.2;
      ctx.setLineDash([3, 7]);
    } else {
      ctx.strokeStyle = 'rgba(150, 190, 255, 0.34)';
      ctx.lineWidth = 2;
    }
    ctx.stroke();
    ctx.restore();
    if (route.storm) drawStormMark(ctx, (from.x + to.x) / 2, (from.y + to.y) / 2);
  });
}

function drawStormMark(ctx, x, y) {
  ctx.save();
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 3, y - 8);
  ctx.lineTo(x - 3, y + 1);
  ctx.lineTo(x + 2, y + 1);
  ctx.lineTo(x - 4, y + 9);
  ctx.stroke();
  ctx.restore();
}

function drawSystemNodes(ctx, state, width, height, now) {
  GALAXY_SYSTEMS.forEach((system) => {
    const pos = getSystemScreenPosition(system, width, height);
    const charted = isSystemCharted(state, system.id);
    const visited = state.visitedSystemIds.includes(system.id);
    const selected = state.selectedSystemId === system.id;
    const current = state.currentSystemId === system.id && !state.shipAnimation;
    const beaconOpen = system.kind === 'beacon' && isBeaconUnlocked(state);
    ctx.save();
    if (system.kind === 'beacon') drawBeaconPulse(ctx, pos, beaconOpen, now);
    if (selected) {
      ctx.strokeStyle = '#7df9ff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, 22, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (current) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, 18, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.shadowColor = system.starColor;
    ctx.shadowBlur = charted || beaconOpen ? 18 : 6;
    ctx.fillStyle = charted || visited || beaconOpen ? system.starColor : 'rgba(150, 170, 205, 0.55)';
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, system.kind === 'beacon' ? 12 : 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    if (system.kind === 'depot') {
      ctx.strokeStyle = '#d9ffb8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(pos.x, pos.y - 16);
      ctx.lineTo(pos.x + 16, pos.y);
      ctx.lineTo(pos.x, pos.y + 16);
      ctx.lineTo(pos.x - 16, pos.y);
      ctx.closePath();
      ctx.stroke();
    }
    drawSystemLabel(ctx, system, pos, charted, beaconOpen);
    ctx.restore();
  });
}

function drawBeaconPulse(ctx, pos, beaconOpen, now) {
  const phase = (now % 1600) / 1600;
  ctx.save();
  ctx.strokeStyle = beaconOpen ? 'rgba(255, 183, 3, 0.9)' : 'rgba(255, 183, 3, 0.35)';
  ctx.lineWidth = 3;
  for (let ring = 0; ring < 3; ring += 1) {
    const radius = 18 + ((phase + ring / 3) % 1) * 30;
    ctx.globalAlpha = beaconOpen ? 0.85 - ring * 0.18 : 0.35;
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, radius, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawSystemLabel(ctx, system, pos, charted, beaconOpen) {
  ctx.save();
  ctx.font = '700 16px Arial, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(2, 8, 20, 0.88)';
  ctx.fillStyle = charted || beaconOpen ? '#ffffff' : 'rgba(220, 235, 255, 0.78)';
  let align = 'center';
  let labelX = pos.x;
  if (system.x < 0.14) { align = 'left'; labelX = pos.x + 14; }
  if (system.x > 0.88) { align = 'right'; labelX = pos.x - 14; }
  let labelY = system.y < 0.30 ? pos.y - 24 : pos.y + 24;
  if (system.id === 9 || system.id === 10) labelY = pos.y - 24;
  if (system.id === 12) labelY = pos.y + 24;
  if (system.id === 14) labelY = pos.y + 27;
  ctx.textAlign = align;
  ctx.strokeText(system.name, labelX, labelY);
  ctx.fillText(system.name, labelX, labelY);
  if (system.kind === 'depot') {
    ctx.font = '700 12px Arial, sans-serif';
    ctx.fillStyle = '#d9ffb8';
    const depotY = labelY + (system.y < 0.30 ? -15 : 15);
    ctx.strokeText('DEPOT', labelX, depotY);
    ctx.fillText('DEPOT', labelX, depotY);
  }
  if (system.kind === 'beacon') {
    ctx.font = '700 12px Arial, sans-serif';
    ctx.fillStyle = beaconOpen ? '#ffd166' : '#ffb3c7';
    const beaconText = beaconOpen ? 'BEACON OPEN' : 'BEACON LOCKED';
    ctx.strokeText(beaconText, labelX, labelY + 16);
    ctx.fillText(beaconText, labelX, labelY + 16);
  }
  ctx.restore();
}

function getShipScreenPosition(state, width, height) {
  if (state.shipAnimation) {
    const from = getSystemScreenPosition(getSystemById(state.shipAnimation.fromId), width, height);
    const to = getSystemScreenPosition(getSystemById(state.shipAnimation.toId), width, height);
    const progress = state.shipAnimation.progress;
    return {
      x: from.x + (to.x - from.x) * progress,
      y: from.y + (to.y - from.y) * progress,
      angle: Math.atan2(to.y - from.y, to.x - from.x),
      from,
      to
    };
  }
  const current = getSystemScreenPosition(getCurrentSystem(state), width, height);
  return { x: current.x + 18, y: current.y - 18, angle: -0.35, from: current, to: current };
}

function drawShipAndTrail(ctx, state, width, height, now) {
  const ship = getShipScreenPosition(state, width, height);
  if (state.shipAnimation) {
    for (let i = 1; i <= 14; i += 1) {
      const back = i / 18;
      const x = ship.x - Math.cos(ship.angle) * back * 90;
      const y = ship.y - Math.sin(ship.angle) * back * 90;
      ctx.save();
      ctx.globalAlpha = 0.55 - i * 0.03;
      ctx.fillStyle = i % 2 ? '#7df9ff' : '#ffd166';
      ctx.beginPath();
      ctx.arc(x, y, 4.5 - i * 0.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
  ctx.save();
  ctx.translate(ship.x, ship.y);
  ctx.rotate(ship.angle);
  const flame = 16 + Math.sin(now / 90) * 4;
  ctx.fillStyle = '#ffb703';
  ctx.beginPath();
  ctx.moveTo(-18, 0);
  ctx.lineTo(-18 - flame, 5);
  ctx.lineTo(-18 - flame, -5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8f6ff';
  ctx.strokeStyle = '#7df9ff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(24, 0);
  ctx.lineTo(-14, -10);
  ctx.lineTo(-8, 0);
  ctx.lineTo(-14, 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#10233f';
  ctx.beginPath();
  ctx.arc(8, 0, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.font = '700 13px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(2, 8, 20, 0.9)';
  ctx.fillStyle = '#ffffff';
  ctx.strokeText('SV PELAGIC', ship.x, ship.y - 24);
  ctx.fillText('SV PELAGIC', ship.x, ship.y - 24);
  ctx.restore();
}

function drawScanPulse(ctx, state, width, height, now) {
  if (!state.scanPulse) return;
  const system = getSystemById(state.scanPulse.systemId);
  const pos = getSystemScreenPosition(system, width, height);
  const progress = state.scanPulse.progress;
  ctx.save();
  for (let ring = 0; ring < 4; ring += 1) {
    const radius = 16 + progress * 72 + ring * 15;
    ctx.globalAlpha = Math.max(0, 0.75 - ring * 0.15 - progress * 0.25);
    ctx.strokeStyle = '#7df9ff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, radius, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function findSystemAtPoint(state, x, y, width, height) {
  let best = null;
  let bestDistance = 34;
  GALAXY_SYSTEMS.forEach((system) => {
    const pos = getSystemScreenPosition(system, width, height);
    const distance = Math.hypot(pos.x - x, pos.y - y);
    if (distance < bestDistance) {
      best = system;
      bestDistance = distance;
    }
  });
  return best;
}
