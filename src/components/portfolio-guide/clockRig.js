import {
  AmbientLight, BufferAttribute, BufferGeometry, CircleGeometry, Color, CylinderGeometry,
  DirectionalLight, Group, MathUtils, Mesh, MeshBasicMaterial, MeshToonMaterial,
  Shape, ShapeGeometry, SphereGeometry, Vector3,
} from 'three';
import { clockMouthPoses, restViseme } from './clockVisemes.js';

const inkColor = '#2c160f';
const creamColor = '#fff3d4';
const FRONT = 0.17;
const SEGMENTS = 16;

function mesh(parent, geometry, material, x = 0, y = 0, z = 0) {
  const object = new Mesh(geometry, material);
  object.position.set(x, y, z);
  parent.add(object);
  return object;
}

function shapeMesh(parent, material, draw, z = FRONT) {
  const shape = new Shape();
  draw(shape);
  return mesh(parent, new ShapeGeometry(shape, 20), material, 0, 0, z);
}

function mark(parent, material, x, y, radius, angle, width, length) {
  const tick = mesh(parent, capsuleShape(width, length), material, x, y, radius);
  tick.rotation.z = angle;
  return tick;
}

function capsuleShape(width, height) {
  const radius = width / 2;
  const half = Math.max(0, height / 2 - radius);
  const shape = new Shape();
  shape.absarc(0, half, radius, 0, Math.PI, false);
  shape.absarc(0, -half, radius, Math.PI, Math.PI * 2, false);
  return new ShapeGeometry(shape, 6);
}

function hose(parent, outline, fill, thickness) {
  const geometry = new BufferGeometry();
  const positions = new Float32Array((SEGMENTS + 1) * 6);
  const faces = [];
  for (let index = 0; index < SEGMENTS * 2; index += 2) {
    faces.push(index, index + 2, index + 1, index + 1, index + 2, index + 3);
  }
  geometry.setAttribute('position', new BufferAttribute(positions, 3));
  geometry.setIndex(faces);
  const outer = mesh(parent, geometry, outline);
  outer.frustumCulled = false;
  const inner = mesh(parent, geometry, fill, 0, 0, 0.004);
  inner.frustumCulled = false;
  const fillGeometry = geometry.clone();
  inner.geometry = fillGeometry;

  return (start, bend, end) => {
    for (let segment = 0; segment <= SEGMENTS; segment += 1) {
      const t = segment / SEGMENTS;
      const s = 1 - t;
      const x = s * s * start[0] + 2 * s * t * bend[0] + t * t * end[0];
      const y = s * s * start[1] + 2 * s * t * bend[1] + t * t * end[1];
      const dx = s * (bend[0] - start[0]) + t * (end[0] - bend[0]);
      const dy = s * (bend[1] - start[1]) + t * (end[1] - bend[1]);
      const scale = thickness / (Math.hypot(dx, dy) || 1);
      const z = s * -0.025 + t * 0.06;
      const offset = segment * 6;
      positions.set([x + dy * scale, y - dx * scale, z, x - dy * scale, y + dx * scale, z], offset);
      fillGeometry.attributes.position.array.set([
        x + dy * scale * 0.64, y - dx * scale * 0.64, z,
        x - dy * scale * 0.64, y + dx * scale * 0.64, z,
      ], offset);
    }
    geometry.attributes.position.needsUpdate = true;
    fillGeometry.attributes.position.needsUpdate = true;
  };
}

function makeHand(parent, ball, palette) {
  const hand = new Group();
  parent.add(hand);
  const part = (x, y, width, length, angle = 0) => {
    const piece = new Group();
    piece.position.set(x, y, 0);
    piece.rotation.z = angle;
    hand.add(piece);
    mesh(piece, ball, palette.ink).scale.set(width + 0.012, length + 0.012, 0.052);
    mesh(piece, ball, palette.glove, 0, 0, 0.008).scale.set(width, length, 0.052);
    return piece;
  };
  part(0, 0.055, 0.098, 0.102);
  part(-0.078, 0.046, 0.041, 0.075, 0.62);
  const fingers = [
    part(-0.055, 0.12, 0.033, 0.1, 0.13),
    part(0.005, 0.12, 0.033, 0.111, -0.02),
    part(0.06, 0.109, 0.031, 0.094, -0.23),
  ];
  mesh(hand, ball, palette.ink, 0, -0.029, 0.011).scale.set(0.082, 0.038, 0.05);
  mesh(hand, ball, palette.lightOrange, 0, -0.027, 0.027).scale.set(0.07, 0.025, 0.047);

  return { hand, fingers };
}

