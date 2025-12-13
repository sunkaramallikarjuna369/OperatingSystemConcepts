/**
 * 04_process_sync_and_semaphores - 360° Interactive Visualization
 * 
 * This scene visualizes process synchronization using a factory metaphor.
 * Semaphores control access to critical sections (workstations).
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';

// Type definitions
interface Semaphore {
    id: string;
    count: number;
    maxCount: number;
    position: THREE.Vector3;
    gate: THREE.Group;
    counter: THREE.Mesh;
    waitingQueue: Worker[];
}

interface Worker {
    id: number;
    mesh: THREE.Group;
    state: 'idle' | 'moving' | 'waiting' | 'working';
    targetSemaphore: Semaphore | null;
    position: THREE.Vector3;
    heldResources: string[];
}

interface CriticalSection {
    id: string;
    position: THREE.Vector3;
    mesh: THREE.Group;
    semaphore: Semaphore;
    occupants: Worker[];
}

// Configuration
const CONFIG = {
    colors: {
        criticalSection: 0xff8844,
        semaphore: 0x00ffff,
        available: 0x00ff88,
        blocked: 0xff4444,
        worker: 0x4488ff,
        waiting: 0xffdd00,
        mutex: 0xaa44ff,
        background: 0x0f1520,
    },
};

// Global state
let scene: THREE.Scene;
let camera: THREE.PerspectiveCamera;
let renderer: THREE.WebGLRenderer;
let controls: OrbitControls;
let clock: THREE.Clock;
let semaphores: Semaphore[] = [];
let workers: Worker[] = [];
let criticalSections: CriticalSection[] = [];
let isRunning = false;
let simulationSpeed = 1;
let infoPanel: HTMLDivElement;

/**
 * Initialize the Three.js scene
 */
export function initScene(container: HTMLElement): void {
    scene = new THREE.Scene();
    scene.background = new THREE.Color(CONFIG.colors.background);
    scene.fog = new THREE.FogExp2(CONFIG.colors.background, 0.015);
    
    camera = new THREE.PerspectiveCamera(
        60,
        container.clientWidth / container.clientHeight,
        0.1,
        1000
    );
    camera.position.set(15, 12, 15);
    
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.shadowMap.enabled = true;
    container.appendChild(renderer.domElement);
    
    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 10;
    controls.maxDistance = 40;
    
    clock = new THREE.Clock();
    
    createFactory();
    createCriticalSections();
    createWorkers();
    addLighting();
    createInfoPanel(container);
    
    window.addEventListener('resize', () => onWindowResize(container));
    renderer.domElement.addEventListener('click', onMouseClick);
    
    animate();
}

/**
 * Create factory floor
 */
function createFactory(): void {
    // Floor
    const floorGeometry = new THREE.PlaneGeometry(40, 40);
    const floorMaterial = new THREE.MeshStandardMaterial({
        color: 0x1a1a2e,
        metalness: 0.8,
        roughness: 0.3,
    });
    const floor = new THREE.Mesh(floorGeometry, floorMaterial);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);
    
    // Grid
    const gridHelper = new THREE.GridHelper(40, 40, 0x00ffff, 0x002222);
    gridHelper.position.y = 0.01;
    scene.add(gridHelper);
}

/**
 * Create critical sections with semaphores
 */
function createCriticalSections(): void {
    const sectionData = [
        { id: 'CS1', position: new THREE.Vector3(-8, 0, -5), maxCount: 2, name: 'Database' },
        { id: 'CS2', position: new THREE.Vector3(8, 0, -5), maxCount: 1, name: 'Printer' },
        { id: 'CS3', position: new THREE.Vector3(0, 0, 5), maxCount: 3, name: 'Buffer' },
    ];
    
    sectionData.forEach(data => {
        const section = createCriticalSection(data.id, data.position, data.maxCount, data.name);
        criticalSections.push(section);
        semaphores.push(section.semaphore);
    });
}

/**
 * Create a single critical section
 */
function createCriticalSection(
    id: string,
    position: THREE.Vector3,
    maxCount: number,
    name: string
): CriticalSection {
    const group = new THREE.Group();
    group.position.copy(position);
    
    // Platform
    const platformGeometry = new THREE.CylinderGeometry(3, 3, 0.3, 32);
    const platformMaterial = new THREE.MeshStandardMaterial({
        color: 0x2a2a4a,
        metalness: 0.7,
        roughness: 0.3,
    });
    const platform = new THREE.Mesh(platformGeometry, platformMaterial);
    platform.position.y = 0.15;
    group.add(platform);
    
    // Boundary ring
    const ringGeometry = new THREE.TorusGeometry(3, 0.1, 8, 32);
    const ringMaterial = new THREE.MeshBasicMaterial({
        color: CONFIG.colors.criticalSection,
        transparent: true,
        opacity: 0.8,
    });
    const ring = new THREE.Mesh(ringGeometry, ringMaterial);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.4;
    group.add(ring);
    
    // Semaphore gate
    const semaphore = createSemaphore(id, maxCount, new THREE.Vector3(0, 0, 3.5));
    group.add(semaphore.gate);
    
    group.userData = { type: 'criticalSection', id, name };
    scene.add(group);
    
    return {
        id,
        position,
        mesh: group,
        semaphore: { ...semaphore, position: position.clone().add(new THREE.Vector3(0, 0, 3.5)) },
        occupants: [],
    };
}

