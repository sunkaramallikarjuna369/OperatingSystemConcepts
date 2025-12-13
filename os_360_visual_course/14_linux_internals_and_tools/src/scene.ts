/**
 * 14_linux_internals_and_tools - 360° Interactive Visualization
 * 
 * This scene visualizes Linux tools orbiting around the kernel core.
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';

// Type definitions
interface LinuxTool {
    name: string;
    category: string;
    description: string;
    command: string;
    output: string[];
    mesh: THREE.Group;
    angle: number;
    radius: number;
}

// Configuration
const CONFIG = {
    colors: {
        kernel: 0xff8844,
        process: 0x00ff88,
        memory: 0x00ffff,
        io: 0xffdd00,
        network: 0xaa44ff,
        debug: 0xff4444,
        terminal: 0x1a1a2e,
        text: 0x00ff00,
        background: 0x050508,
    },
};

// Global state
let scene: THREE.Scene;
let camera: THREE.PerspectiveCamera;
let renderer: THREE.WebGLRenderer;
let controls: OrbitControls;
let clock: THREE.Clock;
let kernel: THREE.Mesh;
let tools: LinuxTool[] = [];
let selectedTool: LinuxTool | null = null;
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
    camera.position.set(0, 10, 20);
    
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    container.appendChild(renderer.domElement);
    
    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    
    clock = new THREE.Clock();
    
    createKernel();
    createTools();
    createStarfield();
    addLighting();
    createInfoPanel(container);
    
    window.addEventListener('resize', () => onWindowResize(container));
    renderer.domElement.addEventListener('click', onMouseClick);
    
    animate();
}

/**
 * Create the kernel core
 */
function createKernel(): void {
    const geometry = new THREE.SphereGeometry(3, 32, 32);
    const material = new THREE.MeshStandardMaterial({
        color: CONFIG.colors.kernel,
        emissive: CONFIG.colors.kernel,
        emissiveIntensity: 0.4,
        metalness: 0.3,
        roughness: 0.7,
    });
    
    kernel = new THREE.Mesh(geometry, material);
    scene.add(kernel);
    
    // Kernel glow
    const glowGeometry = new THREE.SphereGeometry(3.5, 32, 32);
    const glowMaterial = new THREE.MeshBasicMaterial({
        color: CONFIG.colors.kernel,
        transparent: true,
        opacity: 0.2,
    });
    const glow = new THREE.Mesh(glowGeometry, glowMaterial);
    scene.add(glow);
    
    // Orbital rings
    const ringColors = [CONFIG.colors.process, CONFIG.colors.memory, CONFIG.colors.io];
    [8, 11, 14].forEach((radius, i) => {
        const ringGeometry = new THREE.TorusGeometry(radius, 0.05, 8, 64);
        const ringMaterial = new THREE.MeshBasicMaterial({
            color: ringColors[i],
            transparent: true,
            opacity: 0.3,
        });
        const ring = new THREE.Mesh(ringGeometry, ringMaterial);
        ring.rotation.x = Math.PI / 2;
        scene.add(ring);
    });
}

/**
 * Create Linux tools
 */
function createTools(): void {
    const toolConfigs = [
        // Process tools (inner ring)
        { name: 'ps', category: 'process', radius: 8, angle: 0,
          description: 'Report process status',
          command: 'ps aux',
          output: ['USER PID %CPU %MEM COMMAND', 'root 1 0.0 0.1 /sbin/init', 'user 1234 2.5 1.2 /usr/bin/python'] },
        { name: 'top', category: 'process', radius: 8, angle: Math.PI / 2,
          description: 'Display Linux processes',
          command: 'top',
          output: ['Tasks: 245 total, 1 running', '%Cpu(s): 5.2 us, 2.1 sy', 'MiB Mem: 16384 total, 8192 free'] },
        { name: 'htop', category: 'process', radius: 8, angle: Math.PI,
          description: 'Interactive process viewer',
          command: 'htop',
          output: ['CPU[||||      25%]', 'Mem[||||||    60%]', 'PID USER PRI NI VIRT RES'] },
        { name: 'pgrep', category: 'process', radius: 8, angle: 3 * Math.PI / 2,
          description: 'Find processes by name',
          command: 'pgrep -l python',
          output: ['1234 python', '5678 python3'] },
        
        // Memory tools (middle ring)
        { name: 'free', category: 'memory', radius: 11, angle: Math.PI / 4,
          description: 'Display memory usage',
          command: 'free -h',
          output: ['       total  used  free', 'Mem:   16Gi  8.0Gi 8.0Gi', 'Swap:  4.0Gi 0.0Gi 4.0Gi'] },
        { name: 'vmstat', category: 'memory', radius: 11, angle: 3 * Math.PI / 4,
          description: 'Virtual memory statistics',
          command: 'vmstat 1',
          output: ['procs memory swap io system cpu', 'r b swpd free si so bi bo in cs us sy'] },
        { name: 'strace', category: 'debug', radius: 11, angle: 5 * Math.PI / 4,
          description: 'Trace system calls',
          command: 'strace -p 1234',
          output: ['read(3, "data", 1024) = 5', 'write(1, "output", 6) = 6', 'close(3) = 0'] },
        
        // I/O tools (outer ring)
        { name: 'iostat', category: 'io', radius: 14, angle: 0,
          description: 'I/O statistics',
          command: 'iostat -x 1',
          output: ['Device r/s w/s rkB/s wkB/s', 'sda   10.5 25.3 420.0 1012.0'] },
        { name: 'netstat', category: 'network', radius: 14, angle: 2 * Math.PI / 3,
          description: 'Network statistics',
          command: 'netstat -tuln',
          output: ['Proto Local Address State', 'tcp   0.0.0.0:22   LISTEN', 'tcp   0.0.0.0:80   LISTEN'] },
        { name: 'lsof', category: 'io', radius: 14, angle: 4 * Math.PI / 3,
          description: 'List open files',
          command: 'lsof -i :80',
          output: ['COMMAND PID USER FD TYPE NODE NAME', 'nginx   123 root 6u IPv4 TCP *:80'] },
    ];
    
    toolConfigs.forEach(config => {
        createTool(config);
    });
}

