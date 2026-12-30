// The eight parts, built from their sizes with Manifold. All sizes in mm.
// build(M, id, v) returns {solid, notes}: the part as it lies on the plate, back prongs included.
export const PARTS = {
  'peg-hook': {name: 'Long peg hook', use: 'Hangs cables, straps and light gear out from your peg board.', walls: 5, infill: 50, material: 'PETG',
    fields: [['reach', 'Arm length', 100, 30, 200], ['tip', 'End stop height', 12, 5, 30], ['tilt', 'Arm tilts up', 0, 0, 30, 0, '°']], needs: 'Nothing else', note: 'Start with 1 kg or less.', tail: 'arm', key: ['reach']},
  'l-bracket': {name: 'L-bracket', use: 'Holds up a small shelf, or joins two surfaces at a right angle.', walls: 4, infill: 40, material: 'PETG',
    fields: [['foot', 'Shelf leg', 40, 20, 150], ['wall', 'Back leg', 40, 22, 200], ['width', 'Width', 25, 12, 100], ['angle', 'Angle between the legs', 90, 60, 135, 0, '°'], ['screw_d', 'Screw hole', 4.5, 2, 8]], needs: 'Two screws if you turn the prongs off', note: 'Prints on its side so the layers run around the bend.', key: ['foot', 'wall']},
  'cable-clip': {name: 'Cable clip', use: 'Holds a cable against the board. The cable threads through.', walls: 3, infill: 40, material: 'PETG',
    fields: [['cable_d', 'Cable diameter', 6, 2, 40], ['screw_d', 'Screw hole', 4.2, 2, 6]], needs: 'One screw if you turn the prongs off', note: 'Measure the cable with its outer jacket on.', tail: 'cable', key: ['cable_d']},
  'cold-shoe': {name: 'Cold-shoe mount', use: 'Cradles a phone, small monitor or recorder. Turn the prongs off to get a camera shoe foot instead.', walls: 4, infill: 40, material: 'PETG',
    fields: [['device_w', 'Device width', 75, 30, 200], ['device_t', 'Device thickness', 10, 4, 40], ['height', 'Holder height', 60, 30, 150]], needs: 'Nothing else', note: 'Measure with the case on. The shoe foot size is a first guess. Keep it upright, never upside down.', tail: 'device', key: ['device_w', 'device_t']},
  'mount-plate': {name: '1/4"-20 mount plate', use: 'A flat plate that takes the standard camera and tripod screw.', walls: 4, infill: 50, material: 'PETG',
    fields: [['length', 'Plate length', 60, 40, 200], ['width', 'Plate width', 40, 36, 150], ['screw_d', 'Corner screw hole', 4.5, 2, 7]], needs: 'One 1/4"-20 steel hex nut', note: 'The steel nut sits in the pocket and takes the pull, not printed threads.', key: ['length', 'width']},
  'rod-clamp': {name: 'Rod clamp', use: 'Grips a round rod, such as a 15 mm rig rod.', walls: 5, infill: 50, material: 'PETG',
    fields: [['rod_d', 'Rod diameter', 15, 6, 60], ['screw_d', 'Base screw hole', 4.5, 2, 7]], needs: 'One M5 bolt with a nut and washers', note: 'It holds by friction. Check that it doesn’t slip before you load it.', tail: 'rod', key: ['rod_d']},
  'tray': {name: 'Box or tray', use: 'Sorts small parts, batteries, cards and adapters.', walls: 3, infill: 15, material: 'PLA',
    fields: [['inner_l', 'Inside length', 120, 25, 240], ['inner_w', 'Inside width', 80, 20, 240], ['inner_h', 'Inside height', 30, 10, 200], ['cols', 'Compartments along', 3, 1, 12, 1], ['rows', 'Compartments deep', 2, 1, 12, 1]], needs: 'Nothing else', note: 'One compartment each way makes a plain box. Keep loads light.', key: ['inner_l', 'inner_w', 'inner_h']},
  'hook': {name: 'Hook', use: 'Hangs headphones, cables or light gear.', walls: 5, infill: 50, material: 'PETG',
    fields: [['opening', 'Gap inside the hook', 30, 10, 100], ['tip', 'Tip height', 15, 5, 60], ['lean', 'Tip leans out', 0, 0, 45, 0, '°'], ['screw_d', 'Screw hole', 4.5, 2, 7]], needs: 'Two screws if you turn the prongs off', note: 'Measure the widest part of what will hang on it.', tail: 'gap', key: ['opening']},
};
// Rounded corners: default and the most each part can take
export const ROUND = {'peg-hook': [1.5, 2.5], 'l-bracket': [1, 2], 'cable-clip': [1, 1.4], 'cold-shoe': [1, 1.1], 'mount-plate': [4, 8], 'rod-clamp': [1, 2], tray: [3, 4], hook: [1, 2.5]};

