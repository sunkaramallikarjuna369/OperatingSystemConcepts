/**
 * 09_io_and_device_management - 360° Interactive Visualization
 * 
 * This scene visualizes I/O concepts including interrupts, polling, and DMA.
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';

// Type definitions
interface Device {
    name: string;
    type: string;
    mesh: THREE.Mesh;
    interruptLine: THREE.Line;
    position: THREE.Vector3;
    color: number;
    active: boolean;
}

// Configuration
const CONFIG = {
    colors: {
        cpu: 0x00ffff,
        memory: 0x00ff88,
        disk: 0xff8844,
        keyboard: 0x4488ff,
        network: 0xaa44ff,
        display: 0xffdd00,
        interrupt: 0xff4444,
        dma: 0xffaa00,
        background: 0x0a0a1a,
    },
};

// Global state
let scene: THREE.Scene;
let camera: THREE.PerspectiveCamera;
let renderer: THREE.WebGLRenderer;
let controls: OrbitControls;
let clock: THREE.Clock;
let cpu: THREE.Mesh;
let memory: THREE.Mesh;
let devices: Device[] = [];
let interruptPulses: THREE.Mesh[] = [];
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
    
    createCPU();
    createMemory();
    createDevices();
    createDataBus();
    addLighting();
    createInfoPanel(container);
    
    window.addEventListener('resize', () => onWindowResize(container));
    renderer.domElement.addEventListener('click', onMouseClick);
    
    animate();
}

/**
 * Create the CPU
 */
function createCPU(): void {
    const geometry = new THREE.BoxGeometry(3, 1.5, 3);
    const material = new THREE.MeshStandardMaterial({
        color: CONFIG.colors.cpu,
        emissive: CONFIG.colors.cpu,
        emissiveIntensity: 0.3,
        metalness: 0.7,
        roughness: 0.3,
    });
    
    cpu = new THREE.Mesh(geometry, material);
    cpu.position.set(0, 0, 0);
    cpu.userData = { type: 'cpu', name: 'CPU' };
    scene.add(cpu);
    
    // CPU glow ring
    const ringGeometry = new THREE.RingGeometry(2, 2.3, 32);
    const ringMaterial = new THREE.MeshBasicMaterial({
        color: CONFIG.colors.cpu,
        transparent: true,
        opacity: 0.3,
        side: THREE.DoubleSide,
    });
    const ring = new THREE.Mesh(ringGeometry, ringMaterial);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.8;
    scene.add(ring);
}

/**
 * Create memory module
 */
function createMemory(): void {
    const geometry = new THREE.BoxGeometry(4, 1, 2);
    const material = new THREE.MeshStandardMaterial({
        color: CONFIG.colors.memory,
        emissive: CONFIG.colors.memory,
        emissiveIntensity: 0.2,
        metalness: 0.5,
        roughness: 0.5,
    });
    
    memory = new THREE.Mesh(geometry, material);
    memory.position.set(0, 0, -8);
    memory.userData = { type: 'memory', name: 'RAM' };
    scene.add(memory);
}

/**
 * Create I/O devices
 */
function createDevices(): void {
    const deviceConfigs = [
        { name: 'Disk', type: 'storage', color: CONFIG.colors.disk, angle: 0 },
        { name: 'Keyboard', type: 'input', color: CONFIG.colors.keyboard, angle: Math.PI / 2 },
        { name: 'Network', type: 'network', color: CONFIG.colors.network, angle: Math.PI },
        { name: 'Display', type: 'output', color: CONFIG.colors.display, angle: 3 * Math.PI / 2 },
    ];
    
    const radius = 10;
    
    deviceConfigs.forEach(config => {
        const x = Math.cos(config.angle) * radius;
        const z = Math.sin(config.angle) * radius;
        
        // Device mesh
        const geometry = new THREE.BoxGeometry(2, 1.5, 2);
        const material = new THREE.MeshStandardMaterial({
            color: config.color,
            emissive: config.color,
            emissiveIntensity: 0.2,
            metalness: 0.5,
            roughness: 0.5,
        });
        
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.set(x, 0, z);
        mesh.userData = { type: 'device', name: config.name };
        scene.add(mesh);
        
        // Interrupt line
        const linePoints = [
            new THREE.Vector3(x, 0.5, z),
            new THREE.Vector3(0, 0.5, 0),
        ];
        const lineGeometry = new THREE.BufferGeometry().setFromPoints(linePoints);
        const lineMaterial = new THREE.LineBasicMaterial({
            color: 0x666688,
            transparent: true,
            opacity: 0.5,
        });
        const line = new THREE.Line(lineGeometry, lineMaterial);
        scene.add(line);
        
        devices.push({
            name: config.name,
            type: config.type,
            mesh,
            interruptLine: line,
            position: new THREE.Vector3(x, 0, z),
            color: config.color,
            active: false,
        });
    });
}

/**
 * Create data bus visualization
 */
