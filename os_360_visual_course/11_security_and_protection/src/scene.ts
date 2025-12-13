/**
 * 11_security_and_protection - 360° Interactive Visualization
 * 
 * This scene visualizes security concepts with protection rings and ACLs.
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';

// Type definitions
interface Entity {
    id: string;
    name: string;
    type: 'user' | 'process' | 'resource';
    ring: number; // 0 = kernel, 1 = system, 2 = user
    mesh: THREE.Mesh;
    permissions: string[];
}

interface AccessAttempt {
    from: Entity;
    to: Entity;
    permission: string;
    granted: boolean;
}

// Configuration
const CONFIG = {
    colors: {
        kernel: 0xff4444,
        system: 0xff8844,
        user: 0x4488ff,
        resource: 0x00ff88,
        granted: 0x00ff00,
        denied: 0xff0000,
        background: 0x0a0515,
    },
    ringRadii: [3, 6, 9],
};

// Global state
let scene: THREE.Scene;
let camera: THREE.PerspectiveCamera;
let renderer: THREE.WebGLRenderer;
let controls: OrbitControls;
let clock: THREE.Clock;
let entities: Entity[] = [];
let accessLines: THREE.Line[] = [];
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
    
    createProtectionRings();
    createEntities();
    createPermissionEdges();
    addLighting();
    createInfoPanel(container);
    
    window.addEventListener('resize', () => onWindowResize(container));
    renderer.domElement.addEventListener('click', onMouseClick);
    
    animate();
}

/**
 * Create protection rings
 */
function createProtectionRings(): void {
    const ringColors = [CONFIG.colors.kernel, CONFIG.colors.system, CONFIG.colors.user];
    const ringNames = ['Kernel', 'System', 'User'];
    
    CONFIG.ringRadii.forEach((radius, i) => {
        // Ring wall
        const geometry = new THREE.TorusGeometry(radius, 0.2, 16, 64);
        const material = new THREE.MeshStandardMaterial({
            color: ringColors[i],
            emissive: ringColors[i],
            emissiveIntensity: 0.2,
            transparent: true,
            opacity: 0.6,
        });
        
        const ring = new THREE.Mesh(geometry, material);
        ring.rotation.x = Math.PI / 2;
        scene.add(ring);
        
        // Ring floor
        const floorGeometry = new THREE.RingGeometry(
            i === 0 ? 0 : CONFIG.ringRadii[i - 1] + 0.5,
            radius - 0.5,
            64
        );
        const floorMaterial = new THREE.MeshStandardMaterial({
            color: ringColors[i],
            transparent: true,
            opacity: 0.1,
            side: THREE.DoubleSide,
        });
        const floor = new THREE.Mesh(floorGeometry, floorMaterial);
        floor.rotation.x = -Math.PI / 2;
        floor.position.y = -0.1;
        scene.add(floor);
    });
}

/**
 * Create entities (users, processes, resources)
 */
function createEntities(): void {
    // Kernel resources
    createEntity('kernel_mem', 'Kernel Memory', 'resource', 0, 0, 0, ['root']);
    
    // System services
    createEntity('sys_service', 'System Service', 'process', 1, Math.PI / 4, 0, ['admin', 'root']);
    createEntity('device_driver', 'Device Driver', 'resource', 1, Math.PI, 0, ['admin']);
    
    // User space
    createEntity('user_alice', 'Alice', 'user', 2, 0, 0, ['read', 'write']);
    createEntity('user_bob', 'Bob', 'user', 2, Math.PI / 2, 0, ['read']);
    createEntity('app_process', 'User App', 'process', 2, Math.PI, 0, ['read']);
    createEntity('user_file', 'User File', 'resource', 2, 3 * Math.PI / 2, 0, []);
}

/**
 * Create a single entity
 */
function createEntity(
    id: string,
    name: string,
    type: 'user' | 'process' | 'resource',
    ring: number,
    angle: number,
    yOffset: number,
    permissions: string[]
): Entity {
    const radius = ring === 0 ? 0 : CONFIG.ringRadii[ring] - 1.5;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    
    let geometry: THREE.BufferGeometry;
    let color: number;
    
    if (type === 'user') {
        geometry = new THREE.ConeGeometry(0.4, 0.8, 8);
        color = CONFIG.colors.user;
    } else if (type === 'process') {
        geometry = new THREE.BoxGeometry(0.6, 0.6, 0.6);
        color = CONFIG.colors.system;
    } else {
        geometry = new THREE.SphereGeometry(0.4, 16, 16);
        color = CONFIG.colors.resource;
    }
    
    const material = new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: 0.3,
        metalness: 0.5,
        roughness: 0.5,
    });
    
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, 0.5 + yOffset, z);
    scene.add(mesh);
    
    const entity: Entity = { id, name, type, ring, mesh, permissions };
    mesh.userData = { entity };
    entities.push(entity);
    
    return entity;
}

/**
 * Create permission edges
 */
function createPermissionEdges(): void {
    // Alice can access user file
    createPermissionLine(
        entities.find(e => e.id === 'user_alice')!,
        entities.find(e => e.id === 'user_file')!,
        true
    );
    
    // Bob can read user file
    createPermissionLine(
        entities.find(e => e.id === 'user_bob')!,
        entities.find(e => e.id === 'user_file')!,
        true
    );
    
    // System service can access device driver
    createPermissionLine(
        entities.find(e => e.id === 'sys_service')!,
        entities.find(e => e.id === 'device_driver')!,
        true
    );
}

