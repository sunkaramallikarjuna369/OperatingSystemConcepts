/**
 * 12_distributed_systems_and_networking - 360° Interactive Visualization
 * 
 * This scene visualizes distributed systems with network nodes and messages.
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';

// Type definitions
interface NetworkNode {
    id: string;
    name: string;
    type: 'server' | 'client';
    isLeader: boolean;
    isAlive: boolean;
    logicalClock: number;
    mesh: THREE.Mesh;
    position: THREE.Vector3;
    connections: string[];
}

interface Message {
    from: string;
    to: string;
    content: string;
    mesh: THREE.Mesh;
    progress: number;
}

// Configuration
const CONFIG = {
    colors: {
        server: 0x4488ff,
        client: 0x00ff88,
        leader: 0xffdd00,
        link: 0x00ffff,
        message: 0xff8844,
        failed: 0xff4444,
        background: 0x050510,
    },
};

// Global state
let scene: THREE.Scene;
let camera: THREE.PerspectiveCamera;
let renderer: THREE.WebGLRenderer;
let controls: OrbitControls;
let clock: THREE.Clock;
let nodes: Map<string, NetworkNode> = new Map();
let links: THREE.Line[] = [];
let messages: Message[] = [];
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
    camera.position.set(0, 20, 25);
    
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    container.appendChild(renderer.domElement);
    
    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    
    clock = new THREE.Clock();
    
    createNetwork();
    createStarfield();
    addLighting();
    createInfoPanel(container);
    
    window.addEventListener('resize', () => onWindowResize(container));
    renderer.domElement.addEventListener('click', onMouseClick);
    
    animate();
}

/**
 * Create the network of nodes
 */
function createNetwork(): void {
    // Create server nodes in a ring
    const serverPositions = [
        { x: 0, z: 0, name: 'Server-1', isLeader: true },
        { x: 8, z: 0, name: 'Server-2', isLeader: false },
        { x: 4, z: 7, name: 'Server-3', isLeader: false },
        { x: -4, z: 7, name: 'Server-4', isLeader: false },
        { x: -8, z: 0, name: 'Server-5', isLeader: false },
    ];
    
    serverPositions.forEach((pos, i) => {
        createNode(`server-${i + 1}`, pos.name, 'server', pos.x, pos.z, pos.isLeader);
    });
    
    // Create client nodes
    const clientPositions = [
        { x: 12, z: 5, name: 'Client-A' },
        { x: 10, z: -6, name: 'Client-B' },
        { x: -10, z: -6, name: 'Client-C' },
    ];
    
    clientPositions.forEach((pos, i) => {
        createNode(`client-${i + 1}`, pos.name, 'client', pos.x, pos.z, false);
    });
    
    // Create connections
    createLink('server-1', 'server-2');
    createLink('server-1', 'server-3');
    createLink('server-1', 'server-4');
    createLink('server-1', 'server-5');
    createLink('server-2', 'server-3');
    createLink('server-4', 'server-5');
    createLink('client-1', 'server-2');
    createLink('client-2', 'server-2');
    createLink('client-3', 'server-5');
}

/**
 * Create a network node
 */
function createNode(
    id: string,
    name: string,
    type: 'server' | 'client',
    x: number,
    z: number,
    isLeader: boolean
): void {
    const radius = type === 'server' ? 1 : 0.6;
    const color = isLeader ? CONFIG.colors.leader : (type === 'server' ? CONFIG.colors.server : CONFIG.colors.client);
    
    const geometry = new THREE.SphereGeometry(radius, 32, 32);
    const material = new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: 0.3,
        metalness: 0.5,
        roughness: 0.5,
    });
    
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, 0, z);
    scene.add(mesh);
    
    // Add leader crown
    if (isLeader) {
        const crownGeometry = new THREE.TorusGeometry(1.3, 0.1, 8, 32);
        const crownMaterial = new THREE.MeshBasicMaterial({
            color: CONFIG.colors.leader,
            transparent: true,
            opacity: 0.6,
        });
        const crown = new THREE.Mesh(crownGeometry, crownMaterial);
        crown.rotation.x = Math.PI / 2;
        crown.position.y = 1.5;
        mesh.add(crown);
    }
    
    const node: NetworkNode = {
        id,
        name,
        type,
        isLeader,
        isAlive: true,
        logicalClock: 0,
        mesh,
        position: new THREE.Vector3(x, 0, z),
        connections: [],
    };
    
    mesh.userData = { node };
    nodes.set(id, node);
}

