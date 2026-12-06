import {
  AmbientLight, BufferAttribute, BufferGeometry, CircleGeometry, Color, CylinderGeometry,
  DirectionalLight, Group, MathUtils, Mesh, MeshBasicMaterial, MeshToonMaterial, RingGeometry,
  Shape, ShapeGeometry, SphereGeometry, Vector3,
} from 'three';
import { clockMouthPoses, restViseme } from './clockVisemes.js';

const inkColor = '#2c160f';
const creamColor = '#fff3d4';
const FRONT = 0.17;
const SEGMENTS = 16;

function pulse(time, start, duration) {
  const phase = MathUtils.clamp((time - start) / duration, 0, 1);
  return 4 * phase * (1 - phase);
}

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
  const laughEye = shapeMesh(parent, palette.ink, (shape) => {
    shape.moveTo(-.175, -.035);
    shape.quadraticCurveTo(-.018, .215, .173, -.019);
    shape.quadraticCurveTo(.192, -.063, .148, -.051);
    shape.quadraticCurveTo(-.019, .117, -.146, -.059);
    shape.quadraticCurveTo(-.18, -.077, -.175, -.035);
  }, FRONT + .018);
  laughEye.position.set(side * .32, .19, FRONT + .018);
  laughEye.rotation.z = -side * .12;
  const brow = mark(parent, palette.ink, side * 0.331, height + 0.268, FRONT + 0.014, 1.37, 0.044, 0.177);
  return { eye, laughEye, pupil, brow, browY: brow.position.y, side };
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

    const width = shape.width * 1.16;
    const opening = shape.opening * 1.36;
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
  const pivot = new Group();
  scene.add(pivot);
  pivot.add(body);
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
  const sheen = new MeshBasicMaterial({ color: '#ffd193', transparent: true, opacity: 0.52, depthWrite: false });
  mesh(disc, new RingGeometry(0.879, 0.913, 24, 1, Math.PI * 0.69, Math.PI * 0.3), sheen, 0, 0, 0.139);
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
  const smirk = shapeMesh(disc, palette.ink, (shape) => {
    shape.moveTo(-0.193, -0.315);
    shape.quadraticCurveTo(0.066, -0.415, 0.206, -0.26);
    shape.bezierCurveTo(0.19, -0.43, -0.075, -0.457, -0.193, -0.315);
  }, FRONT + 0.033);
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

  const target = { tilt: 0, turn: 0, lift: 0, mouth: 0.72, wave: 0, point: 0, think: 0, listen: 0, celebrate: 0, happy: 0, fly: 0, shy: 0, ticklish: 0, grumpy: 0, present: 0, peek: 0, alert: 0, bow: 0 };
  const current = { ...target };
  const aim = new Vector3();
  let previousPose;
  let poseStarted = 0;

  function update(time, dt, pose, pointer, reducedMotion, viseme, faceScreen, turnAngle = 0) {
    const { clamp, damp } = MathUtils;
    const moving = !reducedMotion;
    const beat = moving ? time : 0;
    if (pose !== previousPose) {
      poseStarted = time;
      previousPose = pose;
    }
    const age = time - poseStarted;
    const greeting = pose === 'greet' || pose === 'wave';
    const takeoff = greeting ? (pose === 'wave' ? .63 : .76) : .16;
    const hopping = moving && (greeting || pose === 'celebrate' || pose === 'ticklish');
    const airtime = pose === 'wave' ? .31 : .46;
    const hop = hopping ? pulse(age, takeoff, airtime) : 0;
    const crouch = hopping ? pulse(age, takeoff - .14, .14) : 0;
    const landing = hopping ? pulse(age, takeoff + airtime, .19) : 0;
    const bounce = moving && pose === 'ticklish' ? pulse(age, .76, .32) : 0;
    const sidelong = moving && greeting && !faceScreen ? pulse(age, 2.25, 1.1) : 0;
    const talking = moving && (pose === 'speaking' || pose === 'talk');
    const gazeX = reducedMotion ? 0 : pointer.x;
    const gazeY = reducedMotion ? 0 : pointer.y;
    target.wave = greeting ? .3 + (moving ? .7 * pulse(age, .62, 1.45) : .3) : 0;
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
    target.happy = Number(pose === 'happy');
    target.celebrate = Number(pose === 'celebrate' || target.happy);
    target.tilt = gazeX * -.1 + target.listen * .19 - target.think * .15 + target.shy * .13 + target.peek * .17 - sidelong * .12;
    target.turn = .11 + gazeX * .32 - target.point * .23 + target.shy * .28 + sidelong * .16 + target.present * .13;
    target.lift = Math.sin(beat * 2.4) * 0.034;
    target.mouth = 0.67 + target.celebrate * 0.46 - target.think * 0.29;
    for (const key of Object.keys(current)) current[key] = moving ? damp(current[key], target[key], 13, dt) : target[key];

    const jump = hop * .25 + bounce * .13;
    const squash = crouch * .065 + landing * .078;
    pivot.rotation.y = turnAngle;
    body.position.y = current.lift + jump - squash * .8 + current.fly * Math.sin(beat * 5) * .045 - current.bow * .14;
    body.scale.set(1 + squash * .66, 1 - squash + hop * .045, 1);
    body.rotation.set(-gazeY * .08 + current.shy * .08 + current.bow * .56, current.turn, current.tilt + hop * .09 + current.ticklish * Math.sin(beat * 13) * .12);
    const breathe = Math.sin(beat * 2.4) * 0.014;
    disc.scale.set(1 - breathe, 1 + breathe, 1);

    const blinkTime = (beat + 2.2) % 4.5;
    const blink = moving ? Math.min(1, Math.abs(blinkTime - 4.22) / 0.128) : 1;
    const wink = moving ? pulse(age, .2, .24) * current.peek : 0;
    const widened = clamp(current.alert + hop * .85 + current.celebrate * .18 + current.present * .18, 0, 1);
    const skeptical = clamp(current.think * .7 + current.peek * .45 + sidelong, 0, 1);
    const aimX = faceScreen ? 0 : clamp(gazeX * .054 - current.point * .039 + current.present * .052 + sidelong * .058, -.073, .073);
    const aimY = faceScreen ? 0 : clamp(gazeY * .047 + current.think * .053 + widened * .022, -.047, .07);
    aim.x = damp(aim.x, aimX, 10, dt);
    aim.y = damp(aim.y, aimY, 10, dt);
    const laughing = current.ticklish > .5;
    eyes.forEach(({ eye, laughEye, pupil, brow, browY, side }) => {
      const left = side < 0;
      const cheer = moving ? pulse(age, 0, .65) : 0;
      const squint = (left ? .4 : .65) * skeptical + current.grumpy * .3 + current.bow * .7
        + current.happy * (.24 + .61 * cheer) + (left ? 0 : wink * .95);
      eye.visible = !laughing;
      laughEye.visible = laughing;
      eye.scale.y = Math.max(.065, blink * (1 - squint + widened * .24 + current.listen * .08));
      pupil.position.set(aim.x, aim.y, 0);
      pupil.scale.setScalar(1 - widened * .16);
      brow.position.y = browY + current.listen * .046 + widened * .09 + current.happy * .036
        + (left ? -.048 : .078) * skeptical - current.grumpy * .092;
      brow.rotation.z = 1.37 + side * (current.grumpy * .41 - widened * .11)
        + (left ? -.14 : .22) * skeptical;
    });
    const spokenMouth = laughing ? null : viseme;
    speechMouth(spokenMouth, dt);
    frown.visible = spokenMouth === null && current.grumpy > 0.48;
    mouth.scale.set(1 - .42 * current.think - .12 * current.shy + .19 * current.happy + .31 * current.ticklish,
      current.mouth + .9 * current.ticklish + .34 * current.happy, 1);
    const openMouth = widened > .65;
    smirk.visible = viseme === null && skeptical > .52 && !openMouth && !frown.visible;
    curiousMouth.visible = viseme === null && openMouth && !frown.visible;
    mouth.visible = laughing || (viseme === null && !openMouth && !frown.visible && !smirk.visible);

    for (const limb of sides) {
      const { side, arm, leg, boot, hand, fingers } = limb;
      const left = side < 0;
      const wave = left ? current.wave : 0;
      const point = left ? current.point : 0;
      const think = left ? 0 : current.think;
      const present = left ? current.present : 0;
      const swing = moving ? Math.sin(beat * 3 + side) * .045 : 0;
      const waveAngle = moving ? Math.sin(age * 12) * .53 : 0;
      const openPalm = (talking ? pulse(age, left ? 1.35 : .35, 1.05) * .73 : 0)
        + (greeting && !left ? hop * .64 + sidelong * .65 : 0);
      const reach = wave * .18 + point * .31 + current.celebrate * .22 + current.fly * .29 + present * .26 + openPalm * .19;
      const ticklish = current.ticklish;
      const reachX = Math.min(1.37, 1.04 + swing + reach - .62 * think - current.shy * .48 - current.grumpy * .64 - current.bow * .68);
      const reachY = -.56 + wave * 1.17 + point * .64 + think * .36 + current.celebrate * .91 + current.fly * .52
        + current.grumpy * (left ? .24 : .32) + present * .77 + current.bow * .2 + openPalm * .68 + hop * .13;
      const x = side * MathUtils.lerp(reachX, 1.31, ticklish);
      const y = MathUtils.lerp(reachY, left ? .27 : .42, ticklish);
      const elbowX = MathUtils.lerp(1.18 + reach - think * .15, 1.12, ticklish);
      const elbowY = MathUtils.lerp(-.71 + point * .68 + current.fly * .35, -.14, ticklish);
      arm([side * .84, -.31], [side * elbowX, elbowY], [x, y]);
      hand.position.set(x, y, think * 0.22 + 0.074 + current.grumpy * 0.12 + current.ticklish * 0.12);
      const wristAngle = -2.45 + wave * (2.52 + waveAngle) + point * 1.29 + think * 2.56 + current.celebrate * 2.65 + current.fly * 1.05 + current.shy * 2.15 + current.grumpy * 1.73 + present * 1.84 + current.bow * 1.28 + openPalm * 2.05;
      hand.rotation.z = side * MathUtils.lerp(wristAngle, left ? -.64 : -.48, ticklish);
      hand.rotation.y = side * (openPalm * .29 + wave * waveAngle * .21);
      hand.scale.x = -side;
      fingers[0].scale.y = 1 + point * 0.26;
      fingers[1].scale.y = 1 - point * 0.53;
      fingers[2].scale.y = 1 - point * 0.59;

      const hipX = side * .25;
      const hipY = -.81;
      const angle = .14 + swing * 2 + current.celebrate * .28 + current.fly * (left ? -.23 : .32) + hop * .24;
      const footX = hipX + side * .576 * Math.sin(angle);
      const footY = hipY - .576 * Math.cos(angle);
      leg([hipX, hipY], [(hipX + footX) / 2, (hipY + footY) / 2], [footX, footY]);
      boot.position.set(footX, footY, 0.076);
      boot.rotation.z = side * (swing - current.celebrate * .25 + current.fly * .26 - hop * (left ? .2 : .38));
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
