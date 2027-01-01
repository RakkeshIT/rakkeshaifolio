import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { ConvexGeometry } from "three/examples/jsm/geometries/ConvexGeometry.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

/** hero: a cut diamond with tool logos around it. The others explain one course each. */
export type SceneKind = "hero" | "fullstack" | "react" | "jobsearch" | "agents" | "saas";
export type SceneColors = { light: string; main: string; deep: string; accent: string; ink: string };

type Model = { group: THREE.Group; update: (time: number) => void; distance: number; height: number };

const WHITE = "#ffffff";

const gloss = (color: string, more: THREE.MeshPhysicalMaterialParameters = {}) =>
  new THREE.MeshPhysicalMaterial({ color, roughness: 0.28, metalness: 0.05, clearcoat: 0.8, clearcoatRoughness: 0.2, ...more });

function block(w: number, h: number, d: number, color: string, at: [number, number, number], radius = 0.06) {
  const mesh = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, Math.min(radius, w / 2, h / 2, d / 2)), gloss(color));
  mesh.position.set(...at);
  return mesh;
}

const ring = (count: number, radius: number, y: number, turn = 0) =>
  Array.from({ length: count }, (_, i) => {
    const a = ((i + turn) / count) * Math.PI * 2;
    return new THREE.Vector3(Math.cos(a) * radius, y, Math.sin(a) * radius);
  });

/** A brilliant-cut stone: every face is a flat facet with its own shade */
function diamond(c: SceneColors) {
  const geometry = new ConvexGeometry([
    ...ring(8, 0.92, 0.78),
    ...ring(8, 1.36, 0.47, 0.5),
    ...ring(16, 1.62, 0.12),
    ...ring(16, 1.62, 0.02),
    ...ring(8, 0.82, -0.98, 0.5),
    new THREE.Vector3(0, -1.78, 0),
  ]);
  const position = geometry.getAttribute("position");
  const colors = new Float32Array(position.count * 3);
  const [light, main, deep] = [c.light, c.main, c.deep].map((v) => new THREE.Color(v));
  const shade = new THREE.Color();
  for (let i = 0; i < position.count; i += 3) {
    const y = (position.getY(i) + position.getY(i + 1) + position.getY(i + 2)) / 3;
    const k = THREE.MathUtils.clamp((0.78 - y) / 2.1 + (((i / 3) * 7) % 5) * 0.045 - 0.09, 0, 1);
    if (k < 0.5) shade.lerpColors(light, main, k * 2);
    else shade.lerpColors(main, deep, k * 2 - 1);
    for (let j = 0; j < 3; j++) shade.toArray(colors, (i + j) * 3);
  }
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  const stone = new THREE.Mesh(
    geometry,
    new THREE.MeshPhysicalMaterial({ vertexColors: true, flatShading: true, roughness: 0.08, metalness: 0.25, clearcoat: 1, iridescence: 0.5 }),
  );
  stone.add(
    new THREE.LineSegments(new THREE.EdgesGeometry(geometry, 4), new THREE.LineBasicMaterial({ color: WHITE, transparent: true, opacity: 0.4 })),
  );
  return stone;
}

/** A tool logo on a white disc that always faces the visitor */
function logoSprite(src: string) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 192;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, alphaTest: 0.02, toneMapped: false }));
  sprite.scale.setScalar(0.78);
  const image = new Image();
  image.onload = () => {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.shadowColor = "rgba(15, 23, 42, 0.35)";
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 5;
    ctx.fillStyle = WHITE;
    ctx.beginPath();
    ctx.arc(96, 92, 74, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowColor = "transparent";
    const ratio = (image.naturalWidth || 1) / (image.naturalHeight || 1);
    const width = ratio >= 1 ? 84 : 84 * ratio;
    ctx.drawImage(image, 96 - width / 2, 92 - width / ratio / 2, width, width / ratio);
    texture.needsUpdate = true;
  };
  image.src = src;
  return sprite;
}