function makeBoot(parent, ball, palette, side) {
  const boot = new Group();
  boot.scale.x = side;
  parent.add(boot);
  mesh(boot, ball, palette.ink, 0.034, -0.066, 0.003).scale.set(0.188, 0.057, 0.121);
  mesh(boot, ball, palette.orange, 0.048, -0.02, 0.014).scale.set(0.168, 0.084, 0.111);
  mesh(boot, ball, palette.orange, -0.047, 0.037, 0.014).scale.set(0.085, 0.097, 0.09);
  mesh(boot, ball, palette.glove, 0.115, -0.028, 0.041).scale.set(0.1, 0.055, 0.09);
  return boot;
}

function makeEye(parent, ball, palette, side) {
  const eye = new Group();
  eye.position.set(side * 0.316, 0.176, FRONT);
  eye.rotation.z = side * -0.1;
  parent.add(eye);
  const height = side === -1 ? 0.334 : 0.293;
  mesh(eye, ball, palette.ink).scale.set(0.212, height + 0.018, 0.051);
  mesh(eye, ball, palette.cream, 0, 0, 0.018).scale.set(0.192, height, 0.048);
  const pupil = new Group();
  eye.add(pupil);
  mesh(pupil, ball, palette.ink, 0, -0.035, 0.062).scale.set(0.097, 0.188, 0.031);
  mesh(pupil, ball, palette.cream, 0.037, 0.036, 0.089).scale.set(0.039, 0.055, 0.009);
  const brow = mark(parent, palette.ink, side * 0.331, height + 0.268, FRONT + 0.014, 1.37, 0.044, 0.177);
  return { eye, pupil, brow, browY: brow.position.y };
}

function drawMouth(parent, ink, cream, coral) {
  const mouth = new Group();
  mouth.position.set(0, -0.294, FRONT + 0.032);
  parent.add(mouth);
  shapeMesh(mouth, ink, (shape) => {
    shape.moveTo(-0.267, 0.055);
    shape.quadraticCurveTo(-0.028, -0.047, 0.243, 0.073);
    shape.bezierCurveTo(0.179, -0.224, -0.208, -0.202, -0.267, 0.055);
  }, 0);
  shapeMesh(mouth, cream, (shape) => {
    shape.moveTo(-0.198, 0.021);
    shape.quadraticCurveTo(-0.025, -0.053, 0.188, 0.029);
    shape.bezierCurveTo(0.114, -0.09, -0.145, -0.089, -0.198, 0.021);
  }, 0.006);
  shapeMesh(mouth, coral, (shape) => {
    shape.moveTo(-0.067, -0.125);
    shape.bezierCurveTo(-0.032, -0.072, 0.094, -0.087, 0.096, -0.115);
    shape.quadraticCurveTo(0.025, -0.151, -0.067, -0.125);
  }, 0.006);
  return mouth;
}