/**
 * Create a network link between nodes
 */
function createLink(fromId: string, toId: string): void {
    const from = nodes.get(fromId);
    const to = nodes.get(toId);
    
    if (!from || !to) return;
    
    from.connections.push(toId);
    to.connections.push(fromId);
    
    const points = [from.position.clone(), to.position.clone()];
    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    const material = new THREE.LineBasicMaterial({
        color: CONFIG.colors.link,
        transparent: true,
        opacity: 0.4,
    });
    
    const line = new THREE.Line(geometry, material);
    scene.add(line);
    links.push(line);
}

/**
 * Create starfield background
 */
function createStarfield(): void {
    const starGeometry = new THREE.BufferGeometry();
    const starCount = 1000;
    const positions = new Float32Array(starCount * 3);
    
    for (let i = 0; i < starCount * 3; i += 3) {
        positions[i] = (Math.random() - 0.5) * 200;
        positions[i + 1] = (Math.random() - 0.5) * 200;
        positions[i + 2] = (Math.random() - 0.5) * 200;
    }
    
    starGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    
    const starMaterial = new THREE.PointsMaterial({
        color: 0xffffff,
        size: 0.2,
        transparent: true,
        opacity: 0.6,
    });
    
    const stars = new THREE.Points(starGeometry, starMaterial);
    scene.add(stars);
}

/**
 * Add lighting
 */