function heroModel(c: SceneColors, logos: string[]): Model {
  const group = new THREE.Group();
  const stone = diamond(c);
  group.add(stone);

  const orbit = new THREE.Group();
  orbit.rotation.set(0.3, 0, -0.16);
  const path = new THREE.Mesh(new THREE.TorusGeometry(2.55, 0.012, 8, 160), new THREE.MeshBasicMaterial({ color: c.light, transparent: true, opacity: 0.55 }));
  path.rotation.x = Math.PI / 2;
  const sprites = logos.map(logoSprite);
  orbit.add(path, ...sprites);
  group.add(orbit);

  const shards = Array.from({ length: 16 }, (_, i) => {
    const shard = new THREE.Mesh(new THREE.OctahedronGeometry(0.05 + (i % 4) * 0.025), gloss([c.light, c.main, c.accent][i % 3], { flatShading: true }));
    const a = i * 2.4;
    shard.position.set(Math.cos(a) * (2 + (i % 5) * 0.3), -1.7 + (i / 15) * 3.5, Math.sin(a) * 1.5);
    group.add(shard);
    return { shard, y: shard.position.y };
  });

  return {
    group,
    distance: 9.4,
    height: 1.1,
    update(t) {
      stone.rotation.y = t * 0.4;
      stone.position.y = Math.sin(t * 0.9) * 0.08;
      sprites.forEach((s, i) => {
        const a = t * 0.25 + (i / sprites.length) * Math.PI * 2;
        s.position.set(Math.cos(a) * 2.55, 0, Math.sin(a) * 2.55);
      });
      shards.forEach(({ shard, y }, i) => {
        shard.rotation.set(t * 0.5 + i, t * 0.7, 0);
        shard.position.y = y + Math.sin(t * 0.8 + i) * 0.12;
      });
    },
  };
}

/** Screen, server and database on three floors, with data moving between them */
function fullStackModel(c: SceneColors): Model {
  const group = new THREE.Group();
  const floors = [1.05, 0, -1.05].map((y, i) => {
    const floor = new THREE.Group();
    floor.position.y = y;
    floor.add(block(2.7, 0.14, 1.8, [WHITE, c.light, c.main][i], [0, 0, 0]));
    group.add(floor);
    return floor;
  });

  // Screen
  floors[0].add(
    block(2.5, 0.06, 0.28, c.ink, [0, 0.1, -0.68], 0.03),
    block(0.95, 0.09, 1.05, c.main, [-0.7, 0.11, 0.18], 0.04),
    block(1.2, 0.07, 0.17, c.light, [0.55, 0.1, -0.2], 0.03),
    block(0.85, 0.07, 0.17, c.light, [0.38, 0.1, 0.1], 0.03),
    block(1.2, 0.12, 0.3, c.accent, [0.55, 0.13, 0.52], 0.05),
  );
  // Server
  const lights: THREE.MeshBasicMaterial[] = [];
  [-0.82, 0, 0.82].forEach((x) => {
    floors[1].add(block(0.66, 0.46, 1.05, c.deep, [x, 0.3, 0]));
    [0.1, -0.06].forEach((y) => {
      const material = new THREE.MeshBasicMaterial({ color: c.accent });
      const light = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.045, 0.02), material);
      light.position.set(x, 0.3 + y, 0.535);
      lights.push(material);
      floors[1].add(light);
    });
  });
  // Database
  [-0.72, 0.72].forEach((x) =>
    [0.17, 0.35, 0.53].forEach((y, i) => {
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.15, 40), gloss(i === 2 ? c.accent : WHITE));
      disc.position.set(x, y, 0);
      floors[2].add(disc);
    }),
  );
  // Data
  const dots = [[-1.2, 0.75], [1.2, 0.75], [1.2, -0.75], [-1.2, -0.75]].map(([x, z], i) => {
    const line = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 2.1, 8), new THREE.MeshBasicMaterial({ color: c.main, transparent: true, opacity: 0.5 }));
    line.position.set(x, 0, z);
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 12), new THREE.MeshBasicMaterial({ color: c.accent }));
    group.add(line, dot);
    return (t: number) => {
      const k = (t * 0.42 + i * 0.27) % 1;
      dot.position.set(x, i % 2 ? 1.05 - k * 2.1 : -1.05 + k * 2.1, z);
    };
  });
  const on = new THREE.Color(c.accent);
  const off = new THREE.Color(c.main);

  return {
    group,
    distance: 7.1,
    height: 2.7,
    update(t) {
      group.rotation.y = -0.55 + Math.sin(t * 0.45) * 0.22;
      floors.forEach((f, i) => (f.position.y = 1.05 - i * 1.05 + Math.sin(t * 1.1 + i) * 0.035));
      lights.forEach((m, i) => m.color.lerpColors(off, on, 0.5 + 0.5 * Math.sin(t * 3 + i * 1.7)));
      dots.forEach((move) => move(t));
    },
  };
}

