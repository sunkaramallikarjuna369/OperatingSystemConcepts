/**
 * 05_deadlocks - 360° Interactive Visualization
 * 
 * This scene visualizes deadlock concepts using a resource allocation graph.
 * Processes and resources are nodes, edges show requests and assignments.
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';

// Type definitions
interface ProcessNode {
    id: string;
    mesh: THREE.Mesh;
    position: THREE.Vector3;
    heldResources: string[];
    requestedResources: string[];
}

interface ResourceNode {
    id: string;
    mesh: THREE.Mesh;
    position: THREE.Vector3;
    instances: number;
    available: number;
    heldBy: string[];
}

interface Edge {
    from: string;
    to: string;
    type: 'request' | 'assignment';
    line: THREE.Line;
}

// Configuration
const CONFIG = {
    colors: {
        process: 0x4488ff,
        resource: 0xff8844,
        requestEdge: 0xffdd00,
        assignmentEdge: 0x00ff88,
        deadlock: 0xff4444,
        safe: 0x00ff88,
        unsafe: 0xff8844,
        background: 0x050510,
    },
};

// Global state
let scene: THREE.Scene;
let camera: THREE.PerspectiveCamera;
let renderer: THREE.WebGLRenderer;
let controls: OrbitControls;
let clock: THREE.Clock;
let processes: Map<string, ProcessNode> = new Map();
let resources: Map<string, ResourceNode> = new Map();
let edges: Edge[] = [];
let deadlockCycle: string[] = [];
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
    camera.position.set(12, 8, 12);
    
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    container.appendChild(renderer.domElement);
    
    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.5;
    
    clock = new THREE.Clock();
    
    createStarfield();
    createInitialGraph();
    addLighting();
    createInfoPanel(container);
    
    window.addEventListener('resize', () => onWindowResize(container));
    renderer.domElement.addEventListener('click', onMouseClick);
    
    animate();
}

/**
 * Create starfield background
 */
function createStarfield(): void {
    const starsGeometry = new THREE.BufferGeometry();
    const starPositions: number[] = [];
    
    for (let i = 0; i < 2000; i++) {
        starPositions.push(
            (Math.random() - 0.5) * 200,
            (Math.random() - 0.5) * 200,
            (Math.random() - 0.5) * 200
        );
    }
    
    starsGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starPositions, 3));
    
    const starsMaterial = new THREE.PointsMaterial({
        color: 0xffffff,
        size: 0.1,
        transparent: true,
        opacity: 0.8,
    });
    
    const stars = new THREE.Points(starsGeometry, starsMaterial);
    scene.add(stars);
}

/**
 * Create initial resource allocation graph
 */
function createInitialGraph(): void {
    // Create processes
    createProcess('P1', new THREE.Vector3(-5, 2, 0));
    createProcess('P2', new THREE.Vector3(0, 4, 0));
    createProcess('P3', new THREE.Vector3(5, 2, 0));
    
    // Create resources
    createResource('R1', new THREE.Vector3(-3, -2, 0), 1);
    createResource('R2', new THREE.Vector3(3, -2, 0), 1);
    
    // Create initial edges (potential deadlock scenario)
    createEdge('P1', 'R1', 'assignment');
    createEdge('P2', 'R2', 'assignment');
    createEdge('P1', 'R2', 'request');
    createEdge('P2', 'R1', 'request');
}

/**
 * Create a process node
 */
function createProcess(id: string, position: THREE.Vector3): void {
    const geometry = new THREE.SphereGeometry(0.6, 32, 32);
    const material = new THREE.MeshStandardMaterial({
        color: CONFIG.colors.process,
        emissive: CONFIG.colors.process,
        emissiveIntensity: 0.3,
        metalness: 0.5,
        roughness: 0.3,
    });
    
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.copy(position);
    mesh.userData = { type: 'process', id };
    scene.add(mesh);
    
    // Add glow ring
    const ringGeometry = new THREE.RingGeometry(0.7, 0.8, 32);
    const ringMaterial = new THREE.MeshBasicMaterial({
        color: CONFIG.colors.process,
        transparent: true,
        opacity: 0.5,
        side: THREE.DoubleSide,
    });
    const ring = new THREE.Mesh(ringGeometry, ringMaterial);
    ring.position.copy(position);
    scene.add(ring);
    
    processes.set(id, {
        id,
        mesh,
        position,
        heldResources: [],
        requestedResources: [],
    });
}

/**
 * Create a resource node
 */