// Size of the flat back: [across, up]. The prong grid is worked out from it.
export function back(id, v) {
  const g = v.cable_d + 0.2, od = v.rod_d + 10.2, S = v.pitch;
  return {'peg-hook': () => [S + 3.4, 2 * S + 13], 'l-bracket': () => [v.width, v.wall], 'cable-clip': () => [Math.max(12, S + 4), g + 15.3], 'cold-shoe': () => [v.device_w + 6.4, v.height + 3],
    'mount-plate': () => [v.length, v.width], 'rod-clamp': () => [Math.max(20, S + 4), od + 4 * v.screw_d + 10], tray: () => [v.inner_l + 4.8, v.inner_h + 1.6], hook: () => [Math.max(20, S + 4), v.tip + 43]}[id]();
}
export function grid(id, v) {
  const [W, H] = back(id, v), C = Math.max(1, Math.floor((W - 3.3) / v.pitch) + 1), R = Math.max(1, Math.floor((H - 5.1) / v.pitch) + 1);
  // the plate's nut pocket sits in the middle of its back, so prongs near it are left out
  const blocked = (c, r) => id === 'mount-plate' && Math.hypot(((C - 1) / 2 - c) * v.pitch, H / 2 - 3 - r * v.pitch) < 6.6 + v.peg_d / 2 + 1.3;
  return {W, H, C, R, blocked, x0: (W - (C - 1) * v.pitch) / 2};
}