/** An app screen that opens into the layers it is built from */
function reactModel(c: SceneColors): Model {
  const group = new THREE.Group();
  const layers = [c.deep, c.main, c.light, WHITE].map((color) => {
    const layer = new THREE.Group();
    layer.add(block(2.5, 1.7, 0.09, color, [0, 0, 0], 0.045));
    group.add(layer);
    return layer;
  });
  const code = (layer: THREE.Group, color: string) =>
    [0.5, 0.3, 0.1].forEach((y, i) => layer.add(block([0.8, 1.2, 0.6][i], 0.07, 0.03, color, [-1.05 + [0.4, 0.6, 0.3][i], y + 0.14, 0.055], 0.015)));
  code(layers[0], c.light);
  code(layers[1], WHITE);
  code(layers[2], c.main);
  layers[3].add(
    block(2.5, 0.32, 0.06, c.ink, [0, 0.69, 0.04], 0.03),
    ...[-1.08, -0.92, -0.76].map((x, i) => block(0.09, 0.09, 0.05, [c.accent, c.light, c.main][i], [x, 0.69, 0.08], 0.04)),
    block(0.95, 1.02, 0.09, c.light, [-0.62, -0.13, 0.07], 0.045),
    block(1.0, 0.13, 0.05, c.ink, [0.53, 0.26, 0.06], 0.025),
    block(0.72, 0.1, 0.05, "#cbd5e1", [0.39, 0.02, 0.06], 0.025),
  );
  const button = block(1.0, 0.3, 0.1, c.accent, [0.53, -0.47, 0.08], 0.05);
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.27), gloss(c.main, { flatShading: true }));
  gem.position.set(-0.62, -0.13, 0.4);
  layers[3].add(button, gem);

  return {
    group,
    distance: 7.9,
    height: 0.7,
    update(t) {
      const open = 0.35 + Math.sin(t * 0.9) * 0.13;
      layers.forEach((l, i) => l.position.set((i - 1.5) * open * 0.95, (1.5 - i) * open * 0.8, (i - 1.5) * open * 1.5));
      group.rotation.y = -0.5 + Math.sin(t * 0.5) * 0.2;
      gem.rotation.set(t * 0.6, t * 0.9, 0);
      button.position.z = 0.08 - Math.max(0, Math.sin(t * 2)) * 0.035;
    },
  };
}