function createDataBus(): void {
    // Bus from CPU to memory
    const busGeometry = new THREE.BoxGeometry(0.5, 0.1, 7);
    const busMaterial = new THREE.MeshStandardMaterial({
        color: 0x444466,
        emissive: 0x222244,
        emissiveIntensity: 0.3,
    });
    const bus = new THREE.Mesh(busGeometry, busMaterial);
    bus.position.set(0, 0.5, -4);
    scene.add(bus);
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
    
    // Colored accent lights
    const cpuLight = new THREE.PointLight(CONFIG.colors.cpu, 0.5, 15);
    cpuLight.position.set(0, 3, 0);
    scene.add(cpuLight);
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
        background: rgba(10, 10, 26, 0.9);
        border: 1px solid #00ffff;
        border-radius: 10px;
        color: white;
        font-family: 'Segoe UI', Arial, sans-serif;
        display: none;
    `;
    container.appendChild(infoPanel);
}

/**
 * Trigger an interrupt from a device
 */
export function triggerInterrupt(deviceIndex: number): void {
    if (deviceIndex < 0 || deviceIndex >= devices.length) return;
    
    const device = devices[deviceIndex];
    device.active = true;
    
    // Highlight interrupt line
    (device.interruptLine.material as THREE.LineBasicMaterial).color.setHex(CONFIG.colors.interrupt);
    (device.interruptLine.material as THREE.LineBasicMaterial).opacity = 1;
    
    // Create pulse
    const pulseGeometry = new THREE.SphereGeometry(0.3, 16, 16);
    const pulseMaterial = new THREE.MeshBasicMaterial({
        color: CONFIG.colors.interrupt,
        transparent: true,
        opacity: 0.8,
    });
    const pulse = new THREE.Mesh(pulseGeometry, pulseMaterial);
    pulse.position.copy(device.position);
    pulse.position.y = 0.5;
    pulse.userData = { target: new THREE.Vector3(0, 0.5, 0), speed: 0.1 };
    scene.add(pulse);
    interruptPulses.push(pulse);
    
    // Show info
    showDeviceInfo(device, 'INTERRUPT TRIGGERED');
    
    // Reset after delay
    setTimeout(() => {
        device.active = false;
        (device.interruptLine.material as THREE.LineBasicMaterial).color.setHex(0x666688);
        (device.interruptLine.material as THREE.LineBasicMaterial).opacity = 0.5;
    }, 2000);
}

/**
 * Demonstrate DMA transfer
 */
export function demonstrateDMA(): void {
    // Create DMA path visualization
    const dmaGeometry = new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
            devices[0].position.clone().setY(1),
            new THREE.Vector3(5, 3, -4),
            memory.position.clone().setY(1),
        ]),
        20, 0.2, 8, false
    );
    
    const dmaMaterial = new THREE.MeshBasicMaterial({
        color: CONFIG.colors.dma,
        transparent: true,
        opacity: 0.6,
    });
    
    const dmaPath = new THREE.Mesh(dmaGeometry, dmaMaterial);
    scene.add(dmaPath);
    
    // Animate data packet
    const packetGeometry = new THREE.BoxGeometry(0.5, 0.5, 0.5);
    const packetMaterial = new THREE.MeshBasicMaterial({ color: CONFIG.colors.dma });
    const packet = new THREE.Mesh(packetGeometry, packetMaterial);
    packet.position.copy(devices[0].position);
    packet.position.y = 1;
    scene.add(packet);
    
    // Simple animation
    let progress = 0;
    const animateDMA = () => {
        progress += 0.02;
        if (progress <= 1) {
            const curve = new THREE.CatmullRomCurve3([
                devices[0].position.clone().setY(1),
                new THREE.Vector3(5, 3, -4),
                memory.position.clone().setY(1),
            ]);
            packet.position.copy(curve.getPoint(progress));
            requestAnimationFrame(animateDMA);
        } else {
            scene.remove(packet);
            scene.remove(dmaPath);
        }
    };
    animateDMA();
    
    showInfo('DMA Transfer', 'Data transfers directly from disk to memory, bypassing the CPU.');
}

/**
 * Show device info
 */
function showDeviceInfo(device: Device, status: string): void {
    infoPanel.innerHTML = `
        <h3 style="color: #${device.color.toString(16)}; margin: 0 0 15px 0;">${device.name}</h3>
        <div style="line-height: 1.8;">
            <div><strong>Type:</strong> ${device.type}</div>
            <div><strong>Status:</strong> <span style="color: #ff4444;">${status}</span></div>
        </div>
        <p style="margin-top: 15px; font-size: 0.85rem; color: #aaa;">
            The device sends an interrupt signal to the CPU to request attention.
        </p>
    `;
    infoPanel.style.display = 'block';
}

/**
 * Show general info
 */
function showInfo(title: string, message: string): void {
    infoPanel.innerHTML = `
        <h3 style="color: #ffaa00; margin: 0 0 15px 0;">${title}</h3>
        <p style="line-height: 1.6;">${message}</p>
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
    
    const meshes = [cpu, memory, ...devices.map(d => d.mesh)];
    const intersects = raycaster.intersectObjects(meshes);
    
    if (intersects.length > 0) {
        const userData = intersects[0].object.userData;
        if (userData.type === 'device') {
            const deviceIndex = devices.findIndex(d => d.name === userData.name);
            if (deviceIndex !== -1) {
                triggerInterrupt(deviceIndex);
            }
        } else if (userData.type === 'cpu') {
            showInfo('CPU', 'The CPU processes all I/O requests and handles interrupts from devices.');
        } else if (userData.type === 'memory') {
            showInfo('RAM', 'Main memory stores data being transferred to/from devices.');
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
    
    // Animate CPU
    cpu.rotation.y = time * 0.2;
    
    // Animate interrupt pulses
    interruptPulses.forEach((pulse, index) => {
        const target = pulse.userData.target as THREE.Vector3;
        pulse.position.lerp(target, pulse.userData.speed);
        
        if (pulse.position.distanceTo(target) < 0.5) {
            scene.remove(pulse);
            interruptPulses.splice(index, 1);
            
            // Flash CPU
            (cpu.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.8;
            setTimeout(() => {
                (cpu.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.3;
            }, 200);
        }
    });
    
    controls.update();
    renderer.render(scene, camera);
}

export function resetCamera(): void {
    camera.position.set(0, 15, 20);
    controls.target.set(0, 0, 0);
    controls.update();
}
