// @ts-nocheck
/* ==========================================================================
   The fourteen myths, painted. Each is a red-figure panel built from the
   workshop (rf.js); the possessed figure carries its god's light.
   ========================================================================== */
import { RF } from './rf';
import { PANELS } from './panel';
(() => {
  const R = RF, TAU = Math.PI * 2;
  const GL = {
    ares: ['rgba(255,176,128,.95)', 'rgba(236,86,62,.55)'],
    apollo: ['rgba(255,238,150,.95)', 'rgba(255,200,90,.5)'],
    zeus: ['rgba(244,250,255,1)', 'rgba(150,186,255,.6)'],
    wine: ['rgba(236,200,255,.95)', 'rgba(176,116,226,.55)'],
    rose: ['rgba(255,214,224,.95)', 'rgba(240,128,150,.55)'],
    gold: ['rgba(255,236,150,.95)', 'rgba(255,196,90,.45)'],
  };
  const GY = 500;

  /* a figure seated on a stool or a rock, facing right: feet at the origin */
  function seated(x, T, o = {}) {
    const G = o.glow ? { x: T(0, 230)[0], y: T(0, 230)[1], c0: o.glow[0], c1: o.glow[1] } : null;
    const aF = o.armF || [[-20, 210], [10, 180]], aN = o.armN || [[30, 210], [50, 170]];
    R.arm(x, T, [-8, 262], aF[0], aF[1], G);
    if (o.behind) o.behind(G);
    /* mantle over the lap and down the shins, the torso above */
    R.clay(x, T.P([[-22, 268], [18, 270], [28, 236], [26, 176], [70, 168], [86, 150], [80, 100], [76, 8], [44, 4], [44, 120], [30, 138], [-24, 140], [-34, 200]]), G);
    const F = []; for (let i = 0; i < 6; i++) F.push(T.P([[-20 + i * 9, 150], [40 + i * 4, 162]])); for (let i = 0; i < 5; i++) F.push(T.P([[50 + i * 6, 140], [48 + i * 6, 20]])); for (let i = 0; i < 5; i++) F.push(T.P([[-20 + i * 6, 260], [-16 + i * 8, 180]]));
    R.lines(x, F, 0.85);
    R.clay(x, T.P([[70, 8], [92, 4], [94, -1], [66, -1]]), G);
    R.clay(x, T.P([[-6, 268], [10, 268], [12, 284], [-4, 284]]), G);
    R.head(x, T, 4, 308, o.head || {}, G ? { x: T(10, 306)[0], y: T(10, 306)[1], c0: o.glow[0], c1: o.glow[1] } : null);
    if (o.front) o.front(G);
    R.arm(x, T, [12, 262], aN[0], aN[1], G);
    return G;
  }
  /* a figure lying on its side, propped on an elbow, facing right */
  function reclining(x, T, o = {}) {
    const G = o.glow ? { x: T(40, 90)[0], y: T(40, 90)[1], c0: o.glow[0], c1: o.glow[1] } : null;
    /* the mantle over the hips and legs, knees a little drawn up */
    R.clay(x, T.P([[-200, 4], [-196, 26], [-150, 40], [-90, 70], [-50, 64], [-10, 70], [20, 64], [30, 30], [24, 4]]), G);
    const F = []; for (let i = 0; i < 8; i++) F.push(T.P([[-180 + i * 26, 10], [-160 + i * 24, 44 + Math.sin(i) * 8]])); R.lines(x, F, 0.85);
    R.clay(x, T.P([[-210, 8], [-200, 22], [-178, 14], [-182, 2]]), G);
    /* the torso, propped on the far elbow, the cushion of the mantle under it */
    R.clay(x, T.P([[-6, 66], [10, 120], [30, 160], [56, 176], [80, 172], [86, 150], [70, 120], [52, 70], [30, 40]]), G);
    R.lines(x, [T.P([[30, 150], [54, 160], [72, 156]])], 0.9, R.DIL);
    R.clay(x, T.P([[70, 172], [84, 172], [86, 186], [72, 188]]), G);
    R.head(x, T, 84, 212, o.head || {}, G);
    R.arm(x, T, [64, 168], [96, 120], [120, 150], G, { w0: 10, w1: 8, w2: 6 });
    R.arm(x, T, [48, 160], [70, 100], [40, 90], G, { w0: 10, w1: 8, w2: 6 });
    if (o.front) o.front(G);
    return G;
  }

    /* ------------------------------------------------ the champion (Seven 497) */
  PANELS.add('champion', (x) => {
    R.frame(x);
    /* a gate of Thebes: tower, battlements, the arch */
    R.clay(x, [[780, 140], [960, 140], [960, 500], [780, 500]], null, { straight: true });
    for (let i = 0; i < 6; i++) R.clay(x, [[780 + i * 32, 118], [800 + i * 32, 118], [800 + i * 32, 140], [780 + i * 32, 140]], null, { straight: true });
    x.fillStyle = R.GLAZE; x.beginPath(); x.moveTo(820, 500); x.lineTo(820, 330); x.arc(870, 330, 50, Math.PI, 0); x.lineTo(920, 500); x.fill();
    for (let r = 0; r < 9; r++) for (let c = 0; c < 4; c++) { x.strokeStyle = 'rgba(96,42,18,.5)'; x.lineWidth = 0.8; x.strokeRect(784 + c * 44 + (r % 2) * 22, 150 + r * 20, 44, 20); }
    /* the scout, recoiling */
    const S = R.at(190, GY, 1, 0.92);
    R.figure(x, S, { dress: 'short', stride: -10, lean: -10, head: { petasos: 1 }, armN: [[0, 250], [-30, 300]], armF: [[-40, 236], [-60, 210]] });
    R.column(x, 'ΑΓΓΕΛΟΣ', 120, 120, 18);
    /* the champion: helmet, shield, spear raised, the war cry */
    const T = R.at(500, GY, 1, 1.02);
    const G = R.figure(x, T, { dress: 'armour', stride: 34, sway: 10, lean: 8, glow: GL.ares, head: { helmet: 1, open: 1 }, armN: [[46, 316], [40, 386]], armF: [[40, 232], [56, 250]],
      front: () => R.shield(x, T, [52, 220], 84, 'serpent') });
    R.spear(x, T, [-30, 330], [110, 430]);
    R.column(x, 'ΙΠΠΟΜΕΔΩΝ', 680, 96, 20);
  });

  /* ------------------------------------------------ Semele (Bacchae 1–3) */
  PANELS.add('semele', (x) => {
    R.frame(x);
    R.columnShape(x, 150, 120, 500, 22);
    /* Hera behind the column, watching */
    const H = R.at(240, GY, 1, 0.92);
    R.figure(x, H, { dress: 'mantle', head: { hair: 'bun', fillet: 1 }, armN: [[34, 250], [40, 300]], armF: [[-20, 230], [-10, 200]] });
    R.staff(x, H, [44, 0], [50, 330]); x.fillStyle = R.RED; const [sx, sy] = H(50, 334); x.beginPath(); x.arc(sx, sy, 5, 0, TAU); x.fill();
    R.column(x, 'ΗΡΑ', 300, 100, 20);
    /* the bolt, and the light it carries */
    x.save(); x.globalCompositeOperation = 'lighter'; const g = x.createRadialGradient(560, 230, 0, 560, 230, 260); g.addColorStop(0, 'rgba(220,235,255,.45)'); g.addColorStop(1, 'rgba(150,186,255,0)'); x.fillStyle = g; x.fillRect(300, 0, 600, 504); x.restore();
    R.bolt(x, [800, 60], [580, 230], 22);
    R.row(x, 'ΖΕΥΣ', 820, 96, 20);
    /* Semele, thrown back, arms up, hair flying */
    const T = R.at(520, GY, 1, 1);
    R.figure(x, T, { dress: 'chiton', lean: -26, sway: 24, stride: 18, glow: GL.zeus, backFoot: 1, head: { hair: 'flying', open: 1 }, headU: -6, armN: [[20, 340], [44, 400]], armF: [[-50, 320], [-70, 380]] });
    /* the fire taking hold at her feet */
    for (let i = 0; i < 7; i++) { const fx = 440 + i * 26, h = 40 + 30 * Math.sin(i * 1.7); R.fillS(x, [[fx - 12, GY], [fx - 4, GY - h * 0.6], [fx, GY - h], [fx + 6, GY - h * 0.5], [fx + 12, GY]], 'rgba(200,80,40,.9)'); }
    R.column(x, 'ΣΕΜΕΛΗ', 420, 110, 20);
  });

  /* ------------------------------------------------ the maenads (Bacchae) */
  PANELS.add('maenads', (x) => {
    R.frame(x, 1000, 560, { top: 'ivy' });
    /* the pine on Cithaeron with the king hidden in it */
    const P = R.at(850, 330, -1, 0.42);
    R.figure(x, P, { dress: 'short', head: { beard: 1 }, armN: [[20, 240], [30, 200]] });
    R.tree(x, 860, GY, 440, 'pine');
    R.row(x, 'ΠΕΝΘΕΥΣ', 770, 92, 15);
    /* two maenads, dancing with thyrsus and torch */
    const A = R.at(300, GY, 1, 0.98);
    R.figure(x, A, { dress: 'chiton', stride: 30, sway: 30, lean: -12, glow: GL.wine, backFoot: 1, head: { hair: 'flying', wreath: 'ivy' }, armN: [[40, 320], [56, 390]], armF: [[-40, 300], [-60, 360]],
      behind: () => R.torch(x, A, [-64, 250], [-62, 400]) });
    R.thyrsus(x, A, [70, 200], [62, 440]);
    const B = R.at(610, GY, -1, 0.95);
    R.figure(x, B, { dress: 'chiton', stride: 24, sway: 40, glow: GL.wine, backFoot: 1, head: { hair: 'long', wreath: 'ivy' }, armN: [[40, 250], [60, 300]], armF: [[-30, 320], [-40, 380]] });
    R.thyrsus(x, B, [70, 120], [80, 420]);
    R.column(x, 'ΜΑΙΝΑΣ', 460, 110, 18);
  });

  /* ------------------------------------------------ Eros, at the start (Theogony 120) */
  PANELS.add('eros', (x) => {
    R.frame(x);
    /* Chaos: a gap between two walls of rock */
    R.rock(x, [[40, 500], [40, 160], [80, 120], [110, 200], [96, 300], [120, 400], [110, 500]]);
    R.rock(x, [[230, 500], [210, 380], [236, 280], [214, 160], [250, 120], [290, 200], [290, 500]]);
    for (let i = 0; i < 26; i++) { x.fillStyle = 'rgba(244,234,214,.6)'; x.beginPath(); x.arc(130 + Math.random() * 70, 150 + Math.random() * 330, 1.2, 0, TAU); x.fill(); }
    R.column(x, 'ΧΑΟΣ', 170, 110, 18);
    /* Earth rising from the ground */
    const E = R.at(780, GY + 140, -1, 0.95);
    x.save(); x.beginPath(); x.rect(0, 0, 1000, GY); x.clip();
    R.figure(x, E, { dress: 'chiton', head: { hair: 'long', fillet: 1 }, armN: [[40, 330], [60, 380]], armF: [[-30, 330], [-50, 380]] });
    R.fillS(x, [[640, GY], [700, 440], [780, 420], [860, 440], [930, GY]], R.CLAY); x.restore(); R.line(x, [[640, GY], [700, 440], [780, 420], [860, 440], [930, GY]], 1.6);
    R.column(x, 'ΓΑΙΑ', 920, 110, 18);
    /* Eros, winged, hovering between them */
    const T = R.at(480, 470, 1, 0.82);
    R.figure(x, T, { dress: 'short', glow: GL.rose, stride: 10, head: { hair: 'cap', fillet: 1 }, armN: [[40, 300], [70, 320]], armF: [[-40, 300], [-70, 320]],
      behind: (G) => { R.wing(x, T, [-6, 270], 190, Math.PI * 0.72, { glow: G }); R.wing(x, T, [6, 272], 160, Math.PI * 0.42, { glow: G }); } });
    R.line(x, [T(70, 320), T(80, 340), T(84, 360)], 1.8, R.RED);
    R.column(x, 'ΕΡΟΣ', 600, 110, 18);
  });

  /* ------------------------------------------------ Sappho (fr. 31) */
  PANELS.add('sappho', (x) => {
    R.frame(x);
    /* she stands with the lyre; across from her, he sits close to the one she loves */
    const T = R.at(260, GY, 1, 1);
    R.figure(x, T, { dress: 'chiton', glow: GL.rose, head: { hair: 'bun', fillet: 1 }, armF: [[-8, 230], [20, 250]], armN: [[36, 222], [52, 236]],
      front: () => R.lyre(x, T, [30, 236], 130) });
    for (let i = 0; i < 6; i++) { const [a, b] = T(-50 - i * 6, 340 - i * 24); R.line(x, [[a, b], [a - 10, b - 4]], 1.4, R.RED, false); }
    R.column(x, 'ΣΑΦΟ', 140, 110, 20);
    /* the stool, and the man on it */
    R.clay(x, [[600, 352], [700, 352], [700, 362], [600, 362]], null, { straight: true }); for (const lx of [608, 686]) R.clay(x, [[lx, 362], [lx + 8, 362], [lx + 10, GY], [lx - 2, GY]], null, { straight: true });
    seated(x, R.at(640, GY, -1, 0.95), { head: { beard: 1, wreath: 'green' }, armN: [[30, 200], [40, 160]] });
    /* she laughs, standing at his shoulder */
    R.figure(x, R.at(840, GY, -1, 0.96), { dress: 'chiton', head: { hair: 'bun', fillet: 1 }, armN: [[30, 260], [44, 310]], armF: [[-20, 230], [0, 260]] });
  });

  /* ------------------------------------------------ Aphrodite and Anchises (Hymn 5) */
  PANELS.add('anchises', (x) => {
    R.frame(x);
    R.rock(x, [[40, 500], [60, 360], [120, 330], [200, 360], [240, 430], [260, 500]]);
    /* Anchises on a rock with his lyre */
    seated(x, R.at(200, 380 + 120, 1, 0.92), { head: { hair: 'cap' }, armN: [[36, 200], [60, 220]], armF: [[-8, 220], [20, 240]],
      front: () => R.lyre(x, R.at(200, 500, 1, 0.92), [56, 236], 110) });
    R.column(x, 'ΑΓΧΙΣΗΣ', 120, 110, 18);
    /* a cow of his herd, grazing */
    const cow = R.at(820, GY, 1, 0.9);
    for (const L of [[[-66, 86], [-60, 40], [-62, 0], [-52, 0], [-50, 40], [-50, 86]], [[-40, 86], [-36, 40], [-38, 0], [-28, 0], [-26, 40], [-26, 86]], [[44, 86], [50, 40], [48, 0], [58, 0], [60, 40], [60, 86]], [[64, 86], [72, 40], [70, 0], [80, 0], [82, 40], [80, 86]]]) R.clay(x, cow.P(L));
    R.clay(x, cow.P([[-84, 110], [-80, 140], [-50, 150], [20, 146], [60, 150], [84, 136], [98, 110], [112, 80], [124, 60], [138, 52], [146, 66], [132, 76], [118, 96], [96, 90], [80, 80], [-50, 78], [-80, 90]]));
    R.line(x, cow.P([[-84, 120], [-100, 90], [-96, 60]]), 2.4);
    R.line(x, cow.P([[124, 62], [118, 48], [128, 38]]), 2.2); R.line(x, cow.P([[132, 60], [134, 44], [146, 40]]), 2.2);
    R.lines(x, [cow.P([[60, 140], [74, 112], [68, 90]]), cow.P([[-40, 140], [-54, 116], [-48, 92]])], 0.8);
    { const [ex, ey] = cow(128, 64); x.fillStyle = R.LINE; x.beginPath(); x.arc(ex, ey, 1.8, 0, TAU); x.fill(); }
    /* she comes to him dressed as a girl, longing thrown into her */
    const A = R.at(560, GY, -1, 1);
    R.figure(x, A, { dress: 'chiton', glow: GL.rose, stride: 18, sway: 10, backFoot: 1, head: { hair: 'bun', fillet: 1 }, armN: [[44, 250], [80, 280]], armF: [[-20, 240], [-10, 280]] });
    R.column(x, 'ΑΦΡΟΔΙΤΗ', 690, 100, 18);
  });

  /* ------------------------------------------------ the net (Odyssey 8) */
  PANELS.add('net', (x) => {
    R.frame(x);
    R.sun(x, 900, 110, 30); R.row(x, 'ΗΛΙΟΣ', 836, 168, 14);
    /* the bed, the two of them under one cover */
    R.couch(x, 320, 660, GY, 150);
    R.head(x, R.at(620, 296, -1, 1.1), 0, 0, { hair: 'bun', fillet: 1 }, { x: 620, y: 296, c0: GL.rose[0], c1: GL.rose[1] });
    R.head(x, R.at(566, 272, -1, 1.14), 0, 0, { beard: 1 }, { x: 566, y: 272, c0: GL.ares[0], c1: GL.ares[1] });
    R.clay(x, [[330, 352], [380, 300], [460, 290], [540, 296], [600, 310], [650, 330], [664, 350], [330, 352]], { x: 560, y: 320, c0: GL.rose[0], c1: GL.rose[1] });
    R.lines(x, [[[360, 348], [400, 306]], [[400, 350], [450, 300]], [[450, 350], [500, 298]], [[500, 350], [550, 304]], [[550, 350], [600, 316]]], 0.9);
    /* the chains, fine as spider webs */
    x.save(); x.strokeStyle = R.GOLDW; x.lineWidth = 0.8;
    for (let i = -12; i <= 12; i++) { x.beginPath(); x.moveTo(490 + i * 22, 150); x.lineTo(490 + i * 22 + 140, 360); x.stroke(); x.beginPath(); x.moveTo(490 + i * 22, 150); x.lineTo(490 + i * 22 - 140, 360); x.stroke(); }
    x.restore();
    /* Hephaestus with his hammer, holding the cord */
    const H = R.at(180, GY, 1, 0.95);
    R.figure(x, H, { dress: 'short', head: { beard: 1, petasos: 0 }, armN: [[40, 270], [70, 330]], armF: [[-30, 250], [-40, 300]] });
    R.line(x, [H(70, 330), [330, 150]], 1.2, R.GOLDW, false);
    R.column(x, 'ΗΦΑΙΣΤΟΣ', 90, 96, 16);
    /* Hermes and Apollo, laughing */
    const E = R.at(780, GY, -1, 0.9);
    R.figure(x, E, { dress: 'short', head: { petasos: 1 }, armN: [[34, 260], [60, 300]], armF: [[-20, 240], [0, 220]] });
    R.staff(x, E, [60, 300], [80, 420]);
    const A = R.at(900, GY, -1, 0.9);
    R.figure(x, A, { dress: 'mantle', head: { hair: 'long', wreath: 'green' }, armN: [[30, 270], [20, 320]] });
    R.row(x, 'ΕΡΜΗΣ', 700, 110, 14); R.row(x, 'ΑΠΟΛΛΩΝ', 826, 210, 14);
    R.row(x, 'ΑΡΗΣ', 480, 214, 14); R.row(x, 'ΑΦΡΟΔΙΤΗ', 600, 230, 14);
  });

  /* ------------------------------------------------ the Pythia on her tripod */
  PANELS.add('pythia', (x) => {
    R.frame(x);
    R.columnShape(x, 80, 110, 500, 24); R.columnShape(x, 930, 110, 500, 24);
    /* the omphalos under its net of fillets */
    x.fillStyle = R.CLAY; x.beginPath(); x.ellipse(780, 470, 46, 34, 0, Math.PI, 0); x.lineTo(826, 500); x.lineTo(734, 500); x.fill(); x.strokeStyle = R.LINE; x.lineWidth = 1.6; x.stroke();
    for (let i = -3; i <= 3; i++) { R.line(x, [[780 + i * 12, 440], [780 + i * 14, 500]], 0.9, R.RED, false); }
    /* the tripod: bowl on three long legs */
    for (const [a, b] of [[270, 240], [335, 335], [400, 430]]) R.line(x, [[a, 360], [b, GY]], 4.4, R.LINE, false);
    R.line(x, [[280, 440], [390, 440]], 2, R.LINE, false);
    R.clay(x, [[252, 330], [418, 330], [404, 362], [370, 380], [300, 380], [266, 362]]);
    for (const lx of [262, 408]) { x.strokeStyle = R.LINE; x.lineWidth = 2.6; x.beginPath(); x.arc(lx, 318, 13, 0, TAU); x.stroke(); }
    /* the priestess seated on it, the god in her: a dish and a sprig of laurel */
    const P = R.at(316, 384, 1, 0.8);
    seated(x, P, { glow: GL.apollo, head: { hair: 'bun', fillet: 1, wreath: 'green' }, armN: [[40, 210], [70, 230]], armF: [[-10, 220], [-20, 290]] });
    x.fillStyle = R.CLAY; const [dx, dy] = P(78, 230); x.beginPath(); x.ellipse(dx, dy, 18, 5, 0, 0, TAU); x.fill(); x.strokeStyle = R.LINE; x.lineWidth = 1.2; x.stroke();
    const [lx, ly] = P(-20, 290); for (let i = 0; i < 6; i++) { x.save(); x.translate(lx - 2 - i * 2, ly - 8 - i * 9); x.rotate(-0.8 + (i % 2) * 1.6); x.fillStyle = 'rgba(120,150,70,.95)'; x.beginPath(); x.ellipse(5, 0, 7, 2.6, 0, 0, TAU); x.fill(); x.restore(); }
    R.column(x, 'ΠΥΘΙΑ', 200, 120, 18);
    /* the one who came to ask */
    const A = R.at(620, GY, -1, 0.98);
    R.figure(x, A, { dress: 'mantle', head: { beard: 1, wreath: 'green' }, armN: [[30, 250], [36, 290]], armF: [[-14, 250], [0, 230]] });
    R.staff(x, A, [40, 280], [44, 0]);
    R.column(x, 'ΑΙΓΕΥΣ', 700, 110, 18);
  });

  /* ------------------------------------------------ the charioteer and the two horses (Phaedrus 253d) */
  PANELS.add('chariot', (x) => {
    R.frame(x);
    /* the car and its wheel, the pole running in behind the team */
    const TW = R.at(612, GY, 1, 1.0);
    x.strokeStyle = R.LINE; x.lineWidth = 3.2; x.lineCap = 'round'; x.beginPath(); x.moveTo(378, 392); x.quadraticCurveTo(560, 400, TW(40, 196)[0], TW(40, 196)[1]); x.stroke();
    /* the dark horse rearing ahead, the white one holding, both winged */
    const hD = R.horse(x, R.at(724, GY, 1, 0.96), { dark: 1, rear: 0.85, wing: 1 });
    const hW = R.horse(x, TW, { white: 1, wing: 1, yoke: 1 });
    R.clay(x, [[260, 330], [360, 330], [372, 300], [384, 330], [380, 400], [270, 400]], null);
    x.strokeStyle = R.LINE; x.lineWidth = 4; x.beginPath(); x.arc(320, 430, 66, 0, TAU); x.stroke(); x.lineWidth = 2.4; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; x.beginPath(); x.moveTo(320 + Math.cos(a) * 66, 430 + Math.sin(a) * 66); x.lineTo(320 - Math.cos(a) * 66, 430 - Math.sin(a) * 66); x.stroke(); }
    x.fillStyle = R.CLAY; x.beginPath(); x.arc(320, 430, 10, 0, TAU); x.fill(); x.stroke();
    /* the charioteer in the long white robe, leaning back on the reins */
    const T = R.at(300, 360, 1, 0.82);
    R.figure(x, T, { dress: 'chiton', lean: -14, glow: GL.rose, head: { hair: 'cap', fillet: 1 }, armN: [[44, 250], [80, 262]], armF: [[30, 240], [70, 250]] });
    /* one rein slack to the good horse, one drawn taut against the bad */
    x.strokeStyle = R.LINE; x.lineWidth = 1.2; x.beginPath(); const h1 = T(80, 262); x.moveTo(h1[0], h1[1]); x.quadraticCurveTo((h1[0] + hW.bit[0]) / 2, Math.max(h1[1], hW.bit[1]) + 26, hW.bit[0], hW.bit[1]); x.stroke();
    R.line(x, [T(70, 250), hD.bit], 1.3, R.LINE, false);
    R.line(x, [T(-20, 300), T(-60, 380), T(-30, 420)], 1.6, R.LINE);
    R.column(x, 'ΗΝΙΟΧΟΣ', 160, 110, 18);
  });

  /* ------------------------------------------------ the scorecard (Symposium 179) */
  PANELS.add('scorecard', (x) => {
    R.frame(x);
    /* Alcestis, sent back up through the door of the dead */
    R.clay(x, [[60, 180], [190, 180], [190, 500], [60, 500]], null, { straight: true }); x.fillStyle = '#2a1610'; x.fillRect(72, 196, 106, 304);
    R.figure(x, R.at(130, GY, 1, 0.82), { dress: 'mantle', glow: GL.gold, head: { hair: 'bun', fillet: 1 }, armN: [[30, 250], [50, 300]] });
    R.column(x, 'ΑΛΚΗΣΤΙΣ', 225, 110, 16);
    /* Orpheus with his lyre, turning back to a phantom */
    x.save(); x.globalAlpha = 0.35; R.figure(x, R.at(300, GY, 1, 0.9), { dress: 'chiton', head: { hair: 'long' }, armN: [[40, 250], [70, 270]] }); x.restore();
    R.row(x, 'ΦΑΣΜΑ', 250, 130, 14, 'rgba(162,58,34,.6)');
    const O = R.at(470, GY, -1, 0.95);
    R.figure(x, O, { dress: 'mantle', head: { hair: 'long', wreath: 'green' }, armF: [[-8, 230], [20, 250]], armN: [[36, 222], [44, 260]], behind: () => R.lyre(x, O, [22, 250], 140) });
    R.column(x, 'ΟΡΦΕΥΣ', 540, 110, 16);
    /* Achilles, armed, going on to the Isles of the Blessed */
    R.tree(x, 930, GY, 300, 'palm');
    const A = R.at(760, GY, 1, 0.92);
    R.figure(x, A, { dress: 'armour', stride: 24, glow: GL.gold, head: { helmet: 1 }, armN: [[40, 250], [60, 270]], armF: [[30, 230], [44, 250]], front: () => R.shield(x, A, [40, 220], 76) });
    R.spear(x, A, [70, 140], [40, 440]);
    R.column(x, 'ΑΧΙΛΛΕΥΣ', 650, 100, 16);
  });

  /* ------------------------------------------------ Pygmalion and the ivory goddess */
  PANELS.add('pygmalion', (x) => {
    R.frame(x);
    /* the goddess's own image on her base, in ivory */
    R.clay(x, [[560, 380], [740, 380], [740, 500], [560, 500]], null, { straight: true }); R.clay(x, [[548, 366], [752, 366], [752, 380], [548, 380]], null, { straight: true });
    R.row(x, 'ΑΦΡΟΔΙΤΗ', 580, 440, 15, R.GLAZE);
    R.TONE.v = ['#fbf4e4', '#eadcc0', '#c9b694'];
    R.figure(x, R.at(650, 366, -1, 0.66), { dress: 'chiton', head: { hair: 'bun', fillet: 1 }, armN: [[30, 230], [44, 270]], armF: [[-20, 230], [-4, 260]] });
    R.TONE.v = null;
    /* the man of Cyprus who fell for it */
    const T = R.at(330, GY, 1, 1);
    R.figure(x, T, { dress: 'mantle', glow: GL.rose, lean: 10, stride: 18, head: { beard: 1, wreath: 'green' }, armN: [[56, 290], [96, 310]], armF: [[40, 300], [84, 330]] });
    R.column(x, 'ΠΥΓΜΑΛΙΩΝ', 200, 96, 18);
    /* a garland laid at the base */
    for (let i = 0; i < 14; i++) { x.fillStyle = 'rgba(120,150,70,.9)'; x.beginPath(); x.ellipse(570 + i * 12, 352 + Math.sin(i * 0.8) * 6, 6, 2.6, i, 0, TAU); x.fill(); }
  });

  /* ------------------------------------------------ the round people (Symposium 189) */
  PANELS.add('round', (x) => {
    R.frame(x);
    /* one of the round ones, cartwheeling: two faces on one neck, four arms, four legs */
    const cx = 420, cy = 300;
    x.save(); x.translate(cx, cy); x.rotate(-0.25);
    const G = { x: 0, y: 0, c0: 'rgba(255,190,200,.55)', c1: 'rgba(240,128,150,.3)' };
    const O = R.at(0, 0, 1, 1);
    for (const sg of [-1, 1]) for (const k of [0, 1]) { const a = (k ? 0.75 : 0.2); R.arm(x, O, [sg * 70, 40 + k * 10], [sg * (120 + k * 10), 70 + a * 70], [sg * (160 + k * 6), 90 + a * 110], G, { w0: 14, w1: 11, w2: 8 }); }
    for (const sg of [-1, 1]) for (const k of [0, 1]) { const a = (k ? 0.85 : 0.35); R.arm(x, O, [sg * 50, -60], [sg * (90 + k * 30), -80 - a * 40], [sg * (110 + k * 40), -150 - a * 30], G, { w0: 20, w1: 15, w2: 11 });
      const [fx, fy] = O(sg * (110 + k * 40), -150 - a * 30); R.clay(x, [[fx - 2, fy], [fx + sg * 22, fy + 2], [fx + sg * 22, fy + 8], [fx - 2, fy + 8]], G, { straight: true }); }
    R.clay(x, Array.from({ length: 24 }, (_, i) => [Math.cos(i / 24 * TAU) * 96, Math.sin(i / 24 * TAU) * 100]), G);
    R.lines(x, [[[-60, -40], [60, -40]], [[-70, 0], [70, 0]], [[-60, 40], [60, 40]]], 0.8, R.DIL);
    R.clay(x, [[-14, -96], [14, -96], [16, -122], [-16, -122]], G);
    R.head(x, R.at(4, -96, 1, 0.9), 0, 40, { hair: 'cap' }, G);
    R.head(x, R.at(-4, -96, -1, 0.9), 0, 40, { hair: 'bun' }, G);
    x.restore();
    /* Zeus with a hair drawn taut, an egg cut in two before him */
    const Z = R.at(820, GY, -1, 1);
    R.figure(x, Z, { dress: 'mantle', head: { beard: 1, wreath: 'gold' }, armN: [[50, 270], [80, 300]], armF: [[40, 280], [76, 330]] });
    R.line(x, [Z(80, 300), Z(76, 330)], 0.8, R.WHITE, false);
    x.fillStyle = R.WHITE; x.beginPath(); x.ellipse(690, 488, 14, 10, 0, Math.PI, 0); x.fill(); x.beginPath(); x.ellipse(722, 492, 14, 10, 0.4, 0, Math.PI); x.fill();
    R.column(x, 'ΖΕΥΣ', 920, 110, 20);
  });

  /* ------------------------------------------------ the altar of Anteros (Pausanias 1.30.1) */
  PANELS.add('anteros', (x) => {
    R.frame(x);
    /* the rock, its edge empty */
    R.rock(x, [[760, 500], [770, 260], [820, 200], [900, 190], [960, 220], [970, 500]]);
    R.altar(x, 380, GY, 120, 110, true);
    R.row(x, 'ΑΝΤΕΡΩΤΟΣ', 333, 430, 12, R.GLAZE);
    /* the avenger, winged, one arm raised */
    const T = R.at(560, GY, -1, 0.96);
    R.figure(x, T, { dress: 'short', glow: GL.ares, stride: 12, head: { hair: 'cap', fillet: 1 }, armN: [[40, 330], [54, 390]], armF: [[-20, 240], [-10, 200]],
      behind: (G) => { R.wing(x, T, [-6, 272], 180, Math.PI * 0.78, { glow: G }); R.wing(x, T, [6, 274], 150, Math.PI * 0.5, { glow: G }); } });
    R.column(x, 'ΑΝΤΕΡΩΣ', 660, 110, 18);
  });

  /* ------------------------------------------------ Poros asleep, Penia beside him (Symposium 203) */
  PANELS.add('poros', (x) => {
    R.frame(x);
    R.tree(x, 150, GY, 380, 'garden');
    /* Plenty, drunk on nectar, asleep in Zeus's garden */
    reclining(x, R.at(430, GY, 1, 1), { head: { beard: 1, wreath: 'gold' } });
    x.fillStyle = R.GLAZE; x.beginPath(); x.ellipse(560, 494, 26, 7, 0.3, 0, TAU); x.fill(); x.strokeStyle = R.CLAY; x.lineWidth = 1; x.stroke();
    R.column(x, 'ΠΟΡΟΣ', 300, 120, 18);
    /* Poverty, barefoot, coming to lie down beside him */
    const P = R.at(780, GY, -1, 0.95);
    R.figure(x, P, { dress: 'chiton', glow: GL.rose, stride: 8, head: { hair: 'long' }, armN: [[30, 260], [40, 300]], armF: [[-14, 240], [10, 280]] });
    for (let i = 0; i < 7; i++) { const [a, b] = P(-30 + i * 10, 4); R.fillS(x, [[a - 6, b], [a, b - 14], [a + 6, b]], R.GLAZE, true); }
    R.column(x, 'ΠΕΝΙΑ', 880, 110, 18);
    /* and between them, the one they will make */
    const E = R.at(610, 230, 1, 0.34);
    R.figure(x, E, { dress: 'short', glow: GL.rose, head: { hair: 'cap' }, behind: (G) => { R.wing(x, E, [-6, 270], 190, Math.PI * 0.72, { glow: G }); R.wing(x, E, [6, 272], 160, Math.PI * 0.42, { glow: G }); } });
    R.row(x, 'ΕΡΩΣ', 640, 100, 13);
  });
})();