/** A resume being read by a magnifier, with a tick, a message and a search result around it */
function jobSearchModel(c: SceneColors): Model {
  const group = new THREE.Group();
  const page = new THREE.Group();
  page.add(
    block(1.95, 2.6, 0.09, WHITE, [0, 0, 0], 0.045),
    block(1.95, 0.64, 0.06, c.main, [0, 0.98, 0.04], 0.03),
    block(0.95, 0.12, 0.04, WHITE, [0.24, 1.06, 0.08], 0.02),
    block(0.62, 0.08, 0.04, c.light, [0.08, 0.88, 0.08], 0.02),
  );
  const photo = new THREE.Mesh(new THREE.SphereGeometry(0.2, 32, 20), gloss(c.accent));
  photo.scale.z = 0.35;
  photo.position.set(-0.6, 0.98, 0.09);
  page.add(photo);
  [0.4, 0.18, -0.04, -0.38, -0.6, -0.82, -1.06].forEach((y, i) => {
    const width = 1.55 - (i % 3) * 0.25;
    page.add(block(width, 0.08, 0.03, "#d5dbe6", [(width - 1.55) / 2, y, 0.05], 0.015));
  });
  page.add(block(0.55, 0.13, 0.04, c.accent, [-0.3, 0.18, 0.06], 0.02), block(0.5, 0.13, 0.04, c.light, [0.1, -0.6, 0.06], 0.02));
  group.add(page);

  const lens = new THREE.Group();
  const handle = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.5, 6, 16), gloss(c.ink));
  handle.position.set(0.5, -0.5, 0);
  handle.rotation.z = Math.PI / 4;
  lens.add(
    new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.065, 18, 56), gloss(c.deep, { metalness: 0.5 })),
    new THREE.Mesh(new THREE.CircleGeometry(0.41, 40), new THREE.MeshPhysicalMaterial({ color: c.light, transparent: true, opacity: 0.32, roughness: 0.05, clearcoat: 1 })),
    handle,
  );
  group.add(lens);

  // A tick on a round badge, and a chat message
  const badge = new THREE.Group();
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.12, 44), gloss("#16a34a"));
  disc.rotation.x = Math.PI / 2;
  const short = block(0.09, 0.2, 0.06, WHITE, [-0.1, -0.035, 0.08], 0.03);
  short.rotation.z = Math.PI / 4;
  const long = block(0.09, 0.36, 0.06, WHITE, [0.07, 0.03, 0.08], 0.03);
  long.rotation.z = -Math.PI / 4;
  badge.add(disc, short, long);
  const message = new THREE.Group();
  message.add(block(0.92, 0.58, 0.12, c.accent, [0, 0, 0], 0.06), ...[-0.22, 0, 0.22].map((x) => block(0.11, 0.11, 0.06, WHITE, [x, 0, 0.07], 0.05)));
  group.add(badge, message);

  return {
    group,
    distance: 7.4,
    height: 0.4,
    update(t) {
      group.rotation.y = 0.3 + Math.sin(t * 0.5) * 0.2;
      lens.position.set(0.3 + Math.sin(t * 0.8) * 0.5, -0.15 + Math.cos(t * 0.6) * 0.6, 0.6);
      badge.position.set(-1.35, 0.35 + Math.sin(t * 1.2) * 0.1, 0.5);
      message.position.set(1.5, 0.85 + Math.sin(t * 1.1 + 2) * 0.1, 0.2);
    },
  };
}

/** An AI agent that calls its tools: search, database, document and chat */
function agentsModel(c: SceneColors): Model {
  const group = new THREE.Group();
  const robot = new THREE.Group();
  const eyes = [-0.27, 0.27].map((x) => {
    const eye = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.12, 6, 16), new THREE.MeshBasicMaterial({ color: c.accent }));
    eye.position.set(x, 0.06, 0.6);
    return eye;
  });
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 24, 16), new THREE.MeshBasicMaterial({ color: c.accent }));
  bulb.position.y = 0.93;
  robot.add(
    block(1.5, 1.15, 1, WHITE, [0, 0, 0], 0.28),
    block(1.16, 0.68, 0.12, c.ink, [0, 0.04, 0.5], 0.06),
    block(0.18, 0.42, 0.42, c.main, [-0.82, 0, 0], 0.08),
    block(0.18, 0.42, 0.42, c.main, [0.82, 0, 0], 0.08),
    block(0.07, 0.3, 0.07, c.deep, [0, 0.7, 0], 0.03),
    block(0.95, 0.3, 0.62, c.main, [0, -0.76, 0], 0.13),
    bulb,
    ...eyes,
  );
  group.add(robot);

  const tile = (x: number, y: number, parts: THREE.Object3D[]) => {
    const t = new THREE.Group();
    t.position.set(x, y, 0);
    t.add(block(0.8, 0.8, 0.16, WHITE, [0, 0, 0], 0.08), ...parts);
    group.add(t);
    return t;
  };
  const glass = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.04, 12, 36), gloss(c.main));
  glass.position.set(-0.05, 0.05, 0.12);
  const handle = block(0.07, 0.24, 0.07, c.main, [0.14, -0.14, 0.12], 0.03);
  handle.rotation.z = Math.PI / 4;
  const discs = [-0.16, 0, 0.16].map((y, i) => {
    const d = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.12, 32), gloss([c.main, c.accent, c.main][i]));
    d.position.set(0, y, 0.14);
    d.rotation.x = 0.35;
    return d;
  });
  const tools = [
    tile(-1.85, 0.72, [glass, handle]),
    tile(1.85, 0.72, discs),
    tile(-1.85, -0.72, [0.17, 0.03, -0.11].map((y, i) => block([0.48, 0.48, 0.3][i], 0.07, 0.05, [c.accent, c.main, c.main][i], [[0, 0, -0.09][i], y, 0.1], 0.02))),
    tile(1.85, -0.72, [block(0.54, 0.36, 0.08, c.main, [0, 0.02, 0.1], 0.04), ...[-0.14, 0, 0.14].map((x) => block(0.07, 0.07, 0.05, WHITE, [x, 0.02, 0.15], 0.03))]),
  ];
  const moves = tools.map((tool, i) => {
    const from = new THREE.Vector3(Math.sign(tool.position.x) * 0.85, 0, 0);
    const to = tool.position.clone().setX(tool.position.x - Math.sign(tool.position.x) * 0.4);
    const line = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, from.distanceTo(to), 8), new THREE.MeshBasicMaterial({ color: c.main, transparent: true, opacity: 0.55 }));
    line.position.lerpVectors(from, to, 0.5);
    line.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize());
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 12), new THREE.MeshBasicMaterial({ color: c.accent }));
    group.add(line, dot);
    return (t: number) => {
      // Out to the tool and back, one tool after another
      const k = (t * 0.5 + i * 0.25) % 1;
      const way = k < 0.5 ? k * 2 : 2 - k * 2;
      dot.position.lerpVectors(from, to, way);
      tool.position.z = Math.max(0, 1 - Math.abs(k - 0.5) * 8) * 0.22;
    };
  });

  return {
    group,
    distance: 7.5,
    height: 0.9,
    update(t) {
      group.rotation.y = Math.sin(t * 0.5) * 0.28;
      robot.position.y = Math.sin(t * 1.3) * 0.05;
      robot.rotation.y = Math.sin(t * 0.7) * 0.2;
      eyes.forEach((eye) => (eye.scale.y = t % 3.6 < 0.14 ? 0.12 : 1));
      moves.forEach((move) => move(t));
    },
  };
}

