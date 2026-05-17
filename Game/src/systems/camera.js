import * as BABYLON from '@babylonjs/core';

/**
 * CameraSystem — plan fixe + zooms animés vers les objets.
 *
 * La caméra n'est JAMAIS contrôlable par l'utilisateur (pas de drag, pas de scroll).
 * Elle part d'un plan fixe défini dans restPosition et zoome vers les objets au clic.
 *
 * Pour ajuster le plan de base, modifie restPosition.
 */
export class CameraSystem {
  constructor(camera, scene) {
    this.camera = camera;
    this.scene  = scene;
    this.isAnimating = false;

    // ── Plan fixe de référence ────────────────────────────────────────────
    // Ajuste ces valeurs pour cadrer ton bureau comme tu le souhaites.
    // alpha : rotation horizontale (-PI/2 = face à la scène)
    // beta  : angle vertical (PI/3 = légèrement en hauteur)
    // radius: distance à la cible
    // target: point regardé
    this.restPosition = {
      alpha:  Math.PI,
      beta:   Math.PI / 3,
      radius: 8,
      target: new BABYLON.Vector3(0, 1, 0),
    };

    // Positionne la caméra immédiatement sur le plan fixe au démarrage
    this._applyInstant(this.restPosition);
  }

  // Anime vers un objet interactif
  zoomTo(target, durationMs = 700) {
    if (this.isAnimating) return;
    this._animate(target, durationMs);
  }

  // Retour au plan fixe
  zoomOut(durationMs = 500) {
    this._animate(this.restPosition, durationMs);
  }

  // ── Privé ─────────────────────────────────────────────────────────────────

  _applyInstant(pos) {
    this.camera.alpha  = pos.alpha;
    this.camera.beta   = pos.beta;
    this.camera.radius = pos.radius;
    this.camera.target = pos.target.clone();
  }

  _animate(target, durationMs) {
    this.isAnimating = true;

    const fps    = 60;
    const frames = Math.round((durationMs / 1000) * fps);
    const ease   = new BABYLON.CubicEase();
    ease.setEasingMode(BABYLON.EasingFunction.EASINGMODE_EASEINOUT);

    const startTarget = this.camera.target.clone();

    const anims = [
      this._makeAnim('alpha',    this.camera.alpha,    target.alpha,    frames, fps, ease),
      this._makeAnim('beta',     this.camera.beta,     target.beta,     frames, fps, ease),
      this._makeAnim('radius',   this.camera.radius,   target.radius,   frames, fps, ease),
      this._makeAnim('target.x', startTarget.x, target.target.x, frames, fps, ease),
      this._makeAnim('target.y', startTarget.y, target.target.y, frames, fps, ease),
      this._makeAnim('target.z', startTarget.z, target.target.z, frames, fps, ease),
    ];

    this.scene.beginDirectAnimation(
      this.camera, anims, 0, frames, false, 1,
      () => { this.isAnimating = false; }
    );
  }

  _makeAnim(property, from, to, frames, fps, ease) {
    const anim = new BABYLON.Animation(
      `cam_${property}`, property, fps,
      BABYLON.Animation.ANIMATIONTYPE_FLOAT,
      BABYLON.Animation.ANIMATIONLOOPMODE_CONSTANT
    );
    anim.setEasingFunction(ease);
    anim.setKeys([{ frame: 0, value: from }, { frame: frames, value: to }]);
    return anim;
  }
}