export function build(M, id, v) {
  const {Manifold: S3, CrossSection: S2} = M, bin = [], $ = o => (bin.push(o), o), N = 64;
  const rect = (w, h, x = 0, y = 0) => $($(S2.square([w, h], true)).translate(x, y));
  const circ = (d, x = 0, y = 0) => $($(S2.circle(d / 2, N)).translate(x, y));
  const poly = p => $(new S2([p]));
  const round = (s, r) => r < 0.05 ? s : $($(s.offset(-r, "Miter", 4)).offset(r, 'Round', 2, N)); // outer corners
  const soft = (s, r) => r < 0.05 ? s : round($($(s.offset(r, 'Miter', 4)).offset(-r, 'Round', 2, N)), r); // and inner ones
  const add = (...s) => s.reduce((a, b) => $(a.add(b))), cut = (a, ...s) => s.reduce((x, y) => $(x.subtract(y)), a);
  const ext = (s, h, z = 0) => $($(s.extrude(h)).translate(0, 0, z));
  const rod = (d, h) => $(S3.cylinder(h, d / 2, d / 2, 32, false));
  const at = (s, x, y, z) => $(s.translate(x, y, z)), turn = (s, x, y, z) => $(s.rotate(x, y, z));
  const r = v.corner_r, on = v.prongs;

  // Prongs in a frame of their own: the back is at z = 0, prongs go to -z, up is +y, column 0 at x = 0
  const drop = v.grip + v.peg_d / 2, bend = 3;
  const pin = $(rod(v.peg_d, v.pin_len + 1).add(at($(S3.cylinder(1, v.peg_d / 2 - 1, v.peg_d / 2, 32, false)), 0, 0, -1)));
  // straight run back, a bend built from short overlapping slices, then the lip with a bevelled tip
  const hook = (() => {
    const p = v.peg_d / 2, B = Math.min(bend, drop, p + v.lip_len - 1.2), up = p + v.lip_len, ball = [], K = 10;
    const disc = (y, z, a) => at(turn($(S3.cylinder(0.02, p, p, 32, true)), a, 0, 0), 0, y, z);
    const pts = [[0, 2, 0]];
    for (let k = 0; k <= K; k++) { const t = k / K * Math.PI / 2; pts.push([B - B * Math.cos(t), -(drop - B) - B * Math.sin(t), t * 180 / Math.PI]); }
    pts.push([up - 1, -drop, 90]);
    for (let k = 1; k < pts.length; k++) ball.push($(S3.hull([disc(...pts[k - 1]), disc(...pts[k])])));
    ball.push($(S3.hull([disc(up - 1, -drop, 90), at(turn($(S3.cylinder(0.02, p - 1, p - 1, 32, true)), 90, 0, 0), 0, up - 0.01, -drop)])));
    return $(S3.union(ball));
  })();
  const {W, H, C, R, blocked, x0} = grid(id, v), holes = [];
  if (on) for (let row = 0; row < R; row++) for (let c = 0; c < C; c++) if (!v.off?.has(c + ',' + row) && !blocked(c, row)) {
    // columns are numbered as seen from behind the part; here x runs the same way
    const x = x0 + c * v.pitch - W / 2, y = H - 3 - row * v.pitch;
    holes.push(row ? at(pin, x, y, -v.pin_len) : at(hook, x, y, 0));
  }
  // Each part is drawn as x = out from the board, y = up, z = across, with its back at x = 0 and its foot at y = 0
  let shape, W0 = W;
  const across = (d, y, z = W / 2, x0 = -50, x1 = 100) => at(turn(rod(d, x1 - x0), 0, 90, 0), x0, y, z); // a hole straight into the board
  if (id === 'peg-hook') {
    const plate = 7, arm = 9, low = -(2 * v.pitch + 10), top = 3, e = plate + v.reach + arm, T = Math.tan(v.tilt * Math.PI / 180);
    const up = p => poly(p.map(([x, y]) => [x, y + Math.max(0, x - plate) * T])); // tilting slides the arm up and keeps the end stop upright
    const s = soft(add(rect(plate, top - low, plate / 2, (top + low) / 2), up([[0, low], [plate, low], [plate + v.reach * 0.45, -14 - arm], [e, -8 - arm], [e, -8], [plate, -14 + 6 * plate / e], [0, -14]]), up([[e - arm, -10 - arm / 2], [e, -8 - arm], [e, v.tip - 8], [e - arm + 2, v.tip - 8]])), r);
    shape = ext($(s.translate(0, -low)), W);
  } else if (id === 'l-bracket') {
    const t = 5, {u, n, I} = legs(v), go = (p, a, b) => [p[0] + u[0] * a + n[0] * b, p[1] + u[1] * a + n[1] * b], O = [0, 0], J = go(I, 8, 0);
    const foot = $(poly([O, go(O, v.foot, 0), go(O, v.foot, t), go(O, 0, t)]).intersect(rect(400, 800, 200, 0)));
    const s = soft(add(rect(t, v.wall, t / 2, v.wall / 2), foot, poly([O, go(J, 0, -t), J, [I[0], I[1] + 8], [0, I[1] + 8]])), r);
    shape = ext(s, W);
    if (!on) shape = cut(shape, across(v.screw_d, v.wall * 0.7), turn(at(turn(rod(v.screw_d, t + 14), 90, 0, 0), v.foot * 0.7, t + 10, W / 2), 0, 0, 90 - v.angle));
  } else if (id === 'cable-clip') {
    // drawn with the cable along z; the hook end of the tab is the top
    const g = v.cable_d + 0.2, wl = 2.4, tab = g / 2 + wl + 10.5, side = g / 2 + wl, wide = on ? W : 12, P = on ? 5 : 0, all = rect(400, 200, 0, 100 + 0), top = tab;
    let s = cut(add(rect(g + 2 * wl, g / 2, 0, g / 4), circ(g + 2 * wl, 0, g / 2), round(rect(tab, 6, -tab / 2, 0), r)), rect(g, g / 2 + 20, 0, g / 4 - 10), circ(g, 0, g / 2));
    s = $(s.intersect(all));
    if (on) s = add(s, $(round(rect(side + tab, 10, (side - tab) / 2, 0), r).intersect(rect(400, 200, 0, -100 + 0.01))));
    // here x runs down the board and y runs out from it, so swap them
    shape = $(ext(s, wide).transform([0, -1, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, P, side, 0, 1])); W0 = wide;
    if (!on) shape = cut(shape, across(v.screw_d, side + tab - 5.25, 6));
  } else if (id === 'rod-clamp') {
    const wl = 5, bt = 5, bore = v.rod_d + 0.2, od = bore + 2 * wl, m = bt + bore / 2, ear = 11.3, L = od + 4 * v.screw_d + 10, ex = 1.5 + wl;
    let s = cut(add(circ(od, 0, m), round(rect(2 * ex, od / 2 + ear, 0, m + (od / 2 + ear) / 2), r), round(rect(L, bt, 0, bt / 2), r), rect(od * 0.8, m, 0, m / 2)), circ(bore, 0, m), rect(3, od + ear, 0, m + (od + ear) / 2));
    s = $(s.intersect(rect(600, 300, 0, 150)));
    const b = cut(ext(s, W), at(turn(rod(5.3, 200), 0, 90, 0), -100, m + od / 2 + ear / 2, W / 2));
    shape = $(b.transform([0, -1, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, L / 2, 0, 1]));
    if (!on) shape = cut(shape, across(v.screw_d, v.screw_d + 2, W / 2, -1, 6), across(v.screw_d, L - v.screw_d - 2, W / 2, -1, 6));
  } else if (id === 'hook') {
    const t = 6, q = (v.opening + t) / 2, h = q + v.tip + 43;
    const ring = $(cut(circ(2 * q + t, t / 2 + q, q), circ(2 * q - t, t / 2 + q, q)).intersect(rect(4 * q + 40, q + 10, q, (q - 10) / 2)));
    shape = ext(round(add(ring, rect(t, h - q + 0.02, t / 2, (h + q) / 2), $($(rect(t, v.tip + 0.02, 0, v.tip / 2).rotate(-v.lean)).translate(2 * q + t / 2, q)), ...(v.lean ? [circ(t, 2 * q + t / 2, q)] : [])), r), W);
    if (!on) shape = cut(shape, across(v.screw_d, h - 8, W / 2, -1, t + 1), across(v.screw_d, q + v.tip + 10, W / 2, -1, t + 1));
    shape = at(shape, 0, -q, 0); // the flat back starts above the bend
  } else if (id === 'tray') {
    const wl = 2.4, f = 1.6, ol = v.inner_l + 2 * wl, ow = v.inner_w + 2 * wl, wells = [], cw = (v.inner_l - (v.cols - 1) * wl) / v.cols, cd = (v.inner_w - (v.rows - 1) * wl) / v.rows;
    for (let i = 0; i < v.cols; i++) for (let j = 0; j < v.rows; j++) wells.push(round(rect(cw, cd, (i - (v.cols - 1) / 2) * (cw + wl), (j - (v.rows - 1) / 2) * (cd + wl)), Math.min(1.5, cw / 3, cd / 3)));
    const b = cut(ext(round(rect(ol, ow), r), f + v.inner_h), ext(add(...wells), v.inner_h + 1, f)); // z up, back at +y
    shape = $(b.transform([0, 0, 1, 0, -1, 0, 0, 0, 0, 1, 0, 0, ow / 2, 0, ol / 2, 1]));
  } else if (id === 'cold-shoe') {
    const wl = 3, lip = 3, hw = (v.device_w + 0.4) / 2, ow = hw + wl, inn = v.device_t + 0.4, deep = wl + inn + lip + 1.6;
    const side = round(poly([[hw, 0], [ow, 0], [ow, deep], [hw - lip, deep], [hw - lip, wl + inn + lip], [hw, wl + inn]]), r), sides = add(side, $(side.mirror([1, 0])));
    const parts = [ext(rect(2 * ow, v.height + wl, 0, (v.height - wl) / 2), wl), ext(rect(2 * ow, wl, 0, -wl / 2), Math.max(deep, 18)), $(ext(sides, v.height).transform([1, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 1]))];
    if (!on) parts.push(ext(add(rect(12, 3, 0, -wl - 0.5), rect(18.3, 1.9, 0, -wl - 2 - 0.95)), 18));
    // z out from the back, y up, x across
    shape = $($(S3.union(parts)).transform([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, wl, ow, 1]));
  } else {
    const t = 9, L = v.length, B = v.width, hex = []; for (let k = 0; k < 6; k++) hex.push([Math.cos(k * Math.PI / 3) * 11.4 / Math.sqrt(3), Math.sin(k * Math.PI / 3) * 11.4 / Math.sqrt(3)]);
    let b = cut(ext(round(rect(L, B), r), t), at(rod(6.6, t + 2), 0, 0, -1), ext(poly(hex), 6.8, -1)); // the nut goes in from the back, z = 0
    if (!on) for (const i of [-1, 1]) for (const j of [-1, 1]) b = cut(b, at(rod(v.screw_d, t + 2), i * (L / 2 - 7), j * (B / 2 - 7), -1));
    shape = $(b.transform([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, B / 2, L / 2, 1]));
  }
  if (holes.length) {
    // prong frame (x across, y up, z out) into the drawing frame (z across, y up, x out)
    let p = $($(S3.union(holes)).transform([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, W0 / 2, 1]));
    // parts printed on their side get a flat along the two outer rows, so they sit on the plate
    if (!['tray', 'cold-shoe', 'mount-plate'].includes(id)) p = $(p.intersect(at($(S3.cube([400, 800, W0])), -200, -400, 0)));
    shape = add(shape, p);
  }
  // Which way up it prints
  const way = lies(id, v);
  if (way) shape = way === 1 ? turn(shape, 90, 0, 0) : turn(shape, 0, -90, 0); // 1 stands on its floor, 2 lies on its back
  const box = shape.boundingBox();
  const solid = shape.translate(-box.min[0], -box.min[1], -box.min[2]);
  solid.min = box.min;
  bin.forEach(o => { try { o.delete(); } catch {} });
  return solid;
}