/** A SaaS product: a dashboard with growing sales, a payment card, a login lock and an AI spark */
function saasModel(c: SceneColors): Model {
  const group = new THREE.Group();
  const app = new THREE.Group();
  app.add(
    block(2.9, 1.95, 0.1, WHITE, [0, 0, 0], 0.05),
    block(2.9, 0.3, 0.06, c.ink, [0, 0.83, 0.05], 0.03),
    ...[-1.28, -1.12, -0.96].map((x, i) => block(0.09, 0.09, 0.05, [c.accent, c.light, c.main][i], [x, 0.83, 0.09], 0.04)),
    block(0.62, 1.5, 0.06, c.light, [-1.07, -0.12, 0.06], 0.03),
    ...[0.38, 0.14, -0.1, -0.34].map((y, i) => block(0.4, 0.1, 0.04, i === 0 ? c.main : WHITE, [-1.07, y, 0.1], 0.02)),
    ...[-0.35, 0.37, 1.09].map((x, i) => block(0.6, 0.34, 0.06, [c.main, c.light, c.accent][i], [x, 0.4, 0.07], 0.05)),
    block(2.04, 0.04, 0.05, "#cbd5e1", [0.37, -0.82, 0.07], 0.015),
  );
  const bars = [0.35, 0.5, 0.44, 0.68, 0.82].map((height, i) => {
    const bar = block(0.25, height, 0.16, i === 4 ? c.accent : c.main, [0, height / 2, 0], 0.04);
    const holder = new THREE.Group();
    holder.position.set(-0.45 + i * 0.41, -0.8, 0.14);
    holder.add(bar);
    app.add(holder);
    return holder;
  });
  group.add(app);

  const card = new THREE.Group();
  card.add(
    block(1.15, 0.72, 0.07, c.deep, [0, 0, 0], 0.035),
    block(1.15, 0.13, 0.03, c.ink, [0, 0.19, 0.035], 0.01),
    block(0.2, 0.15, 0.03, c.accent, [-0.38, -0.05, 0.045], 0.015),
    block(0.5, 0.06, 0.03, WHITE, [-0.23, -0.24, 0.045], 0.015),
  );
  const lock = new THREE.Group();
  const shackle = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.05, 14, 32, Math.PI), gloss(c.ink, { metalness: 0.5 }));
  shackle.position.y = 0.16;
  lock.add(shackle, block(0.52, 0.42, 0.2, c.accent, [0, -0.06, 0], 0.07), block(0.07, 0.15, 0.06, c.ink, [0, -0.06, 0.1], 0.03));
  const spark = new THREE.Group();
  [[0.1, 0.42], [0.42, 0.1]].forEach(([x, y]) => {
    const ray = new THREE.Mesh(new THREE.OctahedronGeometry(1), gloss(c.accent, { flatShading: true }));
    ray.scale.set(x, y, 0.1);
    spark.add(ray);
  });
  group.add(card, lock, spark);

  return {
    group,
    distance: 7.6,
    height: 0.6,
    update(t) {
      group.rotation.y = -0.38 + Math.sin(t * 0.5) * 0.2;
      bars.forEach((bar, i) => (bar.scale.y = 0.78 + 0.22 * Math.sin(t * 1.3 - i * 0.55)));
      card.position.set(1.35, -0.78 + Math.sin(t * 1.1) * 0.07, 0.75);
      card.rotation.set(0, 0, 0.12 + Math.sin(t * 0.9) * 0.05);
      lock.position.set(-1.62, -0.55 + Math.sin(t * 1.2 + 1) * 0.07, 0.55);
      spark.position.set(1.62, 0.98 + Math.sin(t * 1.4 + 2) * 0.06, 0.4);
      spark.rotation.y = t * 1.1;
    },
  };
}

