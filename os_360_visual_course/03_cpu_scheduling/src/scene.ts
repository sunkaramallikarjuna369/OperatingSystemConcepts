/**
 * 03_cpu_scheduling - 360° Interactive Visualization
 * 
 * This scene visualizes CPU scheduling algorithms using a conveyor belt
 * metaphor. Processes queue up and move to the CPU based on the selected
 * scheduling algorithm.
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';

// Type definitions
type SchedulingAlgorithm = 'fcfs' | 'sjf' | 'priority' | 'round_robin';

interface Process {
    id: number;
    name: string;
    burstTime: number;
    remainingTime: number;
    arrivalTime: number;
    priority: number;
    mesh: THREE.Mesh;
    angle: number;
    state: 'ready' | 'running' | 'completed';
    waitingTime: number;
    turnaroundTime: number;
}

interface SchedulingMetrics {
    avgWaitingTime: number;
    avgTurnaroundTime: number;
    cpuUtilization: number;
    throughput: number;
}

// Configuration
const CONFIG = {
    colors: {
        cpu: 0x00ffff,
        conveyor: 0xaaaacc,
        highPriority: 0xff4444,
        mediumPriority: 0xffaa00,
        lowPriority: 0x44ff44,
        running: 0xffffff,
        completed: 0x4466aa,
        background: 0x0f0f1a,
    },
    conveyorRadius: 8,
    processBaseSize: 0.5,
};

// Global state
let scene: THREE.Scene;
let camera: THREE.PerspectiveCamera;
let renderer: THREE.WebGLRenderer;
let controls: OrbitControls;
let cpuStation: THREE.Group;
let conveyor: THREE.Group;
let processes: Process[] = [];
let clock: THREE.Clock;
let currentAlgorithm: SchedulingAlgorithm = 'fcfs';
let timeQuantum = 2;
let simulationSpeed = 1;
let isRunning = false;
let currentTime = 0;
let runningProcess: Process | null = null;
let quantumRemaining = 0;
let infoPanel: HTMLDivElement;
let metricsPanel: HTMLDivElement;

/**
 * Initialize the Three.js scene
 */
export function initScene(container: HTMLElement): void {
    scene = new THREE.Scene();
    scene.background = new THREE.Color(CONFIG.colors.background);
    scene.fog = new THREE.FogExp2(CONFIG.colors.background, 0.02);
    
    camera = new THREE.PerspectiveCamera(
        60,
        container.clientWidth / container.clientHeight,
        0.1,
        1000
    );
    camera.position.set(12, 10, 12);
    
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.shadowMap.enabled = true;
    container.appendChild(renderer.domElement);
    
    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 8;
    controls.maxDistance = 35;
    controls.maxPolarAngle = Math.PI * 0.45;
    
    clock = new THREE.Clock();
    
    createFloor();
    createConveyor();
    createCPUStation();
    createInitialProcesses();
    addLighting();
    createPanels(container);
    
    window.addEventListener('resize', () => onWindowResize(container));
    renderer.domElement.addEventListener('click', onMouseClick);
    
    animate();
}

/**
 * Create the factory floor
 */
function createFloor(): void {
    const floorGeometry = new THREE.CircleGeometry(20, 64);
    const floorMaterial = new THREE.MeshStandardMaterial({
        color: 0x1a1a2e,
        metalness: 0.8,
        roughness: 0.3,
    });
    const floor = new THREE.Mesh(floorGeometry, floorMaterial);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.5;
    floor.receiveShadow = true;
    scene.add(floor);
    
    const gridHelper = new THREE.GridHelper(40, 40, 0x00ffff, 0x002222);
    gridHelper.position.y = -0.49;
    scene.add(gridHelper);
}

/**
 * Create the circular conveyor belt (ready queue)
 */
function createConveyor(): void {
    conveyor = new THREE.Group();
    
    // Conveyor track
    const trackGeometry = new THREE.TorusGeometry(CONFIG.conveyorRadius, 0.3, 8, 64);
    const trackMaterial = new THREE.MeshStandardMaterial({
        color: CONFIG.colors.conveyor,
        metalness: 0.9,
        roughness: 0.2,
    });
    const track = new THREE.Mesh(trackGeometry, trackMaterial);
    track.rotation.x = Math.PI / 2;
    track.position.y = 0;
    conveyor.add(track);
    
    // Inner guide rail
    const innerRailGeometry = new THREE.TorusGeometry(CONFIG.conveyorRadius - 0.8, 0.05, 8, 64);
    const railMaterial = new THREE.MeshBasicMaterial({ color: 0x00ffff, transparent: true, opacity: 0.5 });
    const innerRail = new THREE.Mesh(innerRailGeometry, railMaterial);
    innerRail.rotation.x = Math.PI / 2;
    innerRail.position.y = 0.3;
    conveyor.add(innerRail);
    
    // Outer guide rail
    const outerRailGeometry = new THREE.TorusGeometry(CONFIG.conveyorRadius + 0.8, 0.05, 8, 64);
    const outerRail = new THREE.Mesh(outerRailGeometry, railMaterial);
    outerRail.rotation.x = Math.PI / 2;
    outerRail.position.y = 0.3;
    conveyor.add(outerRail);
    
    scene.add(conveyor);
}