/**
 * Create a semaphore gate
 */
function createSemaphore(id: string, maxCount: number, localPosition: THREE.Vector3): Semaphore {
    const gate = new THREE.Group();
    gate.position.copy(localPosition);
    
    // Gate posts
    const postGeometry = new THREE.CylinderGeometry(0.1, 0.1, 2, 8);
    const postMaterial = new THREE.MeshStandardMaterial({
        color: CONFIG.colors.semaphore,
        emissive: CONFIG.colors.semaphore,
        emissiveIntensity: 0.3,
    });
    
    const leftPost = new THREE.Mesh(postGeometry, postMaterial);
    leftPost.position.set(-1, 1, 0);
    gate.add(leftPost);
    
    const rightPost = new THREE.Mesh(postGeometry, postMaterial);
    rightPost.position.set(1, 1, 0);
    gate.add(rightPost);
    
    // Counter display
    const counterGeometry = new THREE.BoxGeometry(1.5, 0.6, 0.2);
    const counterMaterial = new THREE.MeshBasicMaterial({
        color: CONFIG.colors.available,
    });
    const counter = new THREE.Mesh(counterGeometry, counterMaterial);
    counter.position.set(0, 2.2, 0);
    gate.add(counter);
    
    // Gate bar
    const barGeometry = new THREE.BoxGeometry(2, 0.1, 0.1);
    const barMaterial = new THREE.MeshStandardMaterial({
        color: CONFIG.colors.available,
        emissive: CONFIG.colors.available,
        emissiveIntensity: 0.5,
    });
    const bar = new THREE.Mesh(barGeometry, barMaterial);
    bar.position.set(0, 1.8, 0);
    gate.add(bar);
    
    gate.userData = { type: 'semaphore', id };
    
    return {
        id,
        count: maxCount,
        maxCount,
        position: localPosition,
        gate,
        counter,
        waitingQueue: [],
    };
}

/**
 * Create worker robots
 */
function createWorkers(): void {
    const workerPositions = [
        new THREE.Vector3(-12, 0, 0),
        new THREE.Vector3(-10, 0, 3),
        new THREE.Vector3(12, 0, 0),
        new THREE.Vector3(10, 0, 3),
        new THREE.Vector3(0, 0, -10),
    ];
    
    workerPositions.forEach((pos, index) => {
        const worker = createWorker(index + 1, pos);
        workers.push(worker);
    });
}

/**
 * Create a single worker robot
 */
function createWorker(id: number, position: THREE.Vector3): Worker {
    const group = new THREE.Group();
    group.position.copy(position);
    
    // Body
    const bodyGeometry = new THREE.CylinderGeometry(0.4, 0.5, 1, 8);
    const bodyMaterial = new THREE.MeshStandardMaterial({
        color: CONFIG.colors.worker,
        emissive: CONFIG.colors.worker,
        emissiveIntensity: 0.2,
        metalness: 0.7,
        roughness: 0.3,
    });
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    body.position.y = 0.5;
    group.add(body);
    
    // Head
    const headGeometry = new THREE.SphereGeometry(0.3, 16, 16);
    const head = new THREE.Mesh(headGeometry, bodyMaterial);
    head.position.y = 1.2;
    group.add(head);
    
    // ID indicator
    const indicatorGeometry = new THREE.RingGeometry(0.5, 0.6, 16);
    const indicatorMaterial = new THREE.MeshBasicMaterial({
        color: CONFIG.colors.worker,
        side: THREE.DoubleSide,
    });
    const indicator = new THREE.Mesh(indicatorGeometry, indicatorMaterial);
    indicator.rotation.x = Math.PI / 2;
    indicator.position.y = 0.02;
    group.add(indicator);
    
    group.userData = { type: 'worker', id };
    scene.add(group);
    
    return {
        id,
        mesh: group,
        state: 'idle',
        targetSemaphore: null,
        position: position.clone(),
        heldResources: [],
    };
}

/**
 * Add lighting
 */
function addLighting(): void {
    const ambientLight = new THREE.AmbientLight(0x404060, 0.5);
    scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.6);
    directionalLight.position.set(10, 20, 10);
    directionalLight.castShadow = true;
    scene.add(directionalLight);
    
    // Point lights at critical sections
    criticalSections.forEach(cs => {
        const light = new THREE.PointLight(CONFIG.colors.criticalSection, 0.5, 10);
        light.position.copy(cs.position).add(new THREE.Vector3(0, 3, 0));
        scene.add(light);
    });
}

