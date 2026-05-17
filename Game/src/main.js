import { createScene } from './scene/createScene.js';
import './style.css';

const canvas = document.getElementById('renderCanvas');

async function init() {
  try {
    await createScene(canvas);
    console.log('Jeu démarré');
  } catch (error) {
    console.error('Erreur au chargement :', error);
  }
}

init();