/**
 * Create the CPU processing station
 */
function createCPUStation(): void {
    cpuStation = new THREE.Group();
    
    // Main platform
    const platformGeometry = new THREE.CylinderGeometry(2, 2.5, 0.5, 32);
    const platformMaterial = new THREE.MeshStandardMaterial({
        color: 0x2a2a4a,
        metalness: 0.8,
        roughness: 0.2,
    });
    const platform = new THREE.Mesh(platformGeometry, platformMaterial);
    platform.position.y = 0.25;
    cpuStation.add(platform);
    
    // CPU core
    const coreGeometry = new THREE.CylinderGeometry(1, 1, 2, 32);
    const coreMaterial = new THREE.MeshStandardMaterial({
        color: CONFIG.colors.cpu,
        emissive: CONFIG.colors.cpu,
        emissiveIntensity: 0.3,
        metalness: 0.9,
        roughness: 0.1,
    });
    const core = new THREE.Mesh(coreGeometry, coreMaterial);
    core.position.y = 1.5;
    cpuStation.add(core);
    
    // Energy rings
    for (let i = 0; i < 3; i++) {
        const ringGeometry = new THREE.TorusGeometry(1.3 + i * 0.2, 0.03, 8, 32);
        const ringMaterial = new THREE.MeshBasicMaterial({
            color: CONFIG.colors.cpu,
            transparent: true,
            opacity: 0.6 - i * 0.15,
        });
        const ring = new THREE.Mesh(ringGeometry, ringMaterial);
        ring.position.y = 1.5;
        ring.userData = { rotationSpeed: 1 + i * 0.5 };
        cpuStation.add(ring);
    }
    
    // "CPU" label
    cpuStation.userData = { type: 'cpu', name: 'CPU' };
    scene.add(cpuStation);
}

/**
 * Create initial set of processes
 */
function createInitialProcesses(): void {
    const processData = [
        { name: 'P1', burstTime: 6, priority: 2 },
        { name: 'P2', burstTime: 3, priority: 1 },
        { name: 'P3', burstTime: 8, priority: 3 },
        { name: 'P4', burstTime: 2, priority: 2 },
        { name: 'P5', burstTime: 4, priority: 1 },
    ];
    
    processData.forEach((data, index) => {
        createProcess(index + 1, data.name, data.burstTime, data.priority, index);
    });
}

/**
 * Create a single process
 */
function createProcess(
    id: number,
    name: string,
    burstTime: number,
    priority: number,
    queuePosition: number
): Process {
    const angle = (queuePosition / 8) * Math.PI * 2 + Math.PI / 2;
    const size = CONFIG.processBaseSize + burstTime * 0.08;
    
    // Process orb
    const geometry = new THREE.SphereGeometry(size, 16, 16);
    const color = priority === 1 ? CONFIG.colors.highPriority :
                  priority === 2 ? CONFIG.colors.mediumPriority :
                  CONFIG.colors.lowPriority;
    
    const material = new THREE.MeshStandardMaterial({
        color: color,
        emissive: color,
        emissiveIntensity: 0.2,
        metalness: 0.5,
        roughness: 0.3,
    });
    
    const mesh = new THREE.Mesh(geometry, material);
    const x = Math.cos(angle) * CONFIG.conveyorRadius;
    const z = Math.sin(angle) * CONFIG.conveyorRadius;
    mesh.position.set(x, size + 0.3, z);
    mesh.castShadow = true;
    mesh.userData = { type: 'process', id, name };
    
    scene.add(mesh);
    
    const process: Process = {
        id,
        name,
        burstTime,
        remainingTime: burstTime,
        arrivalTime: 0,
        priority,
        mesh,
        angle,
        state: 'ready',
        waitingTime: 0,
        turnaroundTime: 0,
    };
    
    processes.push(process);
    return process;
}

/**
 * Add lighting
 */
function addLighting(): void {
    const ambientLight = new THREE.AmbientLight(0x404060, 0.4);
    scene.add(ambientLight);
    
    const cpuLight = new THREE.PointLight(CONFIG.colors.cpu, 1, 20);
    cpuLight.position.set(0, 4, 0);
    cpuLight.castShadow = true;
    scene.add(cpuLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.5);
    directionalLight.position.set(10, 15, 10);
    directionalLight.castShadow = true;
    scene.add(directionalLight);
}