function addLighting(): void {
    const ambientLight = new THREE.AmbientLight(0x404060, 0.5);
    scene.add(ambientLight);
    
    const pointLight = new THREE.PointLight(0xffffff, 1, 100);
    pointLight.position.set(0, 20, 0);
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
        background: rgba(5, 5, 16, 0.9);
        border: 1px solid #4488ff;
        border-radius: 10px;
        color: white;
        font-family: 'Segoe UI', Arial, sans-serif;
        display: none;
    `;
    container.appendChild(infoPanel);
}

/**
 * Send a message between nodes
 */
export function sendMessage(fromId: string, toId: string): void {
    const from = nodes.get(fromId);
    const to = nodes.get(toId);
    
    if (!from || !to || !from.isAlive || !to.isAlive) return;
    
    // Increment logical clock
    from.logicalClock++;
    
    // Create message visualization
    const geometry = new THREE.SphereGeometry(0.3, 16, 16);
    const material = new THREE.MeshBasicMaterial({
        color: CONFIG.colors.message,
        transparent: true,
        opacity: 0.8,
    });
    
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.copy(from.position);
    scene.add(mesh);
    
    messages.push({
        from: fromId,
        to: toId,
        content: `Clock: ${from.logicalClock}`,
        mesh,
        progress: 0,
    });
}

/**
 * Fail a node
 */
export function failNode(nodeId: string): void {
    const node = nodes.get(nodeId);
    if (!node) return;
    
    node.isAlive = false;
    (node.mesh.material as THREE.MeshStandardMaterial).color.setHex(CONFIG.colors.failed);
    (node.mesh.material as THREE.MeshStandardMaterial).emissive.setHex(CONFIG.colors.failed);
    (node.mesh.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.1;
    
    // If leader failed, trigger election
    if (node.isLeader) {
        node.isLeader = false;
        setTimeout(() => electLeader(), 1000);
    }
}

/**
 * Recover a node
 */
export function recoverNode(nodeId: string): void {
    const node = nodes.get(nodeId);
    if (!node) return;
    
    node.isAlive = true;
    const color = node.type === 'server' ? CONFIG.colors.server : CONFIG.colors.client;
    (node.mesh.material as THREE.MeshStandardMaterial).color.setHex(color);
    (node.mesh.material as THREE.MeshStandardMaterial).emissive.setHex(color);
    (node.mesh.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.3;
}

/**
 * Elect a new leader
 */
export function electLeader(): void {
    // Simple election: first alive server becomes leader
    for (const [id, node] of nodes) {
        if (node.type === 'server' && node.isAlive && !node.isLeader) {
            node.isLeader = true;
            (node.mesh.material as THREE.MeshStandardMaterial).color.setHex(CONFIG.colors.leader);
            (node.mesh.material as THREE.MeshStandardMaterial).emissive.setHex(CONFIG.colors.leader);
            
            // Add crown
            const crownGeometry = new THREE.TorusGeometry(1.3, 0.1, 8, 32);
            const crownMaterial = new THREE.MeshBasicMaterial({
                color: CONFIG.colors.leader,
                transparent: true,
                opacity: 0.6,
            });
            const crown = new THREE.Mesh(crownGeometry, crownMaterial);
            crown.rotation.x = Math.PI / 2;
            crown.position.y = 1.5;
            node.mesh.add(crown);
            
            showInfo('Leader Election', `${node.name} elected as new leader`);
            break;
        }
    }
}

/**
 * Show info
 */
function showInfo(title: string, message: string): void {
    infoPanel.innerHTML = `
        <h4 style="color: #4488ff; margin: 0 0 15px 0;">${title}</h4>
        <p style="line-height: 1.6;">${message}</p>
    `;
    infoPanel.style.display = 'block';
}

/**
 * Show node info
 */
function showNodeInfo(node: NetworkNode): void {
    const status = node.isAlive ? 'Online' : 'Offline';
    const statusColor = node.isAlive ? '#00ff88' : '#ff4444';
    
    infoPanel.innerHTML = `
        <h4 style="color: #4488ff; margin: 0 0 15px 0;">${node.name}</h4>
        <div style="line-height: 1.8;">
            <div><strong>Type:</strong> ${node.type}</div>
            <div><strong>Status:</strong> <span style="color: ${statusColor};">${status}</span></div>
            <div><strong>Leader:</strong> ${node.isLeader ? 'Yes' : 'No'}</div>
            <div><strong>Logical Clock:</strong> ${node.logicalClock}</div>
            <div><strong>Connections:</strong> ${node.connections.length}</div>
        </div>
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
    
    const meshes = Array.from(nodes.values()).map(n => n.mesh);
    const intersects = raycaster.intersectObjects(meshes);
    
    if (intersects.length > 0) {
        const node = intersects[0].object.userData.node as NetworkNode;
        showNodeInfo(node);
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
 * Animation loop
 */
function animate(): void {
    requestAnimationFrame(animate);
    
    const delta = clock.getDelta();
    
    // Animate messages
    messages.forEach((msg, index) => {
        msg.progress += delta * 0.5;
        
        if (msg.progress >= 1) {
            scene.remove(msg.mesh);
            messages.splice(index, 1);
            
            // Update receiver's clock
            const to = nodes.get(msg.to);
            if (to) {
                to.logicalClock++;
            }
        } else {
            const from = nodes.get(msg.from);
            const to = nodes.get(msg.to);
            if (from && to) {
                msg.mesh.position.lerpVectors(from.position, to.position, msg.progress);
            }
        }
    });
    
    // Gentle node animation
    nodes.forEach(node => {
        if (node.isAlive) {
            node.mesh.rotation.y += delta * 0.5;
        }
    });
    
    controls.update();
    renderer.render(scene, camera);
}

export function resetCamera(): void {
    camera.position.set(0, 20, 25);
    controls.target.set(0, 0, 0);
    controls.update();
}