function createSpeechMouth(parent, palette) {
  const group = new Group();
  group.name = 'Speech mouth';
  group.position.set(0, -0.34, FRONT + 0.037);
  parent.add(group);

  const disc = new CircleGeometry(1, 32);
  const lips = mesh(group, disc, palette.ink);
  const teeth = mesh(group, disc, palette.cream, 0, 0, 0.004);
  const tongue = mesh(group, disc, palette.coral, 0, 0, 0.006);
  const shape = { ...clockMouthPoses[restViseme] };

  return (viseme, dt) => {
    group.visible = viseme !== null;
    const target = clockMouthPoses[viseme ?? restViseme];
    const response = target.opening < shape.opening ? 72 : 47;
    shape.width = MathUtils.damp(shape.width, target.width, response, dt);
    shape.opening = MathUtils.damp(shape.opening, target.opening, response, dt);
    shape.teeth = MathUtils.damp(shape.teeth, target.teeth, response, dt);
    shape.tongue = MathUtils.damp(shape.tongue, target.tongue, response, dt);
    if (!group.visible) return;

    const { width, opening } = shape;
    lips.scale.set(width, opening, 1);
    teeth.visible = shape.teeth > 0.055;
    teeth.position.y = opening * 0.39;
    teeth.scale.set(width * (0.5 + shape.teeth * 0.26), opening * shape.teeth * 0.37, 1);
    tongue.visible = shape.tongue > 0.055;
    tongue.position.y = -opening * (0.47 - shape.tongue * 0.18);
    tongue.scale.set(width * 0.49, opening * shape.tongue * 0.46, 1);
  };
}

