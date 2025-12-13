/**
 * 13_virtualization_and_containers - 360° Interactive Visualization
 * 
 * This scene visualizes virtualization with VMs and containers.
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';

// Type definitions
interface PhysicalHost {
    id: string;
    name: string;
    mesh: THREE.Group;
    vms: VirtualMachine[];
    containers: Container[];
    resources: { cpu: number; ram: number };
}

interface VirtualMachine {
    id: string;
    name: string;
    mesh: THREE.Mesh;
    cpuAlloc: number;
    ramAlloc: number;
}

interface Container {
    id: string;
    name: string;
    mesh: THREE.Mesh;
    image: string;
}

// Configuration
const CONFIG = {
    colors: {
        host: 0x888899,
        hypervisor: 0xaa44ff,
        vm: 0x4488ff,
        guestOS: 0x00ffff,
        container: 0x00ff88,
        runtime: 0xff8844,
        kernel: 0xffdd00,
        background: 0x080812,
    },
};

// Global state
let scene: THREE.Scene;
let camera: THREE.PerspectiveCamera;
let renderer: THREE.WebGLRenderer;
let controls: OrbitControls;
let clock: THREE.Clock;
let hosts: PhysicalHost[] = [];
let viewMode: 'compact' | 'exploded' = 'compact';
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
    camera.position.set(0, 15, 20);
    
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    container.appendChild(renderer.domElement);
    
    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    
    clock = new THREE.Clock();
    
    createDataCenter();
    addLighting();
    createInfoPanel(container);
    
    window.addEventListener('resize', () => onWindowResize(container));
    renderer.domElement.addEventListener('click', onMouseClick);
    
    animate();
}

/**
 * Create the data center with hosts
 */
function createDataCenter(): void {
    // Create two physical hosts
    createHost('host-1', 'Physical Host 1', -8, 0);
    createHost('host-2', 'Physical Host 2', 8, 0);
}

/**
 * Create a physical host
 */
function createHost(id: string, name: string, x: number, z: number): void {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    
    // Host tower
    const hostGeometry = new THREE.BoxGeometry(6, 8, 4);
    const hostMaterial = new THREE.MeshStandardMaterial({
        color: CONFIG.colors.host,
        metalness: 0.6,
        roughness: 0.4,
    });
    const hostMesh = new THREE.Mesh(hostGeometry, hostMaterial);
    hostMesh.position.y = 4;
    group.add(hostMesh);
    
    // Hypervisor layer
    const hypervisorGeometry = new THREE.BoxGeometry(5.5, 0.3, 3.5);
    const hypervisorMaterial = new THREE.MeshStandardMaterial({
        color: CONFIG.colors.hypervisor,
        emissive: CONFIG.colors.hypervisor,
        emissiveIntensity: 0.2,
    });
    const hypervisor = new THREE.Mesh(hypervisorGeometry, hypervisorMaterial);
    hypervisor.position.y = 1;
    group.add(hypervisor);
    
    // Shared kernel (for containers)
    const kernelGeometry = new THREE.BoxGeometry(5.5, 0.2, 3.5);
    const kernelMaterial = new THREE.MeshStandardMaterial({
        color: CONFIG.colors.kernel,
        emissive: CONFIG.colors.kernel,
        emissiveIntensity: 0.3,
    });
    const kernel = new THREE.Mesh(kernelGeometry, kernelMaterial);
    kernel.position.y = 0.5;
    group.add(kernel);
    
    scene.add(group);
    
    const host: PhysicalHost = {
        id,
        name,
        mesh: group,
        vms: [],
        containers: [],
        resources: { cpu: 100, ram: 100 },
    };
    
    group.userData = { host };
    hosts.push(host);
    
    // Add initial VMs and containers
    if (id === 'host-1') {
        createVM(host, 'vm-1', 'VM-1', -1.5, 3);
        createVM(host, 'vm-2', 'VM-2', 1.5, 3);
        createContainer(host, 'container-1', 'nginx', -1.5, 6);
        createContainer(host, 'container-2', 'redis', 0, 6);
        createContainer(host, 'container-3', 'app', 1.5, 6);
    } else {
        createVM(host, 'vm-3', 'VM-3', 0, 3);
        createContainer(host, 'container-4', 'postgres', -1, 6);
        createContainer(host, 'container-5', 'api', 1, 6);
    }
}

/**
 * Create a virtual machine
 */
function createVM(host: PhysicalHost, id: string, name: string, localX: number, localY: number): void {
    const vmGeometry = new THREE.BoxGeometry(2, 1.5, 2);
    const vmMaterial = new THREE.MeshStandardMaterial({
        color: CONFIG.colors.vm,
        emissive: CONFIG.colors.vm,
        emissiveIntensity: 0.2,
        transparent: true,
        opacity: 0.9,
    });
    
    const vmMesh = new THREE.Mesh(vmGeometry, vmMaterial);
    vmMesh.position.set(localX, localY, 0);
    host.mesh.add(vmMesh);
    
    // Guest OS layer inside VM
    const osGeometry = new THREE.BoxGeometry(1.8, 0.2, 1.8);
    const osMaterial = new THREE.MeshBasicMaterial({
        color: CONFIG.colors.guestOS,
        transparent: true,
        opacity: 0.7,
    });
    const os = new THREE.Mesh(osGeometry, osMaterial);
    os.position.y = -0.5;
    vmMesh.add(os);
    
    const vm: VirtualMachine = {
        id,
        name,
        mesh: vmMesh,
        cpuAlloc: 25,
        ramAlloc: 25,
    };
    
    vmMesh.userData = { vm, type: 'vm' };
    host.vms.push(vm);
}

