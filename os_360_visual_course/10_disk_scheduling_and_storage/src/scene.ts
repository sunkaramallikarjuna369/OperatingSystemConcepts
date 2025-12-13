/**
 * 10_disk_scheduling_and_storage - 360° Interactive Visualization
 * 
 * This scene visualizes disk scheduling algorithms with a 3D disk platter.
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';

// Type definitions
type Algorithm = 'FCFS' | 'SSTF' | 'SCAN' | 'CSCAN' | 'LOOK';

interface SimulationState {
    algorithm: Algorithm;
    requestQueue: number[];
    currentPosition: number;
    direction: number; // 1 = outward, -1 = inward
    totalSeek: number;
    serviced: number[];
    isRunning: boolean;
    speed: number;
}

// Configuration
const CONFIG = {
    colors: {
        platter: 0xaabbcc,
        track: 0x334455,
        currentTrack: 0x00ffff,
        headArm: 0xff8844,
        request: 0xffdd00,
        serviced: 0x00ff88,
        path: 0xaa44ff,
        background: 0x0a0a20,
    },
    maxCylinder: 200,
    diskRadius: 10,
};

// Global state
let scene: THREE.Scene;
let camera: THREE.PerspectiveCamera;
let renderer: THREE.WebGLRenderer;
let controls: OrbitControls;
let clock: THREE.Clock;
let state: SimulationState;
let diskGroup: THREE.Group;
let headArm: THREE.Mesh;
let headTip: THREE.Mesh;
let requestMarkers: THREE.Mesh[] = [];
let pathLine: THREE.Line | null = null;
let infoPanel: HTMLDivElement;

/**
 * Initialize the Three.js scene
 */
export function initScene(container: HTMLElement): void {
    scene = new THREE.Scene();
    scene.background = new THREE.Color(CONFIG.colors.background);
    
    camera = new THREE.PerspectiveCamera(
        60,
        container.clientWidth / container.clientHeight,
        0.1,
        1000
    );
    camera.position.set(0, 15, 15);
    
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    container.appendChild(renderer.domElement);
    
    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    
    clock = new THREE.Clock();
    
    initState();
    createDisk();
    createHeadArm();
    addLighting();
    createInfoPanel(container);
    updateDisplay();
    
    window.addEventListener('resize', () => onWindowResize(container));
    
    animate();
}

/**
 * Initialize simulation state
 */
function initState(): void {
    state = {
        algorithm: 'FCFS',
        requestQueue: [98, 183, 37, 122, 14, 124, 65, 67],
        currentPosition: 53,
        direction: 1,
        totalSeek: 0,
        serviced: [],
        isRunning: false,
        speed: 1,
    };
}

/**
 * Create the disk platter
 */
function createDisk(): void {
    diskGroup = new THREE.Group();
    
    // Main platter
    const platterGeometry = new THREE.CylinderGeometry(CONFIG.diskRadius, CONFIG.diskRadius, 0.3, 64);
    const platterMaterial = new THREE.MeshStandardMaterial({
        color: CONFIG.colors.platter,
        metalness: 0.8,
        roughness: 0.2,
    });
    const platter = new THREE.Mesh(platterGeometry, platterMaterial);
    diskGroup.add(platter);
    
    // Create track rings
    for (let i = 1; i <= 10; i++) {
        const radius = (i / 10) * CONFIG.diskRadius * 0.9;
        const ringGeometry = new THREE.RingGeometry(radius - 0.05, radius + 0.05, 64);
        const ringMaterial = new THREE.MeshBasicMaterial({
            color: CONFIG.colors.track,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.3,
        });
        const ring = new THREE.Mesh(ringGeometry, ringMaterial);
        ring.rotation.x = -Math.PI / 2;
        ring.position.y = 0.16;
        diskGroup.add(ring);
    }
    
    // Spindle
    const spindleGeometry = new THREE.CylinderGeometry(0.5, 0.5, 0.5, 32);
    const spindleMaterial = new THREE.MeshStandardMaterial({
        color: 0x666666,
        metalness: 0.9,
        roughness: 0.1,
    });
    const spindle = new THREE.Mesh(spindleGeometry, spindleMaterial);
    spindle.position.y = 0.25;
    diskGroup.add(spindle);
    
    scene.add(diskGroup);
}

