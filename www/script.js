// ==========================================================
// Rubik's Cube 3D - Babylon.js
// ==========================================================

const canvas = document.getElementById("renderCanvas");
const engine = new BABYLON.Engine(canvas, true, { stencil: true, antialias: true, preserveDrawingBuffer: true }, true);

let scene, cubies = [];
let isAnimating = false;
const rotationQueue = [];
let clockwiseMode = true;

const COLORS = {
  red:    new BABYLON.Color4(0.80, 0.05, 0.05, 1),
  orange: new BABYLON.Color4(1.00, 0.50, 0.00, 1),
  blue:   new BABYLON.Color4(0.00, 0.30, 0.90, 1),
  green:  new BABYLON.Color4(0.00, 0.60, 0.15, 1),
  white:  new BABYLON.Color4(0.92, 0.92, 0.92, 1),
  yellow: new BABYLON.Color4(1.00, 0.85, 0.00, 1),
  black:  new BABYLON.Color4(0.03, 0.03, 0.03, 1)
};

// Faces: U(top,y=1,white) D(bottom,y=-1,yellow) R(x=1,blue) L(x=-1,green) F(z=1,red) B(z=-1,orange)
const FACE_AXIS = {
  U: { axis: "y", value: 1 },
  D: { axis: "y", value: -1 },
  R: { axis: "x", value: 1 },
  L: { axis: "x", value: -1 },
  F: { axis: "z", value: 1 },
  B: { axis: "z", value: -1 }
};

function createScene() {
  scene = new BABYLON.Scene(engine);
  scene.clearColor = new BABYLON.Color4(0.05, 0.05, 0.07, 1);

  const camera = new BABYLON.ArcRotateCamera(
    "camera", -Math.PI / 4, Math.PI / 3, 9, BABYLON.Vector3.Zero(), scene
  );
  camera.attachControl(canvas, true);
  camera.lowerRadiusLimit = 6;
  camera.upperRadiusLimit = 16;
  camera.wheelPrecision = 40;
  camera.pinchPrecision = 80;
  camera.panningSensibility = 0; // désactive le pan, uniquement rotation/zoom (mieux au doigt)
  camera.inertia = 0.85;

  const hemi = new BABYLON.HemisphericLight("hemi", new BABYLON.Vector3(0, 1, 0), scene);
  hemi.intensity = 0.85;
  const dir = new BABYLON.DirectionalLight("dir", new BABYLON.Vector3(-1, -2, -1), scene);
  dir.intensity = 0.45;
  const dir2 = new BABYLON.DirectionalLight("dir2", new BABYLON.Vector3(1, 1, 1), scene);
  dir2.intensity = 0.25;

  buildCube();

  return scene;
}

function buildCube() {
  cubies.forEach(c => c.mesh.dispose());
  cubies = [];

  const gap = 0.03;
  const size = 0.95;

  for (let x = -1; x <= 1; x++) {
    for (let y = -1; y <= 1; y++) {
      for (let z = -1; z <= 1; z++) {
        const faceColors = [];
        faceColors[0] = (z === 1)  ? COLORS.red    : COLORS.black; // front
        faceColors[1] = (z === -1) ? COLORS.orange : COLORS.black; // back
        faceColors[2] = (x === 1)  ? COLORS.blue   : COLORS.black; // right
        faceColors[3] = (x === -1) ? COLORS.green  : COLORS.black; // left
        faceColors[4] = (y === 1)  ? COLORS.white  : COLORS.black; // top
        faceColors[5] = (y === -1) ? COLORS.yellow : COLORS.black; // bottom

        const box = BABYLON.MeshBuilder.CreateBox(
          `cubie_${x}_${y}_${z}`,
          { size, faceColors },
          scene
        );
        box.position = new BABYLON.Vector3(x * (1 + gap), y * (1 + gap), z * (1 + gap));

        cubies.push({ mesh: box, x, y, z });
      }
    }
  }
}

function roundPos(v) {
  return new BABYLON.Vector3(Math.round(v.x * 100) / 100, Math.round(v.y * 100) / 100, Math.round(v.z * 100) / 100);
}

function rotateFace(face, dir, callback) {
  if (isAnimating) {
    rotationQueue.push([face, dir, callback]);
    return;
  }
  isAnimating = true;

  const { axis, value } = FACE_AXIS[face];
  const spacing = 1.03;
  const targetVal = value * spacing;

  const layerCubies = cubies.filter(c => Math.round(c.mesh.position[axis] / spacing) === value);

  const pivot = new BABYLON.TransformNode("pivot_" + face, scene);
  layerCubies.forEach(c => c.mesh.setParent(pivot));

  const angle = dir * Math.PI / 2;
  const frameRate = 60;
  const totalFrames = 12;

  const anim = new BABYLON.Animation(
    "rotAnim", "rotation." + axis, frameRate,
    BABYLON.Animation.ANIMATIONTYPE_FLOAT,
    BABYLON.Animation.ANIMATIONLOOPMODE_CONSTANT
  );
  anim.setKeys([{ frame: 0, value: 0 }, { frame: totalFrames, value: angle }]);
  const easing = new BABYLON.QuadraticEase();
  easing.setEasingMode(BABYLON.EasingFunction.EASINGMODE_EASEINOUT);
  anim.setEasingFunction(easing);
  pivot.animations = [anim];

  scene.beginAnimation(pivot, 0, totalFrames, false, 1.6, () => {
    layerCubies.forEach(c => {
      c.mesh.setParent(null);
      c.mesh.position = roundPos(c.mesh.position);
      c.x = Math.round(c.mesh.position.x / spacing);
      c.y = Math.round(c.mesh.position.y / spacing);
      c.z = Math.round(c.mesh.position.z / spacing);
    });
    pivot.dispose();
    isAnimating = false;
    if (callback) callback();

    if (rotationQueue.length) {
      const [f, d, cb] = rotationQueue.shift();
      rotateFace(f, d, cb);
    }
  });
}

function scramble(moves = 20) {
  const faces = Object.keys(FACE_AXIS);
  let i = 0;
  function next() {
    if (i >= moves) return;
    i++;
    const face = faces[Math.floor(Math.random() * faces.length)];
    const dir = Math.random() > 0.5 ? 1 : -1;
    rotateFace(face, dir, next);
  }
  next();
}

// ---------------- UI wiring ----------------
window.addEventListener("DOMContentLoaded", () => {
  scene = createScene();

  document.querySelectorAll(".face").forEach(btn => {
    btn.addEventListener("click", () => {
      const face = btn.dataset.face;
      rotateFace(face, clockwiseMode ? 1 : -1);
    });
  });

  const btnDir = document.getElementById("btnDir");
  btnDir.addEventListener("click", () => {
    clockwiseMode = !clockwiseMode;
    btnDir.textContent = clockwiseMode ? "↻ CW" : "↺ CCW";
  });

  document.getElementById("btnScramble").addEventListener("click", () => scramble(20));
  document.getElementById("btnReset").addEventListener("click", () => {
    rotationQueue.length = 0;
    buildCube();
  });

  engine.runRenderLoop(() => scene.render());
  window.addEventListener("resize", () => engine.resize());
});