/**
 * Create a container
 */
function createContainer(host: PhysicalHost, id: string, image: string, localX: number, localY: number): void {
    const containerGeometry = new THREE.BoxGeometry(1, 0.8, 1);
    const containerMaterial = new THREE.MeshStandardMaterial({
        color: CONFIG.colors.container,
        emissive: CONFIG.colors.container,
        emissiveIntensity: 0.3,
    });
    
    const containerMesh = new THREE.Mesh(containerGeometry, containerMaterial);
    containerMesh.position.set(localX, localY, 0);
    host.mesh.add(containerMesh);
    
    const container: Container = {
        id,
        name: image,
        mesh: containerMesh,
        image,
    };
    
    containerMesh.userData = { container, type: 'container' };
    host.containers.push(container);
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
    
    // Accent lights
    const purpleLight = new THREE.PointLight(CONFIG.colors.hypervisor, 0.5, 30);
    purpleLight.position.set(0, 10, 0);
    scene.add(purpleLight);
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
        background: rgba(8, 8, 18, 0.9);
        border: 1px solid #aa44ff;
        border-radius: 10px;
        color: white;
        font-family: 'Segoe UI', Arial, sans-serif;
        display: none;
    `;
    container.appendChild(infoPanel);
}

/**
 * Toggle view mode
 */
export function toggleViewMode(): void {
    viewMode = viewMode === 'compact' ? 'exploded' : 'compact';
    
    hosts.forEach(host => {
        const offset = viewMode === 'exploded' ? 2 : 0;
        
        host.vms.forEach(vm => {
            vm.mesh.position.y += (viewMode === 'exploded' ? -1 : 1);
        });
        
        host.containers.forEach(container => {
            container.mesh.position.y += (viewMode === 'exploded' ? 1 : -1);
        });
    });
}

/**
 * Show host info
 */
function showHostInfo(host: PhysicalHost): void {
    infoPanel.innerHTML = `
        <h4 style="color: #aa44ff; margin: 0 0 15px 0;">${host.name}</h4>
        <div style="line-height: 1.8;">
            <div><strong>VMs:</strong> ${host.vms.length}</div>
            <div><strong>Containers:</strong> ${host.containers.length}</div>
            <div><strong>CPU Available:</strong> ${host.resources.cpu}%</div>
            <div><strong>RAM Available:</strong> ${host.resources.ram}%</div>
        </div>
        <p style="margin-top: 15px; font-size: 0.85rem; color: #aaa;">
            Physical host running hypervisor and container runtime.
        </p>
    `;
    infoPanel.style.display = 'block';
}

/**
 * Show VM info
 */
function showVMInfo(vm: VirtualMachine): void {
    infoPanel.innerHTML = `
        <h4 style="color: #4488ff; margin: 0 0 15px 0;">${vm.name}</h4>
        <div style="line-height: 1.8;">
            <div><strong>Type:</strong> Virtual Machine</div>
            <div><strong>CPU Allocated:</strong> ${vm.cpuAlloc}%</div>
            <div><strong>RAM Allocated:</strong> ${vm.ramAlloc}%</div>
            <div><strong>Has Own Kernel:</strong> Yes</div>
        </div>
        <p style="margin-top: 15px; font-size: 0.85rem; color: #aaa;">
            Full isolation with dedicated guest OS and kernel.
        </p>
    `;
    infoPanel.style.display = 'block';
}

/**
 * Show container info
 */
function showContainerInfo(container: Container): void {
    infoPanel.innerHTML = `
        <h4 style="color: #00ff88; margin: 0 0 15px 0;">${container.name}</h4>
        <div style="line-height: 1.8;">
            <div><strong>Type:</strong> Container</div>
            <div><strong>Image:</strong> ${container.image}</div>
            <div><strong>Shares Kernel:</strong> Yes</div>
            <div><strong>Isolation:</strong> Namespaces + Cgroups</div>
        </div>
        <p style="margin-top: 15px; font-size: 0.85rem; color: #aaa;">
            Lightweight isolation sharing host kernel.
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
    
    // Collect all clickable objects
    const clickables: THREE.Object3D[] = [];
    hosts.forEach(host => {
        clickables.push(host.mesh);
        host.vms.forEach(vm => clickables.push(vm.mesh));
        host.containers.forEach(c => clickables.push(c.mesh));
    });
    
    const intersects = raycaster.intersectObjects(clickables, true);
    
    if (intersects.length > 0) {
        let obj = intersects[0].object;
        
        // Walk up to find userData
        while (obj && !obj.userData.type && obj.parent) {
            obj = obj.parent as THREE.Object3D;
        }
        
        if (obj.userData.type === 'vm') {
            showVMInfo(obj.userData.vm);
        } else if (obj.userData.type === 'container') {
            showContainerInfo(obj.userData.container);
        } else if (obj.userData.host) {
            showHostInfo(obj.userData.host);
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
 * Animation loop
 */
function animate(): void {
    requestAnimationFrame(animate);
    
    const time = clock.getElapsedTime();
    
    // Gentle floating animation for containers
    hosts.forEach(host => {
        host.containers.forEach((container, i) => {
            container.mesh.position.y += Math.sin(time * 2 + i) * 0.001;
        });
    });
    
    controls.update();
    renderer.render(scene, camera);
}

export function resetCamera(): void {
    camera.position.set(0, 15, 20);
    controls.target.set(0, 0, 0);
    controls.update();
}