/**
 * Create info and metrics panels
 */
function createPanels(container: HTMLElement): void {
    // Info panel
    infoPanel = document.createElement('div');
    infoPanel.id = 'info-panel';
    infoPanel.style.cssText = `
        position: absolute;
        top: 20px;
        right: 20px;
        width: 280px;
        padding: 20px;
        background: rgba(0, 20, 40, 0.9);
        border: 1px solid #00ffff;
        border-radius: 10px;
        color: white;
        font-family: 'Segoe UI', Arial, sans-serif;
        display: none;
    `;
    container.appendChild(infoPanel);
    
    // Metrics panel
    metricsPanel = document.createElement('div');
    metricsPanel.id = 'metrics-panel';
    metricsPanel.style.cssText = `
        position: absolute;
        bottom: 100px;
        right: 20px;
        width: 250px;
        padding: 15px;
        background: rgba(0, 20, 40, 0.9);
        border: 1px solid #00ffff;
        border-radius: 10px;
        color: white;
        font-family: 'Segoe UI', Arial, sans-serif;
    `;
    container.appendChild(metricsPanel);
    updateMetricsPanel();
}

/**
 * Update metrics display
 */
function updateMetricsPanel(): void {
    const metrics = calculateMetrics();
    metricsPanel.innerHTML = `
        <h4 style="color: #00ffff; margin: 0 0 10px 0;">Scheduling Metrics</h4>
        <div style="font-size: 0.85rem; line-height: 1.8;">
            <div>Avg Waiting Time: <span style="color: #ffaa00;">${metrics.avgWaitingTime.toFixed(2)}</span></div>
            <div>Avg Turnaround: <span style="color: #ffaa00;">${metrics.avgTurnaroundTime.toFixed(2)}</span></div>
            <div>CPU Utilization: <span style="color: #00ff88;">${metrics.cpuUtilization.toFixed(1)}%</span></div>
            <div>Current Time: <span style="color: #00ffff;">${currentTime}</span></div>
        </div>
    `;
}

/**
 * Calculate scheduling metrics
 */
function calculateMetrics(): SchedulingMetrics {
    const completed = processes.filter(p => p.state === 'completed');
    
    if (completed.length === 0) {
        return { avgWaitingTime: 0, avgTurnaroundTime: 0, cpuUtilization: 0, throughput: 0 };
    }
    
    const totalWaiting = completed.reduce((sum, p) => sum + p.waitingTime, 0);
    const totalTurnaround = completed.reduce((sum, p) => sum + p.turnaroundTime, 0);
    
    return {
        avgWaitingTime: totalWaiting / completed.length,
        avgTurnaroundTime: totalTurnaround / completed.length,
        cpuUtilization: currentTime > 0 ? (currentTime - completed.length) / currentTime * 100 : 0,
        throughput: currentTime > 0 ? completed.length / currentTime : 0,
    };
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
        const userData = intersect.object.userData;
        if (userData.type === 'process') {
            const process = processes.find(p => p.id === userData.id);
            if (process) {
                showProcessInfo(process);
                return;
            }
        }
    }
}

/**
 * Show process information
 */
