# 3D Narrative Adventure Game (Disco Elysium Style)

A web-based 3D point-and-click narrative game built with **Babylon.js** and **Vite**. The game features a fixed-camera perspective with high-quality interactive environments exported from Blender.

## 🚀 Current Project State

The project has a solid technical foundation focused on the bridge between 3D modeling and web interaction:

### Technical Features
* **Blender-to-Web Pipeline**: Automatic loading of `.glb` files with custom metadata extraction (labels, types, descriptions).
* **Fixed Camera System**: A custom `CameraSystem` that manages a steady cinematic view and smooth animated transitions (zooming) toward objects.
* **Interaction System**: 
    * **Highlighting**: Visual feedback when hovering over interactive objects.
    * **Raycasting**: Accurate detection of clicks on specific meshes.
    * **Metadata Integration**: The UI dynamically displays object information defined directly in Blender's Custom Properties.
* **Advanced Rendering**: Support for PBR (Physically Based Rendering) materials and a post-processing pipeline (Bloom, Contrast, Anti-aliasing).

### Core Logic
* **Object Differentiation**: The engine distinguishes between object types (e.g., `drawer`, `lamp`, `item`) to trigger specific behaviors.
* **Basic Mechanics**: Functional drawer opening animations and lamp toggling (emissive materials).

---

## 🛠 Tech Stack
* **Framework**: [Babylon.js](https://www.babylonjs.com/)
* **Bundler**: [Vite](https://vitejs.dev/)
* **Language**: JavaScript (ES6+)
* **Assets**: Blender (GLTF/GLB export)

---

## 📝 Roadmap & Work in Progress

The project is moving from a technical demo toward a full game experience. The next development phases include:

### 1. Narrative & Dialogues
* [ ] Implement a **branching dialogue system** (similar to Disco Elysium).
* [ ] Create a typewriter-style UI for text display.
* [ ] Integrate NPC interactions.

### 2. Visual Identity
* [ ] Implement **Painterly Shaders**: Shifting from clean 3D to a hand-painted aesthetic using Object-Space Normal Maps.
* [ ] Add grain and film-noir post-processing effects.

### 3. Gameplay Mechanics
* [ ] **Inventory System**: Ability to pick up, examine, and use items on other objects.
* [ ] **Complex Puzzles**: Chained animations (e.g., "Use key" -> "Turn key" -> "Open drawer").
* [ ] **Save System**: Persistence of world state using LocalStorage.

### 4. Audio
* [ ] Ambient soundscapes for immersive environments.
* [ ] Conditional SFX for object interactions (creaking wood, clicking metal).

---

## ⚙️ How to Run

1.  **Install dependencies**:
    ```bash
    npm install
    ```
2.  **Run in development mode**:
    ```bash
    npm run dev
    ```
3.  **Build for production**:
    ```bash
    npm run build
    ```

---

*Developed by [IWaiitingI](https://github.com/IWaiitingI)*
