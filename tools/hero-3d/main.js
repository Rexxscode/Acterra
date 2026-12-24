// main.js — ACTERRA hero 3D still life asset generator.
// Renders one editorial frame at the requested viewport size; the PNG/JPEG capture is
// taken by 3dviz-pro-max's scripts/capture.py (or any Playwright screenshot).
import * as THREE from 'three';
import { buildStillLife } from './scene.js';

const canvas = document.querySelector('#world');
const errorBox = document.querySelector('#error');

let renderer;
try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
} catch (cause) {
    errorBox.hidden = false;
    errorBox.textContent = 'This scene needs WebGL.';
    throw cause;
}

renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.setClearColor(0x000000, 0);

// Narrow long-lens top-down camera. Objects sit right-of-centre; the left third is calm desk.
const camera = new THREE.PerspectiveCamera(18, 1, 0.1, 80);
camera.position.set(-0.72, 15.3, 3.65);
camera.lookAt(-0.72, 0.05, 0.8);

const world = buildStillLife(renderer);

function resize() {
    const width = window.innerWidth;
    const height = window.innerHeight;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    render();
}

let firstFrame = false;
function render() {
    renderer.render(world.scene, camera);
    if (!firstFrame) {
        firstFrame = true;
        window.__sceneReady = true;
    }
}

window.addEventListener('resize', resize);

window.__viewer = {
    views: ['overview'],
    setView(name) {
        if (name === 'overview') resize();
    },
};

resize();
