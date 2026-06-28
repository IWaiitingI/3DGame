import * as BABYLON from '@babylonjs/core';
import "@babylonjs/core/Materials/PBR/pbrMaterial";
import "@babylonjs/loaders/glTF";
import { OBJECTS_DATA } from '../data/objects-data.js';
import { CameraSystem } from '../systems/camera.js';
import { setupInteractions } from '../systems/interactions.js';

export async function createScene(canvas) {

  // ── Moteur + Scène ────────────────────────────────────────────────────────
  const engine = new BABYLON.Engine(canvas, true, {
    preserveDrawingBuffer: true,
    stencil: true,
  });

  const scene = new BABYLON.Scene(engine);
  scene.clearColor = new BABYLON.Color4(0.05, 0.05, 0.08, 1);

  // ── Caméra ────────────────────────────────────────────────────────────────
  // Le CameraSystem gère tout : plan fixe + zooms animés.
  const camera = new BABYLON.ArcRotateCamera(
    'mainCamera', -Math.PI, Math.PI / 3, 8,
    BABYLON.Vector3.Zero(), scene
  );
  // camera.attachControl() intentionnellement absent
  camera.attachControl()

  // ── Lumières de fallback ──────────────────────────────────────────────────
  const hemi = new BABYLON.HemisphericLight('hemi', new BABYLON.Vector3(0, 1, 0), scene);
  hemi.intensity = 0.6;
  const point = new BABYLON.PointLight('point', new BABYLON.Vector3(5, 10, 5), scene);
  point.intensity = 0.5;

  // ── Chargement GLB ────────────────────────────────────────────────────────
  try {
    const result = await BABYLON.SceneLoader.ImportMeshAsync("", "/", "scene.glb", scene);

    // ── Objets interactifs ────────────────────────────────────────────────
    const interactiveObjects = [];

  result.meshes.forEach(mesh => {
    const extras = _findExtrasInAncestors(mesh);
    
    // --- APPLICATION DU SHADER PEINTURE ---
    // On vérifie que le mesh a un matériau PBR (le standard glTF)
    if (mesh.material) {
      // FORCE BABYLON A LIRE LA NORMAL MAP EN OBJECT SPACE
      mesh.material.useObjectSpaceNormalMap = true;
    }

    if (!extras?.interactive) return;

    const key  = String(extras.interactive);
    const data = OBJECTS_DATA[key];

      if (!data) {
        console.warn(`Clé "${key}" (mesh: ${mesh.name}) absente de OBJECTS_DATA.`);
        return;
      }

      mesh.metadata = {
        interactive: true,
        type:        data.type,
        label:       data.label,
        description: data.description,
        isOpen:      false,
        // Le zoomTarget part toujours du même alpha/beta que le plan fixe,
        // seul le radius et la target changent → zoom droit devant, sans rotation.
        zoomTarget: {
          alpha:  Math.PI,
          beta:   Math.PI / 3.5,
          radius: data.zoomRadius ?? 4,
          target: mesh.getAbsolutePosition().clone(),
        },
      };

      interactiveObjects.push(mesh);
    });

    // ── Systèmes ──────────────────────────────────────────────────────────
    const cameraSystem = new CameraSystem(camera, scene);
    setupInteractions(scene, camera, cameraSystem, interactiveObjects);

    // ── Post-processing ────────────────────────────────────────────────────
    const pipeline = new BABYLON.DefaultRenderingPipeline("default", true, scene, [camera]);
    pipeline.samples = 4;
    pipeline.bloomEnabled    = true;
    pipeline.bloomThreshold  = 0.8;
    pipeline.bloomWeight     = 0.3;
    pipeline.imageProcessing.contrast = 1.2;

  } catch (err) {
    console.error("Erreur chargement GLB :", err);
    const box = BABYLON.MeshBuilder.CreateBox("errorBox", { size: 2 }, scene);
    const mat = new BABYLON.StandardMaterial("errorMat", scene);
    mat.diffuseColor = new BABYLON.Color3(1, 0, 0);
    box.material = mat;
  }

  engine.runRenderLoop(() => scene.render());
  window.addEventListener('resize', () => engine.resize());

  return { engine, scene };
}

function _findExtrasInAncestors(mesh) {
  let node = mesh;
  while (node) {
    const extras = node.metadata?.gltf?.extras;
    if (extras?.interactive) return extras;
    node = node.parent ?? null;
  }
  return null;
}