function createResource(id: string, position: THREE.Vector3, instances: number): void {
    const geometry = new THREE.BoxGeometry(0.8, 0.8, 0.8);
    const material = new THREE.MeshStandardMaterial({
        color: CONFIG.colors.resource,
        emissive: CONFIG.colors.resource,
        emissiveIntensity: 0.3,
        metalness: 0.5,
        roughness: 0.3,
    });
    
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.copy(position);
    mesh.userData = { type: 'resource', id };
    scene.add(mesh);
    
    resources.set(id, {
        id,
        mesh,
        position,
        instances,
        available: instances,
        heldBy: [],
    });
}

/**
 * Create an edge between nodes
 */
function createEdge(from: string, to: string, type: 'request' | 'assignment'): void {
    const fromNode = processes.get(from) || resources.get(from);
    const toNode = processes.get(to) || resources.get(to);
    
    if (!fromNode || !toNode) return;
    
    const points = [fromNode.position.clone(), toNode.position.clone()];
    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    
    const color = type === 'request' ? CONFIG.colors.requestEdge : CONFIG.colors.assignmentEdge;
    const material = new THREE.LineBasicMaterial({
        color,
        linewidth: 2,
    });
    
    if (type === 'request') {
        material.transparent = true;
        material.opacity = 0.7;
    }
    
    const line = new THREE.Line(geometry, material);
    scene.add(line);
    
    edges.push({ from, to, type, line });
    
    // Update node data
    if (type === 'assignment') {
        const resource = resources.get(from);
        const process = processes.get(to);
        if (resource && process) {
            resource.heldBy.push(to);
            resource.available--;
            process.heldResources.push(from);
        }
    } else {
        const process = processes.get(from);
        if (process) {
            process.requestedResources.push(to);
        }
    }
}

/**
 * Add lighting
 */