/**
 * Create a permission line between entities
 */
function createPermissionLine(from: Entity, to: Entity, granted: boolean): void {
    const points = [
        from.mesh.position.clone(),
        to.mesh.position.clone(),
    ];
    
    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    const material = new THREE.LineBasicMaterial({
        color: granted ? CONFIG.colors.granted : CONFIG.colors.denied,
        transparent: true,
        opacity: 0.5,
    });
    
    const line = new THREE.Line(geometry, material);
    scene.add(line);
    accessLines.push(line);
}

/**
 * Add lighting
 */
function addLighting(): void {
    const ambientLight = new THREE.AmbientLight(0x404060, 0.5);
    scene.add(ambientLight);
    
    const pointLight = new THREE.PointLight(0xffffff, 1, 50);
    pointLight.position.set(0, 15, 0);
    scene.add(pointLight);
    
    // Colored accent lights for each ring
    const kernelLight = new THREE.PointLight(CONFIG.colors.kernel, 0.3, 10);
    kernelLight.position.set(0, 2, 0);
    scene.add(kernelLight);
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
        width: 280px;
        padding: 20px;
        background: rgba(10, 5, 21, 0.9);
        border: 1px solid #ff4444;
        border-radius: 10px;
        color: white;
        font-family: 'Segoe UI', Arial, sans-serif;
        display: none;
    `;
    container.appendChild(infoPanel);
}

/**
 * Simulate access attempt
 */
export function simulateAccess(fromId: string, toId: string): void {
    const from = entities.find(e => e.id === fromId);
    const to = entities.find(e => e.id === toId);
    
    if (!from || !to) return;
    
    // Check if access is allowed (simplified)
    const granted = from.ring <= to.ring || from.permissions.includes('admin');
    
    // Animate access attempt
    const points = [from.mesh.position.clone(), to.mesh.position.clone()];
    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    const material = new THREE.LineBasicMaterial({
        color: granted ? CONFIG.colors.granted : CONFIG.colors.denied,
        linewidth: 3,
    });
    
    const line = new THREE.Line(geometry, material);
    scene.add(line);
    
    // Flash the target
    const originalEmissive = (to.mesh.material as THREE.MeshStandardMaterial).emissiveIntensity;
    (to.mesh.material as THREE.MeshStandardMaterial).emissiveIntensity = 1;
    (to.mesh.material as THREE.MeshStandardMaterial).emissive.setHex(
        granted ? CONFIG.colors.granted : CONFIG.colors.denied
    );
    
    setTimeout(() => {
        scene.remove(line);
        (to.mesh.material as THREE.MeshStandardMaterial).emissiveIntensity = originalEmissive;
        (to.mesh.material as THREE.MeshStandardMaterial).emissive.setHex(CONFIG.colors.resource);
    }, 1500);
    
    showAccessResult(from, to, granted);
}

/**
 * Show access result
 */
function showAccessResult(from: Entity, to: Entity, granted: boolean): void {
    infoPanel.innerHTML = `
        <h4 style="color: ${granted ? '#00ff00' : '#ff4444'}; margin: 0 0 15px 0;">
            Access ${granted ? 'Granted' : 'Denied'}
        </h4>
        <div style="line-height: 1.8;">
            <div><strong>Requester:</strong> ${from.name}</div>
            <div><strong>Resource:</strong> ${to.name}</div>
            <div><strong>Requester Ring:</strong> ${from.ring}</div>
            <div><strong>Resource Ring:</strong> ${to.ring}</div>
        </div>
        <p style="margin-top: 15px; font-size: 0.85rem; color: #aaa;">
            ${granted 
                ? 'Permission check passed. Access allowed.'
                : 'Insufficient privileges. Access blocked.'}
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
    
    const meshes = entities.map(e => e.mesh);
    const intersects = raycaster.intersectObjects(meshes);
    
    if (intersects.length > 0) {
        const entity = intersects[0].object.userData.entity as Entity;
        showEntityInfo(entity);
    }
}

/**
 * Show entity info
 */
function showEntityInfo(entity: Entity): void {
    const ringNames = ['Kernel', 'System', 'User'];
    
    infoPanel.innerHTML = `
        <h4 style="color: #ff8844; margin: 0 0 15px 0;">${entity.name}</h4>
        <div style="line-height: 1.8;">
            <div><strong>Type:</strong> ${entity.type}</div>
            <div><strong>Ring:</strong> ${ringNames[entity.ring]} (${entity.ring})</div>
            <div><strong>Permissions:</strong> ${entity.permissions.join(', ') || 'none'}</div>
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
 * Animation loop
 */
function animate(): void {
    requestAnimationFrame(animate);
    
    const time = clock.getElapsedTime();
    
    // Gentle rotation for entities
    entities.forEach(entity => {
        entity.mesh.rotation.y = time * 0.5;
    });
    
    controls.update();
    renderer.render(scene, camera);
}

export function resetCamera(): void {
    camera.position.set(0, 15, 15);
    controls.target.set(0, 0, 0);
    controls.update();
}