const lies = (id, v) => id === 'tray' || (id === 'cold-shoe' && v.prongs) ? 1 : id === 'cold-shoe' || (id === 'mount-plate' && !v.prongs) ? 2 : 0;
// from the drawing (x out from the board, y up, z across) to the way the part lies on the plate
export const lay = (id, v, [x, y, z]) => [[x, y, z], [x, -z, y], [-z, y, x]][lies(id, v)];
// the L-bracket's shelf leg: which way it runs, which way is its inner face, and where the inner faces meet
function legs(v) {
  const a = v.angle * Math.PI / 180, u = [Math.sin(a), Math.cos(a)], n = [-Math.cos(a), Math.sin(a)], s = 5 * (1 + Math.cos(a)) / Math.sin(a);
  return {u, n, I: [n[0] * 5 + u[0] * s, n[1] * 5 + u[1] * s]};
}
// The points you can drag. Each one has a place on the part and one or more moves: [setting, direction, change per mm of drag].
export function points(id, v) {
  const on = v.prongs, deg = 180 / Math.PI, X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1], q = Math.SQRT1_2, g = grid(id, v), W = g.W, r = v.corner_r;
  const P = (n, p, ...m) => ({n, p, m}), hole = (p, k = 2, d = Z) => on ? [] : [P('Screw hole', p, ['screw_d', d, k])];
  const corner = (p, d) => P('Rounded corners', p.map((c, i) => c + d[i] * r), ['corner_r', d, 0.2]);
  const shape = {
    'peg-hook': () => { const y = 2 * v.pitch + 10, T = Math.tan(v.tilt / deg), e = 16 + v.reach, up = (v.reach + 9) * T, c = Math.cos(v.tilt / deg);
      return [P('End of the arm', [e, y - 13 + up, W / 2], ['reach', X, 1], ['tilt', Y, c * c * deg / (v.reach + 9)]), P('End stop', [e - 3, y + v.tip - 8 + up, W / 2], ['tip', Y, 1]), corner([7, y + 3, W], [-q, -q, 0])]; },
    'l-bracket': () => { const {u, n} = legs(v);
      return [P('End of the shelf leg', [u[0] * v.foot + n[0] * 2.5, u[1] * v.foot + n[1] * 2.5, W / 2], ['foot', [...u, 0], 1], ['angle', [-n[0], -n[1], 0], deg / v.foot]), P('Top of the back leg', [2.5, v.wall, W / 2], ['wall', Y, 1]),
        P('Side', [u[0] * v.foot * 0.45 + n[0] * 5, u[1] * v.foot * 0.45 + n[1] * 5, W], ['width', Z, 1]), corner([5, v.wall, W], [-q, -q, 0]), ...hole([5, v.wall * 0.7, W / 2 + v.screw_d / 2])]; },
    'cable-clip': () => { const w = v.cable_d + 0.2, b = on ? 5 : 0, H = w + 15.3, wide = on ? W : 12;
      return [P('Top of the clip', [b + w + 2.4, w / 2 + 2.4, wide / 2], ['cable_d', X, 1]), corner([b + 3, H, wide], [-q, -q, 0]), ...hole([3, H - 5.25, 6 + v.screw_d / 2])]; },
    'cold-shoe': () => { const o = v.device_w + 6.4, d = v.device_t + 8;
      return [P('Top corner', [d, v.height + 3, o], ['device_w', Z, 1], ['height', Y, 1], ['device_t', X, 1]), corner([d, v.height + 3, 0], [-q, 0, q])]; },
    'mount-plate': () => [P('Corner', [9, v.width, v.length], ['length', Z, 1], ['width', Y, 1]), corner([9, v.width, 0], [0, -q, q]), ...hole([9, 7, 7 + v.screw_d / 2])],
    'rod-clamp': () => { const b = v.rod_d + 0.2, L = b + 20 + 4 * v.screw_d;
      return [P('Inside of the ring', [5 + b / 2 * (1 + q), L / 2 - b / 2 * q, W], ['rod_d', X, 1 / (0.5 + q / 2)]), corner([5, 0, W], [-q, q, 0]), ...hole([5, v.screw_d * 1.5 + 2, W / 2], 1 / 1.5, Y)]; },
    tray: () => { const l = v.inner_l + 4.8, w = v.inner_w + 4.8, h = v.inner_h + 1.6, cw = (v.inner_l + 2.4) / v.cols, cd = (v.inner_w + 2.4) / v.rows;
      return [P('Top corner', [w, h, l], ['inner_l', Z, 1], ['inner_w', X, 1], ['inner_h', Y, 1]), P('Dividers along', [w * 0.75, h, 1.2 + cw], ['cols', [0, 0, -1], v.cols / cw]), P('Dividers deep', [w - 1.2 - cd, h, l * 0.25], ['rows', X, v.rows / cd]), corner([w, h, 0], [-q, 0, q])]; },
    hook: () => { const a = v.lean / deg, s = Math.sin(a), c = Math.cos(a), x = v.opening + 9;
      return [P('Bottom of the hook', [6 + v.opening / 2 + (v.opening / 2 + 6) * q, -(v.opening / 2 + 6) * q, W / 2], ['opening', X, 1 / (0.5 + q / 2)]), P('Tip', [x + s * v.tip, c * v.tip, W / 2], ['tip', [s, c, 0], 1], ['lean', [c, -s, 0], deg / v.tip]),
        corner([6, v.tip + 43, W], [-q, -q, 0]), ...hole([6, v.tip + 35, W / 2 + v.screw_d / 2])]; },
  }[id]();
  // every hole of the board behind the part, and the points that size the prongs
  const sites = [], size = [];
  if (on) {
    for (let c = 0; c < g.C; c++) for (let w = 0; w < g.R; w++) if (!g.blocked(c, w)) {
      const is = !v.off?.has(c + ',' + w), y = g.H - 3 - w * v.pitch, z = g.x0 + c * v.pitch;
      sites.push({n: c + ',' + w, on: is, row: w, col: c, p: is ? w ? [-v.pin_len, y, z] : [-v.grip - v.peg_d / 2, y + v.peg_d / 2 + v.lip_len, z] : [0, y, z], base: [0, y, z]});
    }
    const h = sites.find(s => s.on && !s.row), p = sites.find(s => s.on && s.row);
    if (h) size.push(P('Top hooks', h.p, ['lip_len', Y, 1], ['grip', [-1, 0, 0], 1], ['peg_d', [0, 0, -1], 2]));
    if (p) size.push(P('Lower pins', p.p, ['pin_len', [-1, 0, 0], 1]));
    // four parts are always two holes wide, so there the spacing is dragged sideways
    const two = ['peg-hook', 'cable-clip', 'rod-clamp', 'hook'].includes(id);
    size.push(P('Hole spacing', two ? [0, g.H - 3, g.x0 + v.pitch] : [0, g.H - 3 - v.pitch, g.x0], ['pitch', two ? Z : [0, -1, 0], 1]));
  }
  return {shape, sites, size};
}