/**
 * Create the head arm
 */
function createHeadArm(): void {
    // Arm base
    const baseGeometry = new THREE.BoxGeometry(1, 0.5, 1);
    const baseMaterial = new THREE.MeshStandardMaterial({
        color: 0x444444,
        metalness: 0.7,
        roughness: 0.3,
    });
    const base = new THREE.Mesh(baseGeometry, baseMaterial);
    base.position.set(CONFIG.diskRadius + 1, 0.5, 0);
    scene.add(base);
    
    // Arm
    const armGeometry = new THREE.BoxGeometry(CONFIG.diskRadius, 0.2, 0.3);
    const armMaterial = new THREE.MeshStandardMaterial({
        color: CONFIG.colors.headArm,
        emissive: CONFIG.colors.headArm,
        emissiveIntensity: 0.2,
        metalness: 0.6,
        roughness: 0.4,
    });
    headArm = new THREE.Mesh(armGeometry, armMaterial);
    headArm.position.set(CONFIG.diskRadius / 2 + 0.5, 0.7, 0);
    scene.add(headArm);
    
    // Head tip
    const tipGeometry = new THREE.SphereGeometry(0.2, 16, 16);
    const tipMaterial = new THREE.MeshStandardMaterial({
        color: CONFIG.colors.currentTrack,
        emissive: CONFIG.colors.currentTrack,
        emissiveIntensity: 0.5,
    });
    headTip = new THREE.Mesh(tipGeometry, tipMaterial);
    updateHeadPosition();
    scene.add(headTip);
}

/**
 * Update head position based on current cylinder
 */
function updateHeadPosition(): void {
    const radius = (state.currentPosition / CONFIG.maxCylinder) * CONFIG.diskRadius * 0.9;
    headTip.position.set(radius, 0.7, 0);
    
    // Update arm to point to head
    const armLength = radius + 0.5;
    headArm.scale.x = armLength / (CONFIG.diskRadius / 2);
    headArm.position.x = armLength / 2 + 0.5;
}

/**
 * Add lighting
 */
function addLighting(): void {
    const ambientLight = new THREE.AmbientLight(0x404060, 0.5);
    scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(10, 20, 10);
    scene.add(directionalLight);
    
    const pointLight = new THREE.PointLight(0x00ffff, 0.5, 20);
    pointLight.position.set(0, 5, 0);
    scene.add(pointLight);
}

/**
 * Create info panel
 */
function createInfoPanel(container: HTMLElement): void {
    infoPanel = document.createElement('div');
    infoPanel.id = 'info-panel';
    infoPanel.style.cssText = `
        position: absolute;
        top: 100px;
        right: 20px;
        width: 250px;
        padding: 20px;
        background: rgba(10, 10, 32, 0.9);
        border: 1px solid #ff8844;
        border-radius: 10px;
        color: white;
        font-family: 'Segoe UI', Arial, sans-serif;
    `;
    container.appendChild(infoPanel);
}

/**
 * Update display
 */
function updateDisplay(): void {
    // Clear old markers
    requestMarkers.forEach(m => scene.remove(m));
    requestMarkers = [];
    
    // Create request markers
    state.requestQueue.forEach((cylinder, i) => {
        const radius = (cylinder / CONFIG.maxCylinder) * CONFIG.diskRadius * 0.9;
        const angle = (i / state.requestQueue.length) * Math.PI * 2;
        
        const geometry = new THREE.SphereGeometry(0.15, 16, 16);
        const isServiced = state.serviced.includes(cylinder);
        const material = new THREE.MeshBasicMaterial({
            color: isServiced ? CONFIG.colors.serviced : CONFIG.colors.request,
        });
        
        const marker = new THREE.Mesh(geometry, material);
        marker.position.set(
            Math.cos(angle) * radius,
            0.3,
            Math.sin(angle) * radius
        );
        scene.add(marker);
        requestMarkers.push(marker);
    });
    
    // Update info panel
    infoPanel.innerHTML = `
        <h4 style="color: #ff8844; margin: 0 0 15px 0;">Disk Scheduling</h4>
        <div style="line-height: 1.8; font-size: 0.9rem;">
            <div><strong>Algorithm:</strong> ${state.algorithm}</div>
            <div><strong>Head Position:</strong> ${state.currentPosition}</div>
            <div><strong>Total Seek:</strong> ${state.totalSeek} cylinders</div>
            <div><strong>Serviced:</strong> ${state.serviced.length}/${state.requestQueue.length}</div>
        </div>
        <div style="margin-top: 10px; font-size: 0.85rem; color: #aaa;">
            Queue: [${state.requestQueue.join(', ')}]
        </div>
    `;
}

