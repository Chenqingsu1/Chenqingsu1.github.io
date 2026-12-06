(() => {
  const cards = document.querySelectorAll('[data-publication-scene]');
  if (!cards.length) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const width = 450;
  const height = 260;

  function polygon(context, color, points) {
    context.fillStyle = color;
    context.beginPath();
    context.moveTo(...points[0]);
    for (const point of points.slice(1)) context.lineTo(...point);
    context.closePath();
    context.fill();
  }

  function project(x, y, z, rise) {
    return [225 + (x - y) * 6.45, 166 + (x + y) * 2.75 - z * 6 * rise];
  }

  function block(context, x, y, z, w, d, depth, rise, colors) {
    const a = project(x, y, z, rise);
    const b = project(x + w, y, z, rise);
    const c = project(x + w, y + d, z, rise);
    const e = project(x, y + d, z, rise);
    polygon(context, colors[1], [e, c, project(x + w, y + d, z - depth, rise), project(x, y + d, z - depth, rise)]);
    polygon(context, colors[2], [b, c, project(x + w, y + d, z - depth, rise), project(x + w, y, z - depth, rise)]);
    polygon(context, colors[0], [a, b, c, e]);
  }

  function buildCastle() {
    const layers = Array.from({ length: 13 }, () => new Map());

    function addTile(x, y, z) {
      layers[z - 1].set(x + ',' + y, { x, y, z });
    }

    function tower(x, y, size, stories) {
      const middle = Math.floor(size / 2);
      for (let z = 1; z <= stories; z += 1) {
        for (let dx = 0; dx < size; dx += 1) {
          for (let dy = 0; dy < size; dy += 1) {
            const window = (z === stories - 2 || z === stories - 3)
              && ((dx === middle && dy === size - 1) || (dy === middle && dx === size - 1));
            if (!window) addTile(x + dx, y + dy, z);
          }
        }
      }

      for (let step = 0; step < size; step += 2) {
        addTile(x + step, y, stories + 1);
        addTile(x + step, y + size - 1, stories + 1);
        addTile(x, y + step, stories + 1);
        addTile(x + size - 1, y + step, stories + 1);
      }
    }

    tower(6, -6, 5, 12);
    tower(2, 2, 4, 9);
    tower(10, 2, 4, 10);

    for (let z = 1; z <= 6; z += 1) {
      for (let x = 6; x < 10; x += 1) {
        const arch = (x === 7 || x === 8) && (z <= 3 || (z === 4 && x === 8));
        if (!arch) addTile(x, 5, z);
      }
      for (let y = -1; y < 2; y += 1) addTile(12, y, z);
    }
    for (const x of [6, 9]) addTile(x, 5, 7);
    for (const y of [-1, 1]) addTile(12, y, 7);

    return layers.map((layer) => [...layer.values()].sort((a, b) => a.x + a.y - b.x - b.y));
  }

  const castle = buildCastle();
  const stones = [
    ['#798c9b', '#3f4b5d', '#505e72'],
    ['#6c8091', '#364358', '#49566a'],
    ['#909eab', '#526176', '#637186']
  ];

  const cliffRim = [[-13, -5], [-7, -9], [3, -10], [13, -7], [15, -2], [13, 5], [8, 9], [0, 8], [-8, 9], [-13, 3]];

  function drawCliff(context, rise) {
    const edge = (point, depth, taper) => project(point[0] * taper, point[1] * taper, -depth, rise);
    for (let index = 0; index < cliffRim.length; index += 1) {
      const point = cliffRim[index];
      const next = cliffRim[(index + 1) % cliffRim.length];
      const top = edge(point, 0, 1);
      const nextTop = edge(next, 0, 1);
      if (top[0] <= nextTop[0]) continue;

      const notch = 4.9 + (index % 3) * 0.72;
      const bottom = edge(point, notch, 0.71);
      const nextBottom = edge(next, 4.9 + ((index + 1) % 3) * 0.72, 0.71);
      const ledge = edge(point, 1.45, 0.93);
      const nextLedge = edge(next, 1.45, 0.93);
      polygon(context, index % 2 ? '#233140' : '#182836', [top, nextTop, nextLedge, ledge]);
      polygon(context, index % 2 ? '#2e3a48' : '#222e3c', [ledge, nextLedge, nextBottom, bottom]);
      polygon(context, '#344351', [ledge, nextLedge, nextBottom, [(ledge[0] + bottom[0]) / 2, (ledge[1] + bottom[1]) / 2]]);
    }

    polygon(context, '#566372', cliffRim.map((point) => edge(point, 0, 1)));
    polygon(context, '#5f6c76', [[-12, -4], [-7, -8], [4, -9], [12, -7], [9, -4], [13, 0], [4, 1], [0, 5], [-10, 5]].map(([x, y]) => project(x, y, 0.04, rise)));
    polygon(context, '#495967', [[-8, 2], [-4, 1], [0, 2], [2, 4], [-3, 5], [-6, 7], [-10, 6]].map(([x, y]) => project(x, y, 0.08, rise)));
  }

  function drawCastle(context, rise) {
    drawCliff(context, rise);
    block(context, 1, -7, 0.2, 12, 14, 0.2, rise, ['#65747d', '#465967', '#3d5665']);
    block(context, -9, 1, 0.23, 10, 2, 0.23, rise, ['#768087', '#56626c', '#4a5b66']);

    for (const layer of castle) {
      for (const { x, y, z } of layer) {
        block(context, x, y, z, 1.01, 1.01, 1, rise, stones[Math.abs(x * 13 + y * 7 + z * 19) % stones.length]);
      }
    }

    context.strokeStyle = '#d6ab80';
    context.lineWidth = 1.1;
    context.beginPath();
    for (const [x, y, z] of [[8.52, -0.96, 9.25], [12.52, 6.02, 7.33], [4.5, 6.02, 6.4]]) {
      context.moveTo(...project(x, y, z, rise));
      context.lineTo(...project(x, y, z + 0.46, rise));
    }
    context.stroke();
  }

  function drawPennant(context, time, rise) {
    const [x, y] = project(8, -3, 12, rise);
    const top = y - 22 * rise;
    context.strokeStyle = '#8c9eae';
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(x, y);
    context.lineTo(x, top);
    context.stroke();
    const wave = Math.sin(time * 7) * 2.5 * rise;
    polygon(context, '#a95445', [[x, top], [x + 11, top + wave + 1], [x + 20, top + 4 - wave], [x + 13, top + 7 + wave], [x, top + 8 * rise]]);
  }

  function drawDragon(context, x, y, time, rise, size) {
    const flap = Math.sin(time * Math.PI * 2 * 1.12);
    const farTip = [22, -66 + flap * 16];
    const nearTip = [-75, -61 - flap * 18];
    context.save();
    context.translate(x, y);
    context.scale(size, size * (0.15 + 0.85 * rise));

    const farWing = context.createLinearGradient(0, -7, ...farTip);
    farWing.addColorStop(0, '#151825');
    farWing.addColorStop(1, '#687a90');
    const nearWing = context.createLinearGradient(-18, 0, ...nearTip);
    nearWing.addColorStop(0, '#0f1622');
    nearWing.addColorStop(0.66, '#323d4d');
    nearWing.addColorStop(1, '#a2a0a9');

    polygon(context, farWing, [[2, 5], [-1, -23], farTip, [36, -24 + flap * 8], [21, -36 + flap * 7], [13, -8]]);
    polygon(context, nearWing, [[3, 4], [-22, -16], nearTip, [-66, -18 - flap * 4], [-51, -33 - flap * 6], [-39, -5], [-30, -17], [-10, 8]]);
    polygon(context, '#526477', [[-13, -5], nearTip, [-45, -28 - flap * 4], [-37, -12]]);
    polygon(context, '#4c566b', [[-7, 3], [-51, -33 - flap * 6], [-39, -5], [-29, -13]]);

    context.strokeStyle = '#161b27';
    context.lineWidth = 8;
    context.lineCap = 'round';
    context.beginPath();
    context.moveTo(-18, 6);
    context.bezierCurveTo(-44, 22, -62, 26, -82, 11 + 5 * flap);
    context.stroke();
    polygon(context, '#151825', [[-78, 13 + 5 * flap], [-94, 4 + 5 * flap], [-87, 16 + 5 * flap], [-81, 19 + 5 * flap]]);

    const body = [[-28, 6], [-19, -2], [0, -3], [12, -15], [15, -30], [19, -18], [27, -20], [33, -29], [33, -18], [47, -13], [46, -6], [35, -6], [29, 1], [19, 16], [-9, 18], [-23, 13]];
    ['#0e121c', '#252b38', '#151923'].forEach((color, index) => {
      const lower = (2 - index) * 1.5 * rise;
      polygon(context, color, body.map(([px, py]) => [px, py + lower]));
    });
    polygon(context, '#455263', [[-12, 1], [1, -1], [15, -15], [26, -15], [34, -12], [19, -7], [9, 8], [-7, 11]]);
    polygon(context, '#1c2430', [[-18, 13], [-7, 13], [-2, 24], [-11, 28], [-14, 23], [-11, 21]]);
    polygon(context, '#1c2430', [[11, 11], [19, 10], [23, 17], [21, 24], [15, 24], [16, 19]]);

    context.shadowColor = '#ff9548';
    context.shadowBlur = 5;
    context.fillStyle = '#ffe0ad';
    context.fillRect(31, -14, 4, 1.7);
    context.restore();
  }

  function drawFire(context, age, mouthX, mouthY) {
    if (age < 0 || age > 2.9) return;

    const impactX = 281;
    const impactY = 132;
    const glow = Math.max(0, 1 - Math.abs(age - 1.32) / 1.2);
    context.save();
    context.globalCompositeOperation = 'screen';
    const light = context.createRadialGradient(impactX, impactY, 1, impactX, impactY, 64);
    light.addColorStop(0, 'rgba(255, 133, 58, ' + glow * 0.78 + ')');
    light.addColorStop(0.28, 'rgba(237, 78, 28, ' + glow * 0.43 + ')');
    light.addColorStop(1, 'rgba(237, 78, 28, 0)');
    context.fillStyle = light;
    context.fillRect(impactX - 64, impactY - 64, 128, 128);

    const breath = Math.max(0, Math.min(age / 0.19, (1.47 - age) / 0.36, 1));
    if (breath) {
      const tip = Math.min(1, age / 0.46);
      const tipX = mouthX + (impactX - mouthX) * tip;
      const tipY = mouthY + (impactY - mouthY) * tip;
      const flicker = Math.sin(age * 36) * 2.6;
      const plume = context.createLinearGradient(mouthX, mouthY, tipX, tipY);
      plume.addColorStop(0, '#ffe5ac');
      plume.addColorStop(0.38, '#ff9840');
      plume.addColorStop(1, 'rgba(236, 55, 23, 0.44)');

      context.beginPath();
      context.moveTo(mouthX, mouthY);
      context.quadraticCurveTo((tipX + mouthX) / 2, (mouthY + tipY) / 2 - 12 + flicker, tipX, tipY);
      context.strokeStyle = plume;
      context.lineCap = 'round';
      context.lineWidth = 9 * breath;
      context.shadowColor = '#f34c13';
      context.shadowBlur = 14;
      context.stroke();
      context.lineWidth = 2.7 * breath;
      context.shadowBlur = 4;
      context.stroke();
    }

    const flames = ['#ffda81', '#ffad51', '#f57b34', '#df5425'];
    for (let i = 0; i < 80; i += 1) {
      const particleAge = age - i * 0.018;
      if (particleAge < 0 || particleAge > 1.38) continue;

      const scatter = Math.sin(i * 12.417);
      const speed = 0.47 + (i % 11) * 0.016;
      if (particleAge < speed) {
        const progress = particleAge / speed;
        const x = mouthX + (impactX - mouthX) * progress + scatter * progress * 20;
        const y = mouthY + (impactY - mouthY) * progress - 10 * Math.sin(progress * Math.PI) + scatter * progress * 18;
        const size = 1.5 + (i % 5) * progress * 0.8;
        context.fillStyle = flames[i % flames.length];
        context.fillRect(x, y, size * 1.6, size);
      } else {
        const lift = (particleAge - speed) * 57;
        const fade = Math.max(0, 1 - (particleAge - speed) / 0.77);
        context.fillStyle = 'rgba(255, 133, 64, ' + fade * 0.72 + ')';
        context.fillRect(impactX + scatter * (12 + lift * 0.72), impactY - lift, 1.4 + i % 3, 1.2);
      }
    }
    context.restore();

    const smoke = Math.max(0, Math.min((age - 0.61) * 1.2, (2.9 - age) / 1.35, 0.59));
    for (let cloud = 0; cloud < 5; cloud += 1) {
      const drift = 17 * (age - 0.55);
      const x = impactX + drift * 0.72 + cloud * 3.3;
      const y = impactY - drift - cloud * 3.6;
      const radius = 12 + cloud * 3.2 + age * 5;
      const fog = context.createRadialGradient(x, y, 2, x, y, radius);
      fog.addColorStop(0, 'rgba(52, 45, 55, ' + smoke * 0.42 + ')');
      fog.addColorStop(1, 'rgba(52, 45, 55, 0)');
      context.fillStyle = fog;
      context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    }
  }

  function paintOvow(context, time, rise, backdrop) {
    const cycle = time % 6.2;
    const path = (1 - Math.cos(cycle * Math.PI * 2 / 6.2)) / 2;
    const age = cycle - 1.66;
    const shake = Math.max(0, 1 - Math.abs(age - 0.47) * 8) * Math.sin(time * 61) * 1.2;
    const zoom = 1 + 0.068 * path * rise;

    context.save();
    context.translate(225 + shake, 130);
    context.scale(zoom, zoom);
    context.translate(-225, -130);
    if (backdrop) context.drawImage(backdrop, 0, 0);
    else drawCastle(context, rise);
    drawPennant(context, time, rise);

    const mistX = 253 + 13 * Math.sin(cycle * 0.91);
    context.save();
    context.translate(mistX, 222);
    context.scale(2.7, 0.39);
    const mist = context.createRadialGradient(0, 0, 2, 0, 0, 64);
    mist.addColorStop(0, 'rgba(144, 172, 196, ' + 0.22 * rise + ')');
    mist.addColorStop(1, 'rgba(144, 172, 196, 0)');
    context.fillStyle = mist;
    context.fillRect(-64, -64, 128, 128);
    context.restore();


    const x = 117 + 41 * path * rise;
    const y = 170 - (48 + 14 * path) * rise + Math.sin(time * 3.7) * 4 * rise;
    const size = 1.13 + 0.05 * path;
    const lit = Math.max(0, 1 - Math.abs(age - 0.78) / 0.9);
    const rim = context.createRadialGradient(x + 8, y - 12, 3, x + 8, y - 12, 86);
    rim.addColorStop(0, 'rgba(132, 170, 204, ' + (0.21 + lit * 0.09) * rise + ')');
    rim.addColorStop(1, 'rgba(132, 170, 204, 0)');
    context.fillStyle = rim;
    context.fillRect(x - 78, y - 98, 172, 172);
    drawFire(context, age, x + 46 * size, y - 8 * size);
    drawDragon(context, x, y, time, rise, size);
    context.restore();
  }


  function ease(start, end, time) {
    const t = Math.max(0, Math.min(1, (time - start) / (end - start)));
    return t * t * (3 - 2 * t);
  }

  function line(context, points, color, size = 1) {
    context.strokeStyle = color;
    context.lineWidth = size;
    context.beginPath();
    context.moveTo(...points[0]);
    for (const point of points.slice(1)) context.lineTo(...point);
    context.stroke();
  }

  function halo(context, x, y, radius, color) {
    const light = context.createRadialGradient(x, y, 0, x, y, radius);
    light.addColorStop(0, color);
    light.addColorStop(1, 'transparent');
    context.fillStyle = light;
    context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }

  function ellipse(context, x, y, rx, ry, angle, color, outline) {
    context.beginPath();
    context.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
    context.fillStyle = color;
    context.fill();
    if (!outline) return;
    context.strokeStyle = outline;
    context.lineWidth = 1;
    context.stroke();
  }

  function sceneStatus(context, text, fill, ink) {
    context.font = '700 12px ui-monospace, Consolas, monospace';
    const labelWidth = Math.ceil(context.measureText(text).width) + 24;
    context.fillStyle = fill;
    context.beginPath();
    context.roundRect((450 - labelWidth) / 2, 229, labelWidth, 22, 4);
    context.fill();
    context.fillStyle = ink;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(text, 225, 240);
  }

  const slate = ['#58717a', '#263842', '#38535d'];
  const brass = ['#e0bf7d', '#805844', '#ad7954'];

  function drawArena(context, rise) {
    block(context, -13, -10, -0.7, 26, 20, 1.75, rise, ['#2b3c49', '#101c27', '#172734']);
    block(context, -13.2, -10.2, 0, 26.4, 20.4, 0.67, rise, ['#354952', '#223440', '#2b454b']);
    block(context, -12.4, -9.4, 0.22, 24.8, 18.8, 0.22, rise, ['#41616a', '#243944', '#294650']);

    for (let col = -12; col < 12; col += 3) {
      for (let row = -9; row < 9; row += 3) {
        const shade = (col + row + 21) % 4 === 0 ? '#496c74' : '#3b5962';
        block(context, col + 0.05, row + 0.05, 0.29, 2.87, 2.87, 0.07, rise, [shade, '#2d4851', '#2d4851']);
      }
    }

    const rune = Array.from({ length: 25 }, (_, index) => {
      const angle = index * Math.PI / 12;
      return project(Math.cos(angle) * 5.4, Math.sin(angle) * 5.4, 0.35, rise);
    });
    line(context, rune, '#779372', 1.2);

    for (const [x, y, tower] of [[-10, -8, 4.5], [-1, -8, 6], [5, -8, 6], [10, -7, 4], [11, 6, 2.5]]) {
      block(context, x - 0.4, y - 0.3, 0.75, 2.9, 2.45, 0.5, rise, slate);
      block(context, x, y, tower, 2.0, 1.8, tower - 0.75, rise, slate);
      block(context, x - 0.15, y - 0.15, tower + 0.38, 2.3, 2.1, 0.38, rise, slate);
      block(context, x + 0.62, y + 0.52, tower + 0.64, 0.76, 0.76, 0.25, rise, brass);
      const [px, py] = project(x + 1, y + 0.9, tower + 0.64, rise);
      halo(context, px, py, 17, 'rgba(255, 189, 111, 0.38)');
    }

    block(context, -1.27, -8.03, 6.58, 8.49, 1.9, 0.7, rise, slate);
    block(context, 0.45, -7.79, 6.91, 5.05, 1.4, 0.33, rise, brass);

    for (const [x, y] of [[-11, 3], [-8, 8], [-7, -5], [8, 5], [9, -5], [11, 2]]) {
      block(context, x, y, 0.78, 1.5, 0.88, 0.5, rise, ['#60737a', '#263d49', '#4b5964']);
      block(context, x + 0.21, y + 0.08, 1.05, 0.66, 0.55, 0.33, rise, slate);
    }
  }

  function drawSentinel(context, x, y, lift, rise, charge) {
    const [sx, sy] = project(x, y, 0.35, rise);
    ellipse(context, sx + 2, sy + 2, 26, 8, -0.07, 'rgba(8, 17, 25, 0.47)');
    context.save();
    context.translate(sx, sy - lift * rise);
    context.scale(0.96, 0.1 + 0.9 * rise);

    const armor = context.createLinearGradient(-25, -55, 27, -13);
    armor.addColorStop(0, '#a5b8ae');
    armor.addColorStop(0.5, '#506772');
    armor.addColorStop(1, '#223543');
    polygon(context, '#1e303a', [[-15, -27], [-3, -25], [-4, -2], [-11, 1], [-25, -1], [-22, -9]]);
    polygon(context, '#2c4550', [[1, -25], [15, -28], [16, -12], [24, -5], [21, 0], [7, -2]]);
    polygon(context, armor, [[-17, -48], [-9, -55], [11, -53], [20, -43], [13, -20], [8, -15], [-9, -17], [-15, -27]]);
    polygon(context, '#c3a379', [[-12, -41], [9, -47], [13, -43], [-8, -32], [-14, -34]]);
    polygon(context, '#779799', [[-30, -44], [-24, -56], [-14, -55], [-9, -45], [-18, -33], [-31, -35]]);
    polygon(context, '#254551', [[-29, -43], [-18, -35], [-20, -28], [-28, -15], [-38, -16], [-36, -27]]);
    polygon(context, '#92a99f', [[13, -53], [22, -56], [32, -48], [31, -32], [21, -30], [16, -39]]);
    polygon(context, '#395563', [[22, -39], [31, -43], [39 + charge * 5, -28 - charge * 12], [34 + charge * 5, -19 - charge * 12], [22, -25]]);
    polygon(context, armor, [[-11, -61], [-8, -72], [5, -75], [15, -66], [13, -55], [6, -51], [-8, -54]]);
    polygon(context, '#d3c294', [[-10, -63], [-20, -67], [-17, -58], [-9, -56]]);
    polygon(context, '#d3c294', [[7, -71], [18, -76], [16, -64], [12, -61]]);
    halo(context, -3, -63, 20, 'rgba(249, 167, 93, 0.56)');
    line(context, [[-10, -62], [-4, -59], [5, -62]], '#ffdfab', 2);
    polygon(context, '#ecb86d', [[-4, -41], [2, -44], [7, -38], [1, -31]]);
    context.restore();
  }

  function drawExplorer(context, x, y, time, rise) {
    const [sx, sy] = project(x, y, 0.4, rise);
    ellipse(context, sx, sy + 2, 10, 4, 0, 'rgba(12, 25, 31, 0.44)');
    context.save();
    context.translate(sx, sy - Math.max(0, Math.sin(time * 7)) * 2.5 * rise);
    context.scale(1, 0.1 + 0.9 * rise);
    polygon(context, '#e2ac65', [[0, -27], [8, -21], [9, -8], [4, -1], [-11, -3], [-7, -18]]);
    polygon(context, '#8a4737', [[-4, -21], [6, -21], [5, -11], [-1, -7], [-10, -5]]);
    polygon(context, '#e5d1a6', [[-5, -30], [-3, -35], [3, -36], [7, -30], [4, -24], [-3, -24]]);
    line(context, [[3, -15], [12, -15], [16, -19]], '#eee0b6', 2);
    halo(context, 16, -19, 13, 'rgba(140, 226, 224, 0.64)');
    context.restore();
  }

  function paintWorldMind(context, time, rise) {
    const beat = time % 8.6;
    const approach = ease(0.8, 3, beat) - ease(6.6, 8.5, beat);
    const dash = ease(2.7, 3.24, beat) - ease(6.8, 8.5, beat);
    const dodge = ease(5.25, 6.05, beat) - ease(7, 8.5, beat);
    const charge = ease(4.65, 5.27, beat) - ease(5.5, 6.1, beat);
    const pulse = ease(5.22, 6.16, beat);
    const boss = [7 - 10 * dash, 0.4 + 2.6 * dash];
    const player = [-10 + 5.5 * approach - 3.4 * dodge, 3 + 2.1 * approach + 1.6 * dodge];

    context.save();
    context.translate(225, 135);
    context.scale(1.19, 1.19);
    context.translate(-225, -148);
    context.lineJoin = 'round';
    context.lineCap = 'round';
    halo(context, 228, 154, 150, 'rgba(91, 161, 171, 0.26)');
    drawArena(context, rise);

    const [lanternX, lanternY] = project(2.2, -7, 5.1, rise);
    halo(context, lanternX, lanternY, 46, 'rgba(255, 188, 110, ' + 0.25 * rise + ')');
    for (let fleck = 0; fleck < 16; fleck += 1) {
      const drift = (time * (0.17 + fleck % 3 * 0.055) + fleck * 0.213) % 1;
      const x = lanternX + Math.sin(fleck * 4.3 + time * 0.47) * (20 + fleck * 3);
      const y = lanternY + 20 - 67 * drift;
      context.fillStyle = 'rgba(253, 215, 151, ' + Math.sin(Math.PI * drift) * rise * 0.45 + ')';
      context.fillRect(x, y, 1.25, 1.25);
    }

    const playerOnFloor = project(...player, 0.54, rise);
    const [bx, by] = project(...boss, 0.56, rise);
    if (beat < 2.7 || (beat >= 3.65 && beat < 5.18)) {
      const scan = (beat * 0.62) % 1;
      context.setLineDash([4, 4]);
      line(context, [playerOnFloor, [bx, by]], 'rgba(154, 240, 224, 0.82)', 1.2);
      context.setLineDash([]);
      ellipse(context, bx, by, 16 + scan * 19, 6 + scan * 7, 0, 'transparent', 'rgba(155, 239, 221, 0.56)');
      ellipse(context, ...playerOnFloor, 10, 4, 0, 'transparent', '#afe9d9');
    }

    const leap = beat > 2.7 && beat < 3.24 ? Math.sin(dash * Math.PI) : 0;
    if (leap > 0) {
      for (let streak = 0; streak < 9; streak += 1) {
        const x = bx + 19 + streak * 7;
        const y = by - 18 + streak * 2.65;
        line(context, [[x, y], [x + 15 * leap, y - 3]], 'rgba(242, 176, 104, ' + 0.65 * leap + ')', 2);
      }
    }

    if (pulse > 0 && pulse < 1) {
      const radius = 15 + pulse * 77;
      halo(context, bx, by, radius * 0.9, 'rgba(255, 142, 76, ' + (1 - pulse) * 0.46 + ')');
      for (let ripple = 0; ripple < 3; ripple += 1) {
        const ringRadius = Math.max(2, radius - ripple * 10);
        ellipse(context, bx, by, ringRadius, ringRadius * 0.38, 0, 'transparent', 'rgba(255, 190, 115, ' + (1 - pulse) * 0.9 + ')');
      }
      for (let spark = 0; spark < 16; spark += 1) {
        const angle = spark * 2.39996;
        const x = bx + Math.cos(angle) * radius;
        const y = by + Math.sin(angle) * radius * 0.39 - Math.sin(pulse * Math.PI) * (5 + spark % 4);
        context.fillStyle = 'rgba(255, 219, 154, ' + (1 - pulse) + ')';
        context.fillRect(x, y, 2.6, 1.6);
      }
    }

    drawSentinel(context, ...boss, leap * 29, rise, charge);
    drawExplorer(context, ...player, time, rise);
    context.restore();

    const message = beat < 1.7 ? 'SENSE · PLAYER AT RANGE'
      : beat < 2.7 ? 'DECIDE · CLOSE THE DISTANCE'
      : beat < 3.65 ? 'ACT · CLOSING DASH'
      : beat < 4.8 ? 'SENSE · PLAYER NEARBY'
      : beat < 5.22 ? 'DECIDE · USE A NEARBY PULSE'
      : beat < 6.22 ? 'ACT · CLOSE-RANGE PULSE'
      : 'OBSERVE · STATE UPDATED';
    sceneStatus(context, message, '#132831', '#f3e2b8');
  }

  const road = [[-15, 3.3], [-7, 3.3], [6, 6.4], [13, -8.7]];

  function roadPoint(t, offset = 0) {
    const u = 1 - t;
    const [x, y] = [0, 1].map((axis) => {
      const [a, b, c, d] = road.map((point) => point[axis]);
      return a * u ** 3 + 3 * b * u * u * t + 3 * c * u * t * t + d * t ** 3;
    });
    const tangent = [0, 1].map((axis) => {
      const [a, b, c, d] = road.map((point) => point[axis]);
      return (b - a) * u * u + 2 * (c - b) * u * t + (d - c) * t * t;
    });
    const length = Math.hypot(...tangent);
    return [x - tangent[1] * offset / length, y + tangent[0] * offset / length];
  }

  function roadSegment(start, end, offset, count = 26) {
    return Array.from({ length: count + 1 }, (_, step) => roadPoint(start + (end - start) * step / count, offset));
  }

  function drawMapBase(context, rise) {
    block(context, -15.3, -10, -0.7, 30.6, 20, 1.37, rise, ['#adbaaa', '#778d88', '#8e9f92']);
    block(context, -15.3, -10, 0, 30.6, 20, 0.69, rise, ['#dedfc8', '#a4b3a1', '#b9c0a7']);

    for (const [x, y, w, d] of [[-13, -8.6, 7.2, 5], [-2, -8.7, 10, 5.1], [8.4, 5.3, 4.2, 3.1], [-13.5, 7, 8.2, 2.2]]) {
      block(context, x, y, 0.14, w, d, 0.14, rise, ['#afc4a2', '#94aa93', '#a6ba9c']);
      for (let stripe = 1; stripe < d; stripe += 0.85) {
        line(context, [project(x + 0.25, y + stripe, 0.18, rise), project(x + w - 0.24, y + stripe, 0.18, rise)], '#c2d0ad', 0.65);
      }
    }

    for (const [x, y, h] of [[-13, -7, 2.1], [-10.3, -8, 1.5], [-6, -6.2, 2.4], [-3.4, -8.3, 3], [2.8, -8.4, 1.9], [6.4, -5.7, 1.5], [11.5, 7.2, 1.7], [9, 6.9, 1.15]]) {
      block(context, x, y, h, 1.55, 1.15, h, rise, ['#ece4c9', '#a0a490', '#c0bda4']);
      block(context, x - 0.1, y - 0.1, h + 0.21, 1.75, 1.35, 0.21, rise, ['#b37c65', '#8e5d52', '#ac735f']);
    }

    const roadShape = (halfWidth, z, fill) => {
      const points = roadSegment(0, 1, -halfWidth).concat(roadSegment(0, 1, halfWidth).reverse());
      polygon(context, fill, points.map(([x, y]) => project(x, y, z, rise)));
    };
    roadShape(2.55, 0.19, '#f5ecd1');
    roadShape(2.19, 0.23, '#627981');
    for (let dash = 0.03; dash < 0.98; dash += 0.078) {
      line(context, roadSegment(dash, dash + 0.034, 0, 3).map(([x, y]) => project(x, y, 0.26, rise)), '#f3e9c4', 1.28);
    }
  }

  function paintIros(context, time, rise) {
    const beat = time % 8.4;
    const scan = ease(0.6, 2.0, beat);
    const useMap = ease(3.45, 4.26, beat);
    const endOfLoop = 1 - ease(7.45, 8.4, beat);
    const confidence = useMap * endOfLoop;
    const progress = 0.12 + 0.72 * ease(0.5, 7.65, beat);
    const altitude = 0.31 + 4.2 * scan * endOfLoop;
    const [carX, carY] = roadPoint(progress, 0.68);
    const [cx, cy] = project(carX, carY, 0.3, rise);

    context.save();
    context.translate(0, -11);
    context.lineCap = 'round';
    context.lineJoin = 'round';
    halo(context, 234, 151, 151, 'rgba(134, 163, 148, 0.21)');
    drawMapBase(context, rise);

    const fade = scan * endOfLoop * rise;
    if (fade > 0.001) {
      const mapStrip = roadSegment(0.16, 0.96, -2.34).concat(roadSegment(0.16, 0.96, 2.34).reverse());
      polygon(context, 'rgba(113, 199, 181, ' + fade * 0.25 + ')', mapStrip.map(([x, y]) => project(x, y, altitude, rise)));

      for (const side of [-1, 1]) {
        const geometry = roadSegment(0.16, 0.96, side * 1.88);
        line(context, geometry.map(([x, y]) => project(x, y, altitude, rise)), 'rgba(57, 143, 132, ' + fade * 0.76 + ')', 1.75);
      }

      for (let t = 0.29; t < 0.98; t += 0.079) {
        for (const side of [-1, 1]) {
          const point = roadPoint(t, side * 1.87);
          const [x, y] = project(...point, altitude, rise);
          const [nx, ny] = project(...roadPoint(t + 0.014, side * 1.87), altitude, rise);
          const wide = 1 + Math.sin(t * Math.PI) ** 4 * 0.64;
          ellipse(context, x, y, 8.4 * wide, 2.4 * wide, Math.atan2(ny - y, nx - x), 'rgba(103, 191, 172, ' + fade * 0.24 + ')', 'rgba(58, 135, 129, ' + fade * 0.54 + ')');
          if (side > 0) line(context, [[x, y], project(...point, 0.27, rise)], 'rgba(63, 131, 126, ' + fade * 0.32 + ')');
        }
      }
    }

    const end = Math.min(0.99, progress + 0.41);
    for (const side of [-1, 1]) {
      const alternate = Array.from({ length: 17 }, (_, index) => {
        const t = index / 16;
        return project(...roadPoint(progress + (end - progress) * t, 0.68 + side * t * t * 5.4), 0.58, rise);
      });
      context.setLineDash([4, 4]);
      line(context, alternate, 'rgba(244, 211, 181, ' + fade * (0.91 - 0.56 * confidence) + ')', 1.6);
    }
    context.setLineDash([]);

    const path = roadSegment(progress, end, 0.68).map(([x, y]) => project(x, y, 0.59, rise));
    line(context, path, 'rgba(247, 246, 222, ' + fade * (0.38 + confidence * 0.58) + ')', 2 + confidence * 3.4);
    line(context, path, 'rgba(21, 94, 101, ' + fade * confidence + ')', 2.25);

    const [aheadX, aheadY] = project(...roadPoint(progress + 0.012, 0.68), 0.3, rise);
    halo(context, cx, cy, 24, 'rgba(255, 241, 187, 0.68)');
    context.save();
    context.translate(cx, cy);
    context.rotate(Math.atan2(aheadY - cy, aheadX - cx));
    ellipse(context, 0, 2, 14, 5, 0, 'rgba(35, 57, 55, 0.31)');
    polygon(context, '#a75c45', [[-13, -4], [-11, -7], [9, -7], [13, -3], [13, 5], [-13, 5]]);
    polygon(context, '#f3bb78', [[-13, -4 - rise], [-10, -8 - rise], [9, -8 - rise], [13, -4], [11, 2], [-11, 2]]);
    polygon(context, '#436976', [[-7, -6 - 3 * rise], [5, -6 - 3 * rise], [7, -3], [5, 0], [-6, 0], [-8, -3]]);
    line(context, [[11, -3], [13, -2]], '#fff4c9', 1.2);
    context.restore();
    context.restore();

    const message = beat < 2.0 ? 'ONLINE MAP'
      : beat < 3.55 ? 'COVARIANCE ALONG THE CURVE'
      : beat < 4.8 ? 'EGO MOTION GATES MAP INPUT'
      : 'PREDICTED TRAJECTORY';
    sceneStatus(context, message, '#e2eadb', '#23525b');
  }

  const background = document.createElement('canvas');
  background.width = width;
  background.height = height;
  drawCastle(background.getContext('2d'), 1);

  const scenes = { ovow: paintOvow, worldmind: paintWorldMind, iros: paintIros };
  const stillFrames = { ovow: 2.25, worldmind: 5.71, iros: 5.14 };
  let active;

  function riseAt(elapsed) {
    const progress = Math.max(0, (elapsed - 0.13) / 0.7);
    if (progress >= 1) return 1;
    const remaining = progress - 1;
    return 1 + 2.25 * remaining ** 3 + 1.25 * remaining ** 2;
  }

  for (const card of cards) {
    const button = card.querySelector('.publication-letter__preview');
    const stage = card.querySelector('.publication-stage');
    const canvas = card.querySelector('canvas');
    const context = canvas?.getContext('2d');
    const paint = scenes[card.dataset.publicationScene];
    if (!context || !paint) continue;

    const stillFrame = stillFrames[card.dataset.publicationScene];
    let frame = 0;
    let started = 0;
    let openedByButton = false;

    function render(time, rise) {
      context.setTransform(2, 0, 0, 2, 0, 0);
      context.clearRect(0, 0, width, height);
      paint(context, time, rise, rise === 1 ? background : null);
    }

    function tick(now) {
      if (!started) started = now;
      const seconds = (now - started) / 1000;
      render(seconds, riseAt(seconds));
      frame = requestAnimationFrame(tick);
    }

    function setAnimation() {
      cancelAnimationFrame(frame);
      if (reducedMotion.matches) render(stillFrame, 1);
      else {
        started = 0;
        render(0, 0);
        frame = requestAnimationFrame(tick);
      }
    }

    function close() {
      cancelAnimationFrame(frame);
      card.classList.remove('is-open');
      button.setAttribute('aria-expanded', 'false');
      stage.setAttribute('aria-hidden', 'true');
      openedByButton = false;
      if (active === controls) active = null;
    }

    function open(fromButton) {
      if (active === controls) return;
      active?.close();
      active = controls;

      openedByButton = fromButton;
      setAnimation();
      card.classList.add('is-open');
      button.setAttribute('aria-expanded', 'true');
      stage.setAttribute('aria-hidden', 'false');
    }

    const controls = { card, close, setAnimation };
    button.hidden = false;

    card.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'mouse') open(false);
    });
    card.addEventListener('pointerleave', (event) => {
      if (event.pointerType === 'mouse' && !openedByButton) close();
    });
    button.addEventListener('click', () => {
      if (active === controls) close();
      else open(true);
    });
  }

  document.addEventListener('pointerdown', (event) => {
    if (active && !active.card.contains(event.target)) active.close();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') active?.close();
  });
  reducedMotion.addEventListener('change', () => active?.setAnimation());
})();