function addLighting(): void {
    const ambientLight = new THREE.AmbientLight(0x404060, 0.5);
    scene.add(ambientLight);
    
    const pointLight = new THREE.PointLight(0xffffff, 1, 50);
    pointLight.position.set(0, 10, 0);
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
        top: 20px;
        right: 20px;
        width: 280px;
        padding: 20px;
        background: rgba(5, 5, 16, 0.9);
        border: 1px solid #ff4444;
        border-radius: 10px;
        color: white;
        font-family: 'Segoe UI', Arial, sans-serif;
        display: none;
    `;
    container.appendChild(infoPanel);
}

/**
 * Detect deadlock using cycle detection
 */
export function detectDeadlock(): boolean {
    deadlockCycle = [];
    
    // Build adjacency list for wait-for graph
    const waitFor: Map<string, string[]> = new Map();
    
    processes.forEach((_, pid) => {
        waitFor.set(pid, []);
    });
    
    // For each request edge, find who holds the resource
    edges.forEach(edge => {
        if (edge.type === 'request') {
            const resource = resources.get(edge.to);
            if (resource) {
                resource.heldBy.forEach(holder => {
                    if (holder !== edge.from) {
                        waitFor.get(edge.from)?.push(holder);
                    }
                });
            }
        }
    });
    
    // DFS to find cycle
    const visited = new Set<string>();
    const recStack = new Set<string>();
    const path: string[] = [];
    
    function dfs(node: string): boolean {
        visited.add(node);
        recStack.add(node);
        path.push(node);
        
        const neighbors = waitFor.get(node) || [];
        for (const neighbor of neighbors) {
            if (!visited.has(neighbor)) {
                if (dfs(neighbor)) return true;
            } else if (recStack.has(neighbor)) {
                // Found cycle
                const cycleStart = path.indexOf(neighbor);
                deadlockCycle = path.slice(cycleStart);
                return true;
            }
        }
        
        path.pop();
        recStack.delete(node);
        return false;
    }
    
    for (const pid of processes.keys()) {
        if (!visited.has(pid)) {
            if (dfs(pid)) {
                highlightDeadlock();
                return true;
            }
        }
    }
    
    return false;
}

/**
 * Highlight deadlock cycle
 */
function highlightDeadlock(): void {
    // Highlight processes in cycle
    deadlockCycle.forEach(pid => {
        const process = processes.get(pid);
        if (process) {
            (process.mesh.material as THREE.MeshStandardMaterial).emissive.setHex(CONFIG.colors.deadlock);
            (process.mesh.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.8;
        }
    });
    
    // Show deadlock message
    infoPanel.innerHTML = `
        <h3 style="color: #ff4444; margin: 0 0 15px 0;">DEADLOCK DETECTED</h3>
        <p style="line-height: 1.6;">
            Circular wait found: ${deadlockCycle.join(' → ')} → ${deadlockCycle[0]}
        </p>
        <p style="margin-top: 10px; font-size: 0.85rem; color: #ff8888;">
            These processes are waiting forever in a cycle.
        </p>
    `;
    infoPanel.style.display = 'block';
    infoPanel.style.borderColor = '#ff4444';
}

/**
 * Run Banker's Algorithm
 */
export function runBankersAlgorithm(): boolean {
    // Simplified Banker's Algorithm
    const available: Map<string, number> = new Map();
    resources.forEach((r, id) => available.set(id, r.available));
    
    const finished = new Set<string>();
    let changed = true;
    
    while (changed) {
        changed = false;
        
        processes.forEach((process, pid) => {
            if (finished.has(pid)) return;
            
            // Check if process can finish with available resources
            let canFinish = true;
            process.requestedResources.forEach(rid => {
                if ((available.get(rid) || 0) < 1) {
                    canFinish = false;
                }
            });
            
            if (canFinish) {
                finished.add(pid);
                changed = true;
                
                // Release held resources
                process.heldResources.forEach(rid => {
                    available.set(rid, (available.get(rid) || 0) + 1);
                });
            }
        });
    }
    
    const isSafe = finished.size === processes.size;
    
    infoPanel.innerHTML = `
        <h3 style="color: ${isSafe ? '#00ff88' : '#ff8844'}; margin: 0 0 15px 0;">
            ${isSafe ? 'SAFE STATE' : 'UNSAFE STATE'}
        </h3>
        <p style="line-height: 1.6;">
            ${isSafe 
                ? 'All processes can complete without deadlock.' 
                : 'System may enter deadlock. Some processes cannot complete.'}
        </p>
    `;
    infoPanel.style.display = 'block';
    infoPanel.style.borderColor = isSafe ? '#00ff88' : '#ff8844';
    
    return isSafe;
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
    
    const meshes = [...Array.from(processes.values()).map(p => p.mesh),
                    ...Array.from(resources.values()).map(r => r.mesh)];
    const intersects = raycaster.intersectObjects(meshes);
    
    if (intersects.length > 0) {
        const userData = intersects[0].object.userData;
        if (userData.type === 'process') {
            showProcessInfo(userData.id);
        } else if (userData.type === 'resource') {
            showResourceInfo(userData.id);
        }
    }
}

/**
 * Show process info
 */
function showProcessInfo(id: string): void {
    const process = processes.get(id);
    if (!process) return;
    
    infoPanel.innerHTML = `
        <h3 style="color: #4488ff; margin: 0 0 15px 0;">Process ${id}</h3>
        <div style="line-height: 1.8;">
            <div><strong>Holding:</strong> ${process.heldResources.join(', ') || 'None'}</div>
            <div><strong>Requesting:</strong> ${process.requestedResources.join(', ') || 'None'}</div>
        </div>
    `;
    infoPanel.style.display = 'block';
    infoPanel.style.borderColor = '#4488ff';
}

/**
 * Show resource info
 */
function showResourceInfo(id: string): void {
    const resource = resources.get(id);
    if (!resource) return;
    
    infoPanel.innerHTML = `
        <h3 style="color: #ff8844; margin: 0 0 15px 0;">Resource ${id}</h3>
        <div style="line-height: 1.8;">
            <div><strong>Instances:</strong> ${resource.instances}</div>
            <div><strong>Available:</strong> ${resource.available}</div>
            <div><strong>Held by:</strong> ${resource.heldBy.join(', ') || 'None'}</div>
        </div>
    `;
    infoPanel.style.display = 'block';
    infoPanel.style.borderColor = '#ff8844';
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
    
    controls.update();
    
    // Animate process nodes
    processes.forEach(process => {
        process.mesh.rotation.y = time * 0.5;
    });
    
    // Animate resource nodes
    resources.forEach(resource => {
        resource.mesh.rotation.x = time * 0.3;
        resource.mesh.rotation.y = time * 0.5;
    });
    
    // Pulse deadlock cycle
    if (deadlockCycle.length > 0) {
        const pulse = Math.sin(time * 4) * 0.3 + 0.7;
        deadlockCycle.forEach(pid => {
            const process = processes.get(pid);
            if (process) {
                (process.mesh.material as THREE.MeshStandardMaterial).emissiveIntensity = pulse;
            }
        });
    }
    
    renderer.render(scene, camera);
}

/**
 * Reset the visualization
 */
export function resetVisualization(): void {
    deadlockCycle = [];
    
    processes.forEach(process => {
        (process.mesh.material as THREE.MeshStandardMaterial).emissive.setHex(CONFIG.colors.process);
        (process.mesh.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.3;
    });
    
    infoPanel.style.display = 'none';
}

export function resetCamera(): void {
    camera.position.set(12, 8, 12);
    controls.target.set(0, 0, 0);
    controls.update();
}
