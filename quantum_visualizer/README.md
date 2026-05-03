# 🌌 QuantumQuest

> Stop reading textbooks. Master quantum computing through an immersive, story-driven game with interactive 3D simulations and gamified challenges.

**QuantumQuest** is a production-ready, highly interactive educational platform designed to make the abstract mathematics of Quantum Computing visually intuitive and deeply engaging. Powered by Next.js, Three.js, WebXR, and an IBM Qiskit backend.

---

## 🚀 Features (The "Wow" Factor)

### 🗺️ Gamified RPG Learning Framework
- **Story-Driven Curriculum**: Play as an Operator recruited by Q-Corp to save the multiverse from quantum decoherence across a 6-chapter branching narrative.
- **Persistent Progression**: Track your XP, Ranks, and Stars in local storage as you solve puzzles and complete challenges.
- **Interactive Concept Explainers**: Cinematic typewriter text paired with inline interactive 3D elements.

### 🌐 Standalone Immersive Simulations
We moved beyond simple 2D circuits and built dedicated, high-fidelity visualizers:
- **Interfering Waves Metaphor**: Visually bridges the gap between quantum amplitudes and classical waves. See real and imaginary sine waves interfere in real-time as you apply gates, and watch them collapse upon measurement.
- **Living Bloch Sphere**: A glowing, translucent 3D sphere rendered in Three.js that smoothly interpolates state vectors.
- **Grover's Search Maze**: An animated, step-by-step visualizer demonstrating Amplitude Amplification (Oracle phase + Diffusion phase) on an N-room grid.
- **WebXR AR/VR Support**: Step inside the math. Place the Bloch Sphere in your physical living room using smartphone AR, or interact fully in VR. Grab the sphere to rotate it and apply gates using your controllers.

### ⚡ Advanced Quantum Playground
- A drag-and-drop circuit builder that connects to a live FastAPI Python backend.
- Simulates real statevectors and calculates true probabilities using IBM's Qiskit.

---

## 🛠️ Tech Stack

**Frontend:**
- [Next.js 14](https://nextjs.org/) (App Router, Turbopack)
- [React Three Fiber](https://docs.pmnd.rs/react-three-fiber) & [Drei](https://github.com/pmndrs/drei) (3D Rendering)
- [@react-three/xr](https://github.com/pmndrs/react-xr) (WebXR AR/VR integration)
- [Framer Motion](https://www.framer.com/motion/) (Cinematic animations)
- [Tailwind CSS](https://tailwindcss.com/) (Retro-futuristic styling)

**Backend:**
- [FastAPI](https://fastapi.tiangolo.com/) (High-performance Python API)
- [Qiskit](https://qiskit.org/) (IBM's Quantum SDK for real statevector simulation)

---

## 💻 Running Locally

### 1. Start the Backend (Python)
The backend handles the heavy lifting of simulating quantum circuits using Qiskit.

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload
```
*The backend will run on `http://localhost:8000`.*

### 2. Start the Frontend (Next.js)
The frontend serves the gamified experience and 3D visualizers.

```bash
cd next-frontend
npm install
npm run dev
```
*The frontend will run on `http://localhost:3000`.*

---

## 🕶️ Testing WebXR (AR/VR)
To test the AR/VR features on your smartphone or headset:
1. Ensure your mobile device and your computer are on the **same Wi-Fi network**.
2. Find your computer's local IP address (e.g., `192.168.1.X`).
3. On your mobile browser, navigate to `http://192.168.1.X:3000/simulations/xr-bloch`.
4. Tap **Enter AR** and place the Bloch sphere in your room!

*(Note: WebXR requires a secure context. If AR does not launch over local IP, you may need to forward your port using a tool like ngrok or localtunnel: `npx localtunnel --port 3000`)*

---

## 🏆 Hackathon Notes
QuantumQuest was built to push the boundaries of how we teach quantum mechanics. By combining storytelling, immediate visual feedback, and immersive XR technologies, we lower the barrier to entry for the next generation of quantum developers.