/**
 * Create a single tool visualization
 */
function createTool(config: any): void {
    const group = new THREE.Group();
    
    // Terminal window
    const terminalGeometry = new THREE.BoxGeometry(2.5, 1.8, 0.1);
    const terminalMaterial = new THREE.MeshStandardMaterial({
        color: CONFIG.colors.terminal,
        emissive: CONFIG.colors.terminal,
        emissiveIntensity: 0.1,
    });
    const terminal = new THREE.Mesh(terminalGeometry, terminalMaterial);
    group.add(terminal);
    
    // Screen glow
    const screenGeometry = new THREE.PlaneGeometry(2.3, 1.6);
    const categoryColor = CONFIG.colors[config.category as keyof typeof CONFIG.colors] || CONFIG.colors.process;
    const screenMaterial = new THREE.MeshBasicMaterial({
        color: categoryColor,
        transparent: true,
        opacity: 0.2,
    });
    const screen = new THREE.Mesh(screenGeometry, screenMaterial);
    screen.position.z = 0.06;
    group.add(screen);
    
    // Position on orbit
    const x = Math.cos(config.angle) * config.radius;
    const z = Math.sin(config.angle) * config.radius;
    group.position.set(x, 0, z);
    group.lookAt(0, 0, 0);
    group.rotateY(Math.PI);
    
    scene.add(group);
    
    const tool: LinuxTool = {
        name: config.name,
        category: config.category,
        description: config.description,
        command: config.command,
        output: config.output,
        mesh: group,
        angle: config.angle,
        radius: config.radius,
    };
    
    group.userData = { tool };
    tools.push(tool);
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
    
    const pointLight = new THREE.PointLight(CONFIG.colors.kernel, 1, 50);
    pointLight.position.set(0, 0, 0);
    scene.add(pointLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.5);
    directionalLight.position.set(10, 10, 10);
    scene.add(directionalLight);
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
        width: 320px;
        padding: 20px;
        background: rgba(26, 26, 46, 0.95);
        border: 1px solid #ff8844;
        border-radius: 10px;
        color: white;
        font-family: 'Courier New', monospace;
        display: none;
    `;
    container.appendChild(infoPanel);
}

/**
 * Show tool info
 */
function showToolInfo(tool: LinuxTool): void {
    const categoryColor = CONFIG.colors[tool.category as keyof typeof CONFIG.colors] || CONFIG.colors.process;
    const colorHex = '#' + categoryColor.toString(16).padStart(6, '0');
    
    infoPanel.innerHTML = `
        <h4 style="color: ${colorHex}; margin: 0 0 10px 0; font-size: 1.2rem;">${tool.name}</h4>
        <p style="color: #aaa; margin-bottom: 15px;">${tool.description}</p>
        <div style="background: #0a0a15; padding: 10px; border-radius: 5px; margin-bottom: 15px;">
            <div style="color: #00ff00; margin-bottom: 5px;">$ ${tool.command}</div>
            ${tool.output.map(line => `<div style="color: #888; font-size: 0.85rem;">${line}</div>`).join('')}
        </div>
        <div style="font-size: 0.85rem; color: #666;">
            Category: <span style="color: ${colorHex};">${tool.category}</span>
        </div>
    `;
    infoPanel.style.display = 'block';
    selectedTool = tool;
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
    
    const meshes = tools.map(t => t.mesh);
    const intersects = raycaster.intersectObjects(meshes, true);
    
    if (intersects.length > 0) {
        let obj = intersects[0].object;
        while (obj && !obj.userData.tool && obj.parent) {
            obj = obj.parent as THREE.Object3D;
        }
        if (obj.userData.tool) {
            showToolInfo(obj.userData.tool);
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
    
    // Rotate kernel
    kernel.rotation.y = time * 0.2;
    
    // Orbit tools slowly
    tools.forEach(tool => {
        const speed = 0.1 / tool.radius;
        const newAngle = tool.angle + time * speed;
        const x = Math.cos(newAngle) * tool.radius;
        const z = Math.sin(newAngle) * tool.radius;
        tool.mesh.position.set(x, 0, z);
        tool.mesh.lookAt(0, 0, 0);
        tool.mesh.rotateY(Math.PI);
    });
    
    controls.update();
    renderer.render(scene, camera);
}

export function resetCamera(): void {
    camera.position.set(0, 10, 20);
    controls.target.set(0, 0, 0);
    controls.update();
}