/**
 * Create info panel
 */
function createInfoPanel(container: HTMLElement): void {
    infoPanel = document.createElement('div');
    infoPanel.id = 'info-panel';
    infoPanel.style.cssText = `
        position: absolute;
        top: 20px;
        right: 20px;
        width: 280px;
        padding: 20px;
        background: rgba(15, 21, 32, 0.9);
        border: 1px solid #00ffff;
        border-radius: 10px;
        color: white;
        font-family: 'Segoe UI', Arial, sans-serif;
        display: none;
    `;
    container.appendChild(infoPanel);
}

/**
 * Show semaphore info
 */
function showSemaphoreInfo(semaphore: Semaphore): void {
    const statusColor = semaphore.count > 0 ? '#00ff88' : '#ff4444';
    infoPanel.innerHTML = `
        <h3 style="color: #00ffff; margin: 0 0 15px 0;">Semaphore: ${semaphore.id}</h3>
        <div style="line-height: 1.8;">
            <div><strong>Count:</strong> <span style="color: ${statusColor};">${semaphore.count}/${semaphore.maxCount}</span></div>
            <div><strong>Status:</strong> ${semaphore.count > 0 ? 'Available' : 'Blocked'}</div>
            <div><strong>Waiting:</strong> ${semaphore.waitingQueue.length} processes</div>
        </div>
        <p style="margin-top: 15px; font-size: 0.85rem; color: #88aacc;">
            Semaphores control access to shared resources. Wait (P) decrements, Signal (V) increments.
        </p>
    `;
    infoPanel.style.display = 'block';
}

/**
 * Handle mouse click
 */
function onMouseClick(event: MouseEvent): void {
    const rect = renderer.domElement.getBoundingClientRect();
    const mouse = new THREE.Vector2(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        -((event.clientY - rect.top) / rect.height) * 2 + 1
    );
    
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(mouse, camera);
    
    const intersects = raycaster.intersectObjects(scene.children, true);
    
    for (const intersect of intersects) {
        let obj = intersect.object;
        while (obj.parent && !obj.userData.type) {
            obj = obj.parent as THREE.Object3D;
        }
        
        if (obj.userData.type === 'semaphore') {
            const sem = semaphores.find(s => s.id === obj.userData.id);
            if (sem) showSemaphoreInfo(sem);
            return;
        }
    }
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
 * Semaphore wait (P) operation
 */
function semaphoreWait(semaphore: Semaphore, worker: Worker): boolean {
    if (semaphore.count > 0) {
        semaphore.count--;
        updateSemaphoreVisual(semaphore);
        return true;
    } else {
        semaphore.waitingQueue.push(worker);
        worker.state = 'waiting';
        return false;
    }
}

/**
 * Semaphore signal (V) operation
 */
function semaphoreSignal(semaphore: Semaphore): void {
    if (semaphore.waitingQueue.length > 0) {
        const nextWorker = semaphore.waitingQueue.shift()!;
        nextWorker.state = 'moving';
    } else {
        semaphore.count++;
    }
    updateSemaphoreVisual(semaphore);
}

/**
 * Update semaphore visual
 */
function updateSemaphoreVisual(semaphore: Semaphore): void {
    const color = semaphore.count > 0 ? CONFIG.colors.available : CONFIG.colors.blocked;
    (semaphore.counter.material as THREE.MeshBasicMaterial).color.setHex(color);
}

/**
 * Animation loop
 */
function animate(): void {
    requestAnimationFrame(animate);
    
    const delta = clock.getDelta();
    const time = clock.getElapsedTime();
    
    controls.update();
    
    // Animate workers
    workers.forEach(worker => {
        if (worker.state === 'waiting') {
            // Pulse effect for waiting workers
            const scale = 1 + Math.sin(time * 3) * 0.1;
            worker.mesh.scale.set(scale, scale, scale);
        }
    });
    
    // Animate semaphore gates
    semaphores.forEach(sem => {
        const bar = sem.gate.children[3];
        if (bar && sem.count > 0) {
            bar.rotation.z = Math.sin(time * 2) * 0.1;
        }
    });
    
    renderer.render(scene, camera);
}

// Export functions for UI
export function startSimulation(): void {
    isRunning = true;
}

export function pauseSimulation(): void {
    isRunning = false;
}

export function setSimulationSpeed(speed: number): void {
    simulationSpeed = speed;
}

export function resetSimulation(): void {
    isRunning = false;
    semaphores.forEach(sem => {
        sem.count = sem.maxCount;
        sem.waitingQueue = [];
        updateSemaphoreVisual(sem);
    });
    workers.forEach(w => {
        w.state = 'idle';
        w.heldResources = [];
    });
}

export function resetCamera(): void {
    camera.position.set(15, 12, 15);
    controls.target.set(0, 0, 0);
    controls.update();
}