export function createClockRig(scene, brandColor) {
  const basic = (color) => new MeshBasicMaterial({ color });
  const toon = (color) => new MeshToonMaterial({ color });
  const palette = {
    ink: basic(inkColor),
    face: basic(brandColor),
    orange: toon(brandColor),
    lightOrange: basic('#ffab60'),
    cream: basic(creamColor),
    glove: toon('#fff0d7'),
    coral: basic('#df624c'),
  };
  const disc = new Group();
  const body = new Group();
  scene.add(body);
  body.add(disc);

  const glow = new AmbientLight(0xffffff, 2.15);
  const key = new DirectionalLight(0xffe1ba, 1.9);
  key.position.set(-3, 4, 6);
  scene.add(glow, key);

  const sideColor = new Color(brandColor).lerp(new Color(inkColor), 0.35);
  const rim = mesh(disc, new CylinderGeometry(0.982, 0.982, 0.19, 56), toon(sideColor), 0, 0, -0.017);
  rim.rotation.x = Math.PI / 2;
  const bevel = mesh(disc, new CylinderGeometry(0.968, 1.0, 0.078, 56), toon(brandColor), 0, 0, 0.075);
  bevel.rotation.x = Math.PI / 2;
  mesh(disc, new CircleGeometry(0.975, 64), palette.ink, 0, 0, 0.117);
  mesh(disc, new CircleGeometry(0.942, 64), palette.face, 0, 0, 0.131);
  mesh(disc, new CircleGeometry(0.965, 56), palette.ink, 0, 0, -0.12).rotation.y = Math.PI;

  for (let hour = 0; hour < 12; hour += 1) {
    const angle = hour * Math.PI / 6;
    const major = hour % 3 === 0;
    mark(disc, palette.ink, -Math.sin(angle) * 0.795, Math.cos(angle) * 0.795, 0.14, angle,
      major ? 0.056 : 0.023, major ? 0.184 : 0.109);
  }

  const ball = new SphereGeometry(1, 16, 10);
  const eyes = [-1, 1].map((side) => makeEye(disc, ball, palette, side));
  mesh(disc, ball, palette.ink, 0, -0.036, FRONT).scale.set(0.066, 0.052, 0.028);
  for (const side of [-1, 1]) {
    mesh(disc, ball, palette.coral, side * 0.473, -0.206, FRONT - 0.019).scale.set(0.077, 0.039, 0.012);
    mark(disc, palette.lightOrange, side * 0.507, -0.19, FRONT - 0.005, -0.69, 0.012, 0.048);
  }
  const mouth = drawMouth(disc, palette.ink, palette.cream, palette.coral);
  const speechMouth = createSpeechMouth(disc, palette);
  const curiousMouth = mesh(disc, ball, palette.ink, 0, -0.353, FRONT + 0.026);
  curiousMouth.scale.set(0.089, 0.089, 0.019);
  mesh(curiousMouth, ball, palette.coral, 0, -0.38, 0.7).scale.set(0.67, 0.3, 0.47);
  const frown = shapeMesh(disc, palette.ink, (shape) => {
    shape.moveTo(-0.165, -0.361);
    shape.quadraticCurveTo(0.025, -0.179, 0.179, -0.364);
    shape.quadraticCurveTo(0.013, -0.268, -0.165, -0.361);
  }, FRONT + 0.024);
  const sides = [-1, 1].map((side) => ({
    side,
    arm: hose(body, palette.ink, palette.face, 0.058),
    leg: hose(body, palette.ink, palette.lightOrange, 0.039),
    boot: makeBoot(body, ball, palette, side),
    ...makeHand(body, ball, palette),
  }));

  const target = { tilt: 0, turn: 0, lift: 0, mouth: 0.72, wave: 0, point: 0, think: 0, listen: 0, celebrate: 0, perch: 0, fly: 0, shy: 0, ticklish: 0, grumpy: 0, present: 0, peek: 0, alert: 0, bow: 0 };
  const current = { ...target };
  const aim = new Vector3();

  function update(time, dt, pose, pointer, reducedMotion, viseme, deviceSpeaking) {
    const { clamp, damp } = MathUtils;
    const moving = !reducedMotion;
    const beat = moving ? time : 0;
    const speech = deviceSpeaking && viseme === null && moving;
    const gazeX = reducedMotion ? 0 : pointer.x;
    const gazeY = reducedMotion ? 0 : pointer.y;
    target.wave = Number(pose === 'wave' || pose === 'greet');
    target.perch = Number(pose === 'greet');
    target.fly = Number(pose === 'fly' || pose === 'dash');
    target.alert = Number(pose === 'dash');
    target.peek = Number(pose === 'peek');
    target.present = Number(pose === 'present');
    target.bow = Number(pose === 'bow');
    target.shy = Number(pose === 'shy');
    target.ticklish = Number(pose === 'ticklish');
    target.grumpy = Number(pose === 'grumpy');
    target.point = Number(pose === 'point');
    target.think = Number(pose === 'think');
    target.listen = Number(pose === 'listen');
    target.celebrate = Number(pose === 'celebrate');
    target.tilt = gazeX * -0.1 + target.listen * 0.19 - target.think * 0.15 + target.shy * 0.13 + target.peek * 0.17;
    target.turn = 0.11 + gazeX * 0.32 - target.point * 0.23 + target.shy * 0.28;
    target.lift = Math.sin(beat * 2.4) * 0.034;
    target.mouth = speech ? (moving ? 0.4 + 0.66 * Math.abs(Math.sin(beat * 11) * Math.cos(beat * 3.3)) : 0.92) : 0.67 + target.celebrate * 0.46 - target.think * 0.29;
    for (const key of Object.keys(current)) current[key] = moving ? damp(current[key], target[key], 13, dt) : target[key];

    const jump = moving ? (current.celebrate * 0.13 + current.ticklish * 0.12) * Math.abs(Math.sin(beat * 8)) : 0;
    body.position.y = current.lift + jump + current.fly * Math.sin(beat * 5) * 0.045 - current.bow * 0.14;
    body.rotation.set(-gazeY * 0.08 + current.shy * 0.08 + current.bow * 0.56, current.turn, current.tilt + current.ticklish * Math.sin(beat * 13) * 0.12);
    const breathe = Math.sin(beat * 2.4) * 0.014;
    disc.scale.set(1 - breathe, 1 + breathe, 1);

    const blinkTime = (beat + 2.2) % 4.5;
    const blink = moving ? Math.min(1, Math.abs(blinkTime - 4.22) / 0.128) : 1;
    const wink = moving ? Math.max(0, Math.sin(beat * 2.7)) ** 14 : 0;
    aim.x = damp(aim.x, clamp(gazeX * 0.054 - current.point * 0.039, -0.073, 0.067), 10, dt);
    aim.y = damp(aim.y, clamp(gazeY * 0.047 + current.think * 0.053, -0.047, 0.07), 10, dt);
    eyes.forEach(({ eye, pupil, brow, browY }, index) => {
      const squint = (index ? 0.11 : 0.25) * current.think + current.ticklish * 0.85 + current.grumpy * 0.29 + current.bow * 0.7 + (index ? current.peek * wink * 0.89 : 0);
      eye.scale.y = Math.max(0.065, blink * (1 - squint + current.alert * 0.21 + current.listen * (index ? 0.02 : 0.08)));
      pupil.position.set(aim.x, aim.y, 0);
      brow.position.y = browY + 0.049 * current.listen + (index ? 0.058 : -0.031) * current.think - current.grumpy * 0.1 + current.alert * 0.08 + (index ? 0 : current.peek * 0.035);
      brow.rotation.z = 1.37 + (index ? 0.2 : -0.2) * current.think + (index ? -0.45 : 0.44) * current.grumpy;
    });
    speechMouth(viseme, dt);
    frown.visible = viseme === null && current.grumpy > 0.48;
    mouth.scale.set(1 - 0.42 * current.think - 0.12 * current.shy, current.mouth + 0.38 * current.ticklish, 1);
    const openMouth = current.think > 0.62 || current.alert > 0.48;
    curiousMouth.visible = viseme === null && openMouth && !frown.visible;
    mouth.visible = viseme === null && !openMouth && !frown.visible;

    for (const limb of sides) {
      const { side, arm, leg, boot, hand, fingers } = limb;
      const left = side < 0;
      const wave = left ? current.wave : 0;
      const point = left ? current.point : 0;
      const think = left ? 0 : current.think;
      const present = left ? current.present : 0;
      const swing = Math.sin(beat * 3 + side) * 0.045;
      const waveAngle = moving ? Math.sin(beat * 9) * 0.35 : 0;
      const reach = wave * 0.18 + point * 0.35 + current.celebrate * 0.22 + current.fly * 0.29 + present * 0.31;
      const x = side * (1.04 + swing + reach - 0.62 * think - current.shy * 0.48 - current.ticklish * 0.53 - current.grumpy * 0.64 - current.bow * 0.68);
      const y = -0.56 + wave * 1.13 + point * 0.64 + think * 0.36 + current.celebrate * 0.91 + current.fly * 0.52 + current.ticklish * 0.18 + current.grumpy * (left ? 0.24 : 0.32) + present * 0.72 + current.bow * 0.2;
      arm([side * 0.84, -0.31], [side * (1.18 + reach - think * 0.15), -0.71 + point * 0.68 + current.fly * 0.35], [x, y]);
      hand.position.set(x, y, think * 0.22 + 0.074 + current.grumpy * 0.12 + current.ticklish * 0.12);
      hand.rotation.z = side * (-2.45 + wave * (2.52 + waveAngle) + point * 1.29 + think * 2.56 + current.celebrate * 2.65 + current.fly * 1.05 + current.shy * 2.15 + current.ticklish * 1.37 + current.grumpy * 1.73 + present * 1.84 + current.bow * 1.28);
      hand.scale.x = -side;
      fingers[0].scale.y = 1 + point * 0.26;
      fingers[1].scale.y = 1 - point * 0.53;
      fingers[2].scale.y = 1 - point * 0.59;

      const footX = side * (0.33 + swing + current.celebrate * 0.16 + current.perch * 0.11);
      const footY = -1.38 - jump * 0.34 + (left ? 0.054 * current.listen : 0) + current.perch * 0.32 + current.fly * (left ? 0.17 : 0.38);
      leg([side * 0.25, -0.81], [side * (0.24 + swing * 0.9), -1.1], [footX, footY]);
      boot.position.set(footX, footY, 0.076);
      boot.rotation.z = side * (swing - current.celebrate * 0.25 + current.perch * 0.18 + current.fly * 0.26);
    }
  }

  function dispose() {
    const geometries = new Set();
    const materials = new Set();
    body.traverse((object) => {
      if (object.isMesh) {
        geometries.add(object.geometry);
        materials.add(object.material);
      }
    });
    geometries.forEach((geometry) => geometry.dispose());
    materials.forEach((material) => material.dispose());
  }

  return { update, dispose };
}