/** Starts a scene on a canvas. Returns what the component needs to pause it and clean it up. */
export function startScene(canvas: HTMLCanvasElement, options: { kind: SceneKind; colors: SceneColors; logos?: string[]; still: boolean }) {
  const { kind, colors, logos = [], still } = options;
  const holder = canvas.parentElement!;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, kind === "hero" ? 2 : 1.75));
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, 0.04);
  scene.environment = environment.texture;
  scene.environmentIntensity = kind === "hero" ? 0.7 : 0.55;
  room.dispose();
  pmrem.dispose();
  const sun = new THREE.DirectionalLight(WHITE, 1.9);
  sun.position.set(-4, 7, 6);
  scene.add(sun);

  const model = { hero: () => heroModel(colors, logos), fullstack: () => fullStackModel(colors), react: () => reactModel(colors), jobsearch: () => jobSearchModel(colors), agents: () => agentsModel(colors), saas: () => saasModel(colors) }[kind]();
  const tilt = new THREE.Group();
  tilt.add(model.group);
  scene.add(tilt);
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 60);

  const clock = { time: still ? 1.2 : 0, last: 0 };
  const aim = { x: 0, y: 0 };
  const draw = () => {
    model.update(clock.time);
    renderer.render(scene, camera);
  };
  const frame = (now: number) => {
    const step = Math.min((now - clock.last) / 1000, 0.05);
    clock.last = now;
    clock.time += step;
    const ease = 1 - Math.exp(-5 * step);
    tilt.rotation.x += (aim.y - tilt.rotation.x) * ease;
    tilt.rotation.y += (aim.x - tilt.rotation.y) * ease;
    draw();
  };

  const resize = new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = holder;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Step back on narrow boxes, so the whole model stays in view
    const distance = model.distance * Math.max(1, (kind === "hero" ? 1.12 : kind === "agents" ? 1.5 : kind === "saas" ? 1.3 : 1.2) / camera.aspect);
    camera.position.set(0, model.height, distance);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
    draw();
  });
  resize.observe(holder);

  const area = holder.closest<HTMLElement>("[data-scene-area]") ?? holder;
  const move = (e: PointerEvent) => {
    const box = area.getBoundingClientRect();
    aim.x = ((e.clientX - box.left) / box.width - 0.5) * 0.7;
    aim.y = ((e.clientY - box.top) / box.height - 0.5) * 0.35;
  };
  const leave = () => {
    aim.x = aim.y = 0;
  };
  if (!still) {
    area.addEventListener("pointermove", move);
    area.addEventListener("pointerleave", leave);
  }

  return {
    setVisible(visible: boolean) {
      if (!still) renderer.setAnimationLoop(visible ? frame : null);
    },
    dispose() {
      renderer.setAnimationLoop(null);
      resize.disconnect();
      area.removeEventListener("pointermove", move);
      area.removeEventListener("pointerleave", leave);
      scene.traverse((o) => {
        if (!(o instanceof THREE.Mesh || o instanceof THREE.LineSegments || o instanceof THREE.Sprite)) return;
        o.geometry.dispose();
        const material = o.material as THREE.Material & { map?: THREE.Texture | null };
        material.map?.dispose();
        material.dispose();
      });
      environment.dispose();
      renderer.dispose();
    },
  };
}
