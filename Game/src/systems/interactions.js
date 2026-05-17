import * as BABYLON from '@babylonjs/core';

/**
 * setupInteractions — branche tous les événements souris sur la scène.
 */
export function setupInteractions(scene, camera, cameraSystem, interactiveObjects) {

  // ── Highlight layer (lueur au survol) ─────────────────────────────────────
  const highlight = new BABYLON.HighlightLayer('highlight', scene);
  highlight.innerGlow = false;
  highlight.outerGlow = true;

  // ── UI panel (info en bas de l'écran) ────────────────────────────────────
  const infoPanel = document.getElementById('info-panel');

  let hoveredMesh = null;
  let selectedMesh = null;
  let isZoomedIn = false;

  // ── Hover (Survol) ────────────────────────────────────────────────────────
  scene.onPointerObservable.add((pointerInfo) => {
    if (pointerInfo.type !== BABYLON.PointerEventTypes.POINTERMOVE) return;

    const hit = pointerInfo.pickInfo;
    const mesh = hit?.pickedMesh;
    const isInteractive = mesh?.metadata?.interactive;

    // Quitter le mesh précédent
    if (hoveredMesh && hoveredMesh !== mesh) {
      highlight.removeMesh(hoveredMesh);
      hoveredMesh = null;
      document.body.style.cursor = 'default';
      // Si on n'est pas en zoom, on cache l'info
      if (!isZoomedIn) hideInfo();
    }

    // Entrer sur un nouveau mesh interactif
    if (isInteractive && mesh !== hoveredMesh && mesh !== selectedMesh) {
      hoveredMesh = mesh;
      highlight.addMesh(mesh, new BABYLON.Color3(0.9, 0.75, 0.3)); // lueur dorée
      document.body.style.cursor = 'pointer';
      
      // Affiche uniquement le LABEL au survol (ex: "Vieux tiroir")
      if (!isZoomedIn) {
          showInfo(mesh.metadata.label || "Objet", ""); 
      }
    }
  });

  // ── Clic (Interaction) ────────────────────────────────────────────────────
  scene.onPointerObservable.add((pointerInfo) => {
    if (pointerInfo.type !== BABYLON.PointerEventTypes.POINTERPICK) return;

    const hit = pointerInfo.pickInfo;
    const mesh = hit?.pickedMesh;

    // Clic sur le vide ou objet non interactif → retour
    if (!mesh?.metadata?.interactive) {
      if (isZoomedIn) zoomOut();
      return;
    }

    // Clic sur un objet interactif
    if (selectedMesh) highlight.removeMesh(selectedMesh);
    selectedMesh = mesh;
    highlight.addMesh(mesh, new BABYLON.Color3(1, 0.5, 0.1)); // lueur orange sélection

    isZoomedIn = true;

    // ICI : On affiche le LABEL et la DESCRIPTION de Blender
    const label = mesh.metadata.label || "Objet";
    const description = mesh.metadata.description || "Aucune description disponible.";
    showInfo(label, description);

    if (mesh.metadata.zoomTarget) {
      cameraSystem.zoomTo(mesh.metadata.zoomTarget);
    }

    // Actions spécifiques selon le type d'objet (animations, etc.)
    handleObjectAction(mesh, scene);
  });

  // ── Touche Échap → retour ─────────────────────────────────────────────────
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isZoomedIn) zoomOut();
  });

  // ── Helpers UI ────────────────────────────────────────────────────────────
  
  /**
   * Met à jour le panneau d'information avec les données de Blender
   */
  function showInfo(label, description) {
    if (!infoPanel) return;
    
    // On formate l'affichage : Titre en gras + Description
    // Si pas de description (juste survol), on n'affiche que le label
    infoPanel.innerHTML = description 
        ? `<strong>${label}</strong><br/><span>${description}</span>` 
        : `<strong>${label}</strong>`;
        
    infoPanel.classList.add('visible');
  }

  function hideInfo() {
    if (!infoPanel) return;
    infoPanel.classList.remove('visible');
  }

  function zoomOut() {
    isZoomedIn = false;
    if (selectedMesh) {
      highlight.removeMesh(selectedMesh);
      selectedMesh = null;
    }
    hideInfo();
    cameraSystem.zoomOut();
  }
}

/**
 * Actions spécifiques selon le type d'objet.
 */
function handleObjectAction(mesh, scene) {
  const type = mesh.metadata.type;

  switch (type) {
    case 'drawer': {
      if (mesh.metadata.isOpen) return;
      mesh.metadata.isOpen = true;

      // Animation (On peut aussi déclencher une animation exportée de Blender ici)
      const anim = new BABYLON.Animation(
        'drawerOpen', 'position.x', 60,
        BABYLON.Animation.ANIMATIONTYPE_FLOAT,
        BABYLON.Animation.ANIMATIONLOOPMODE_CONSTANT
      );
      anim.setKeys([
        { frame: 0,  value: mesh.position.x },
        { frame: 40, value: mesh.position.x + 0.5 },
      ]);
      scene.beginDirectAnimation(mesh, [anim], 0, 40, false);
      break;
    }

    case 'lamp': {
      const mat = mesh.material;
      if (mat && mat.emissiveColor) {
        const isOn = mat.emissiveColor.r > 0.05;
        mat.emissiveColor = isOn
          ? new BABYLON.Color3(0, 0, 0)
          : new BABYLON.Color3(0.4, 0.32, 0.1);
      }
      break;
    }

    // Ajoute tes nouveaux types ici (ex: 'book', 'painting')
    default:
      console.log(`Interaction avec un objet de type: ${type}`);
      break;
  }
}