function showProcessInfo(process: Process): void {
    const priorityText = process.priority === 1 ? 'High' : process.priority === 2 ? 'Medium' : 'Low';
    infoPanel.innerHTML = `
        <h3 style="color: #00ffff; margin: 0 0 15px 0;">Process ${process.name}</h3>
        <div style="line-height: 1.8;">
            <div><strong>Burst Time:</strong> ${process.burstTime}</div>
            <div><strong>Remaining:</strong> ${process.remainingTime}</div>
            <div><strong>Priority:</strong> ${priorityText}</div>
            <div><strong>State:</strong> ${process.state}</div>
            <div><strong>Waiting Time:</strong> ${process.waitingTime}</div>
        </div>
    `;
    infoPanel.style.display = 'block';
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
 * Get next process based on algorithm
 */
function getNextProcess(): Process | null {
    const ready = processes.filter(p => p.state === 'ready');
    if (ready.length === 0) return null;
    
    switch (currentAlgorithm) {
        case 'fcfs':
            return ready[0];
        case 'sjf':
            return ready.reduce((min, p) => p.remainingTime < min.remainingTime ? p : min);
        case 'priority':
            return ready.reduce((min, p) => p.priority < min.priority ? p : min);
        case 'round_robin':
            return ready[0];
        default:
            return ready[0];
    }
}

/**
 * Simulation step
 */
function simulationStep(): void {
    if (!isRunning) return;
    
    // If no process is running, get next one
    if (!runningProcess) {
        runningProcess = getNextProcess();
        if (runningProcess) {
            runningProcess.state = 'running';
            quantumRemaining = timeQuantum;
            moveProcessToCPU(runningProcess);
        }
    }
    
    // Process execution
    if (runningProcess) {
        runningProcess.remainingTime--;
        
        if (currentAlgorithm === 'round_robin') {
            quantumRemaining--;
        }
        
        // Check if process completed
        if (runningProcess.remainingTime <= 0) {
            runningProcess.state = 'completed';
            runningProcess.turnaroundTime = currentTime - runningProcess.arrivalTime;
            moveProcessToCompleted(runningProcess);
            runningProcess = null;
        }
        // Check if quantum expired (Round Robin)
        else if (currentAlgorithm === 'round_robin' && quantumRemaining <= 0) {
            runningProcess.state = 'ready';
            moveProcessToQueue(runningProcess);
            runningProcess = null;
        }
    }
    
    // Update waiting time for ready processes
    processes.filter(p => p.state === 'ready').forEach(p => p.waitingTime++);
    
    currentTime++;
    updateMetricsPanel();
}

/**
 * Move process to CPU station
 */
function moveProcessToCPU(process: Process): void {
    const targetPos = new THREE.Vector3(0, 2, 0);
    animateProcessMove(process.mesh, targetPos);
    (process.mesh.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.5;
}

/**
 * Move process back to queue
 */
function moveProcessToQueue(process: Process): void {
    const ready = processes.filter(p => p.state === 'ready');
    const angle = (ready.length / 8) * Math.PI * 2 + Math.PI / 2;
    const x = Math.cos(angle) * CONFIG.conveyorRadius;
    const z = Math.sin(angle) * CONFIG.conveyorRadius;
    const targetPos = new THREE.Vector3(x, process.mesh.position.y, z);
    animateProcessMove(process.mesh, targetPos);
    process.angle = angle;
}

/**
 * Move process to completed area
 */
function moveProcessToCompleted(process: Process): void {
    const targetPos = new THREE.Vector3(15, 0, 0);
    animateProcessMove(process.mesh, targetPos);
    (process.mesh.material as THREE.MeshStandardMaterial).color.setHex(CONFIG.colors.completed);
    (process.mesh.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.1;
}

/**
 * Animate process movement
 */
function animateProcessMove(mesh: THREE.Mesh, target: THREE.Vector3): void {
    const start = mesh.position.clone();
    const duration = 500;
    const startTime = Date.now();
    
    function update() {
        const elapsed = Date.now() - startTime;
        const t = Math.min(elapsed / duration, 1);
        const eased = t * (2 - t); // Ease out
        
        mesh.position.lerpVectors(start, target, eased);
        
        if (t < 1) {
            requestAnimationFrame(update);
        }
    }
    
    update();
}

/**
 * Animation loop
 */
function animate(): void {
    requestAnimationFrame(animate);
    
    const delta = clock.getDelta();
    const time = clock.getElapsedTime();
    
    controls.update();
    
    // Animate CPU rings
    cpuStation.children.forEach((child) => {
        if (child.userData.rotationSpeed) {
            child.rotation.z += delta * child.userData.rotationSpeed;
        }
    });
    
    // Pulse running process
    if (runningProcess) {
        const scale = 1 + Math.sin(time * 5) * 0.1;
        runningProcess.mesh.scale.set(scale, scale, scale);
    }
    
    renderer.render(scene, camera);
}

// Export functions for UI controls
export function setAlgorithm(algorithm: SchedulingAlgorithm): void {
    currentAlgorithm = algorithm;
}

export function setTimeQuantum(quantum: number): void {
    timeQuantum = quantum;
}

export function setSimulationSpeed(speed: number): void {
    simulationSpeed = speed;
}

export function startSimulation(): void {
    isRunning = true;
    runSimulationLoop();
}

export function pauseSimulation(): void {
    isRunning = false;
}

export function stepSimulation(): void {
    simulationStep();
}

export function resetSimulation(): void {
    isRunning = false;
    currentTime = 0;
    runningProcess = null;
    
    // Reset all processes
    processes.forEach((p, index) => {
        p.state = 'ready';
        p.remainingTime = p.burstTime;
        p.waitingTime = 0;
        p.turnaroundTime = 0;
        
        const angle = (index / 8) * Math.PI * 2 + Math.PI / 2;
        const x = Math.cos(angle) * CONFIG.conveyorRadius;
        const z = Math.sin(angle) * CONFIG.conveyorRadius;
        p.mesh.position.set(x, p.mesh.position.y, z);
        (p.mesh.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.2;
    });
    
    updateMetricsPanel();
}

function runSimulationLoop(): void {
    if (!isRunning) return;
    
    simulationStep();
    setTimeout(runSimulationLoop, 1000 / simulationSpeed);
}

export function resetCamera(): void {
    camera.position.set(12, 10, 12);
    controls.target.set(0, 0, 0);
    controls.update();
}