/**
 * Get next request based on algorithm
 */
function getNextRequest(): number | null {
    const pending = state.requestQueue.filter(r => !state.serviced.includes(r));
    if (pending.length === 0) return null;
    
    switch (state.algorithm) {
        case 'FCFS':
            return pending[0];
            
        case 'SSTF':
            return pending.reduce((nearest, r) => {
                const distNearest = Math.abs(nearest - state.currentPosition);
                const distR = Math.abs(r - state.currentPosition);
                return distR < distNearest ? r : nearest;
            });
            
        case 'SCAN':
        case 'LOOK':
            const inDirection = pending.filter(r => 
                state.direction > 0 ? r >= state.currentPosition : r <= state.currentPosition
            );
            if (inDirection.length > 0) {
                return state.direction > 0 
                    ? Math.min(...inDirection)
                    : Math.max(...inDirection);
            }
            state.direction *= -1;
            return getNextRequest();
            
        case 'CSCAN':
            const forward = pending.filter(r => r >= state.currentPosition);
            if (forward.length > 0) {
                return Math.min(...forward);
            }
            state.currentPosition = 0;
            return Math.min(...pending);
            
        default:
            return pending[0];
    }
}

/**
 * Execute one step
 */
export function step(): void {
    const next = getNextRequest();
    if (next === null) {
        return;
    }
    
    const seekDistance = Math.abs(next - state.currentPosition);
    state.totalSeek += seekDistance;
    state.currentPosition = next;
    state.serviced.push(next);
    
    updateHeadPosition();
    updateDisplay();
}

/**
 * Set algorithm
 */
export function setAlgorithm(algo: Algorithm): void {
    state.algorithm = algo;
    reset();
}

/**
 * Set request queue
 */
export function setRequestQueue(queue: string): void {
    const nums = queue.split(',').map(s => parseInt(s.trim())).filter(n => !isNaN(n) && n >= 0 && n <= CONFIG.maxCylinder);
    if (nums.length > 0) {
        state.requestQueue = nums;
        reset();
    }
}

/**
 * Reset simulation
 */
export function reset(): void {
    state.currentPosition = 53;
    state.direction = 1;
    state.totalSeek = 0;
    state.serviced = [];
    updateHeadPosition();
    updateDisplay();
}

/**
 * Auto-run simulation
 */
export function autoRun(): void {
    state.isRunning = true;
    const interval = setInterval(() => {
        if (!state.isRunning || state.serviced.length >= state.requestQueue.length) {
            clearInterval(interval);
            state.isRunning = false;
            return;
        }
        step();
    }, 800 / state.speed);
}

/**
 * Stop auto-run
 */
export function stopRun(): void {
    state.isRunning = false;
}

/**
 * Handle window resize
 */
function onWindowResize(container: HTMLElement): void {
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
}

/**
 * Animation loop
 */
function animate(): void {
    requestAnimationFrame(animate);
    
    const time = clock.getElapsedTime();
    
    // Slowly rotate disk
    diskGroup.rotation.y = time * 0.5;
    
    controls.update();
    renderer.render(scene, camera);
}

export function resetCamera(): void {
    camera.position.set(0, 15, 15);
    controls.target.set(0, 0, 0);
    controls.update();
}
