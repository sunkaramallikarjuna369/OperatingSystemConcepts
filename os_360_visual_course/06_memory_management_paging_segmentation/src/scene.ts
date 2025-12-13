/**
 * 06_memory_management_paging_segmentation - 360° Interactive Visualization
 * 
 * This scene visualizes memory management concepts including paging
 * and address translation using a memory wall metaphor.
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';

// Type definitions
interface Page {
    pageNumber: number;
    processId: string;
    frameNumber: number | null;
    mesh: THREE.Mesh;
}

interface Frame {
    frameNumber: number;
    page: Page | null;
    mesh: THREE.Mesh;
}

interface PageTableEntry {
    pageNumber: number;
    frameNumber: number;
    valid: boolean;
    processId: string;
}

// Configuration
const CONFIG = {
    colors: {
        process1: 0x4488ff,
        process2: 0x00ff88,
        process3: 0xff8844,
        freeFrame: 0x444466,
        pageTable: 0x00ffff,
        translation: 0xffdd00,
        background: 0x0a0a1a,
    },
    frameCount: 16,
    pageSize: 4096,
};

// Global state
let scene: THREE.Scene;
let camera: THREE.PerspectiveCamera;
let renderer: THREE.WebGLRenderer;
let controls: OrbitControls;
let clock: THREE.Clock;
let frames: Frame[] = [];
let pages: Map<string, Page[]> = new Map();
let pageTable: PageTableEntry[] = [];
let translationLine: THREE.Line | null = null;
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
    camera.position.set(0, 5, 20);
    
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    container.appendChild(renderer.domElement);
    
    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    
    clock = new THREE.Clock();
    
    createMemoryWalls();
    createPageTable();
    createInitialMappings();
    addLighting();
    createInfoPanel(container);
    
    window.addEventListener('resize', () => onWindowResize(container));
    renderer.domElement.addEventListener('click', onMouseClick);
    
    animate();
}

/**
 * Create the physical and logical memory walls
 */
function createMemoryWalls(): void {
    // Physical memory wall (right side)
    const physicalWall = new THREE.Group();
    physicalWall.position.set(8, 0, 0);
    
    for (let i = 0; i < CONFIG.frameCount; i++) {
        const row = Math.floor(i / 4);
        const col = i % 4;
        
        const geometry = new THREE.BoxGeometry(1.8, 1.8, 0.3);
        const material = new THREE.MeshStandardMaterial({
            color: CONFIG.colors.freeFrame,
            metalness: 0.5,
            roughness: 0.5,
        });
        
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.set(col * 2 - 3, row * 2 - 3.5, 0);
        mesh.userData = { type: 'frame', frameNumber: i };
        physicalWall.add(mesh);
        
        frames.push({
            frameNumber: i,
            page: null,
            mesh,
        });
    }
    
    // Label for physical memory
    scene.add(physicalWall);
    
    // Logical memory wall (left side) - will be populated per process
    createLogicalMemory('P1', -8, CONFIG.colors.process1);
}

/**
 * Create logical memory for a process
 */
function createLogicalMemory(processId: string, xPos: number, color: number): void {
    const processPages: Page[] = [];
    const logicalWall = new THREE.Group();
    logicalWall.position.set(xPos, 0, 0);
    
    for (let i = 0; i < 8; i++) {
        const row = Math.floor(i / 4);
        const col = i % 4;
        
        const geometry = new THREE.BoxGeometry(1.8, 1.8, 0.3);
        const material = new THREE.MeshStandardMaterial({
            color: color,
            emissive: color,
            emissiveIntensity: 0.2,
            metalness: 0.5,
            roughness: 0.5,
        });
        
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.set(col * 2 - 3, row * 2 - 1.5, 0);
        mesh.userData = { type: 'page', processId, pageNumber: i };
        logicalWall.add(mesh);
        
        processPages.push({
            pageNumber: i,
            processId,
            frameNumber: null,
            mesh,
        });
    }
    
    scene.add(logicalWall);
    pages.set(processId, processPages);
}

/**
 * Create the page table visualization
 */
function createPageTable(): void {
    const tableGroup = new THREE.Group();
    tableGroup.position.set(0, 4, -3);
    
    // Table background
    const bgGeometry = new THREE.BoxGeometry(6, 4, 0.2);
    const bgMaterial = new THREE.MeshStandardMaterial({
        color: 0x1a1a3a,
        transparent: true,
        opacity: 0.8,
    });
    const bg = new THREE.Mesh(bgGeometry, bgMaterial);
    tableGroup.add(bg);
    
    // Table border
    const borderGeometry = new THREE.BoxGeometry(6.2, 4.2, 0.1);
    const borderMaterial = new THREE.MeshBasicMaterial({
        color: CONFIG.colors.pageTable,
        transparent: true,
        opacity: 0.5,
    });
    const border = new THREE.Mesh(borderGeometry, borderMaterial);
    border.position.z = -0.1;
    tableGroup.add(border);
    
    tableGroup.userData = { type: 'pageTable' };
    scene.add(tableGroup);
}

/**
 * Create initial page-to-frame mappings
 */
function createInitialMappings(): void {
    const p1Pages = pages.get('P1');
    if (!p1Pages) return;
    
    // Map some pages to frames
    const mappings = [
        { page: 0, frame: 0 },
        { page: 1, frame: 3 },
        { page: 2, frame: 5 },
        { page: 3, frame: 8 },
        { page: 4, frame: 12 },
    ];
    
    mappings.forEach(({ page, frame }) => {
        mapPageToFrame('P1', page, frame);
    });
}

/**
 * Map a page to a frame
 */
function mapPageToFrame(processId: string, pageNum: number, frameNum: number): void {
    const processPages = pages.get(processId);
    if (!processPages || pageNum >= processPages.length) return;
    if (frameNum >= frames.length) return;
    
    const page = processPages[pageNum];
    const frame = frames[frameNum];
    
    page.frameNumber = frameNum;
    frame.page = page;
    
    // Update frame color
    const color = processId === 'P1' ? CONFIG.colors.process1 :
                  processId === 'P2' ? CONFIG.colors.process2 :
                  CONFIG.colors.process3;
    (frame.mesh.material as THREE.MeshStandardMaterial).color.setHex(color);
    (frame.mesh.material as THREE.MeshStandardMaterial).emissive.setHex(color);
    (frame.mesh.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.2;
    
    // Add to page table
    pageTable.push({
        pageNumber: pageNum,
        frameNumber: frameNum,
        valid: true,
        processId,
    });
    
    // Create connection line
    createMappingLine(page, frame);
}

/**
 * Create a line showing page-to-frame mapping
 */
function createMappingLine(page: Page, frame: Frame): void {
    const pagePos = new THREE.Vector3();
    page.mesh.getWorldPosition(pagePos);
    
    const framePos = new THREE.Vector3();
    frame.mesh.getWorldPosition(framePos);
    
    const points = [pagePos, framePos];
    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    
    const material = new THREE.LineBasicMaterial({
        color: CONFIG.colors.translation,
        transparent: true,
        opacity: 0.3,
    });
    
    const line = new THREE.Line(geometry, material);
    scene.add(line);
}

/**
 * Add lighting
 */
function addLighting(): void {
    const ambientLight = new THREE.AmbientLight(0x404060, 0.5);
    scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.6);
    directionalLight.position.set(0, 10, 10);
    scene.add(directionalLight);
    
    // Accent lights
    const blueLight = new THREE.PointLight(CONFIG.colors.process1, 0.5, 20);
    blueLight.position.set(-8, 0, 5);
    scene.add(blueLight);
    
    const greenLight = new THREE.PointLight(0x00ff88, 0.3, 20);
    greenLight.position.set(8, 0, 5);
    scene.add(greenLight);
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
        width: 300px;
        padding: 20px;
        background: rgba(10, 10, 26, 0.9);
        border: 1px solid #00ff88;
        border-radius: 10px;
        color: white;
        font-family: 'Segoe UI', Arial, sans-serif;
        display: none;
    `;
    container.appendChild(infoPanel);
}

/**
 * Translate a logical address to physical
 */
export function translateAddress(logicalAddress: number): void {
    const pageSize = CONFIG.pageSize;
    const pageNumber = Math.floor(logicalAddress / pageSize);
    const offset = logicalAddress % pageSize;
    
    // Find page table entry
    const entry = pageTable.find(e => e.pageNumber === pageNumber && e.processId === 'P1');
    
    if (!entry) {
        showTranslationResult(logicalAddress, pageNumber, offset, null, 'PAGE FAULT');
        return;
    }
    
    const physicalAddress = entry.frameNumber * pageSize + offset;
    showTranslationResult(logicalAddress, pageNumber, offset, physicalAddress, 'SUCCESS');
    
    // Animate translation
    animateTranslation(pageNumber, entry.frameNumber);
}

/**
 * Show translation result
 */
function showTranslationResult(
    logical: number,
    pageNum: number,
    offset: number,
    physical: number | null,
    status: string
): void {
    const statusColor = status === 'SUCCESS' ? '#00ff88' : '#ff4444';
    
    infoPanel.innerHTML = `
        <h3 style="color: #00ff88; margin: 0 0 15px 0;">Address Translation</h3>
        <div style="line-height: 2;">
            <div><strong>Logical Address:</strong> ${logical}</div>
            <div><strong>Page Number:</strong> ${pageNum}</div>
            <div><strong>Offset:</strong> ${offset}</div>
            <div style="margin-top: 10px; padding-top: 10px; border-top: 1px solid #333;">
                <strong>Status:</strong> <span style="color: ${statusColor};">${status}</span>
            </div>
            ${physical !== null ? `<div><strong>Physical Address:</strong> ${physical}</div>` : ''}
        </div>
    `;
    infoPanel.style.display = 'block';
}

/**
 * Animate the translation path
 */
function animateTranslation(pageNum: number, frameNum: number): void {
    const p1Pages = pages.get('P1');
    if (!p1Pages || pageNum >= p1Pages.length) return;
    
    const page = p1Pages[pageNum];
    const frame = frames[frameNum];
    
    // Highlight page and frame
    (page.mesh.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.8;
    (frame.mesh.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.8;
    
    // Reset after delay
    setTimeout(() => {
        (page.mesh.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.2;
        (frame.mesh.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.2;
    }, 2000);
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
    
    const meshes = [...frames.map(f => f.mesh)];
    pages.forEach(p => meshes.push(...p.map(pg => pg.mesh)));
    
    const intersects = raycaster.intersectObjects(meshes);
    
    if (intersects.length > 0) {
        const userData = intersects[0].object.userData;
        if (userData.type === 'frame') {
            showFrameInfo(userData.frameNumber);
        } else if (userData.type === 'page') {
            showPageInfo(userData.processId, userData.pageNumber);
        }
    }
}

/**
 * Show frame info
 */
function showFrameInfo(frameNum: number): void {
    const frame = frames[frameNum];
    const page = frame.page;
    
    infoPanel.innerHTML = `
        <h3 style="color: #00ff88; margin: 0 0 15px 0;">Frame ${frameNum}</h3>
        <div style="line-height: 1.8;">
            <div><strong>Status:</strong> ${page ? 'Allocated' : 'Free'}</div>
            ${page ? `
                <div><strong>Contains:</strong> ${page.processId} Page ${page.pageNumber}</div>
            ` : ''}
            <div><strong>Physical Address Range:</strong></div>
            <div style="font-family: monospace; color: #88ccff;">
                ${frameNum * CONFIG.pageSize} - ${(frameNum + 1) * CONFIG.pageSize - 1}
            </div>
        </div>
    `;
    infoPanel.style.display = 'block';
}

/**
 * Show page info
 */
function showPageInfo(processId: string, pageNum: number): void {
    const processPages = pages.get(processId);
    if (!processPages) return;
    
    const page = processPages[pageNum];
    
    infoPanel.innerHTML = `
        <h3 style="color: #4488ff; margin: 0 0 15px 0;">${processId} - Page ${pageNum}</h3>
        <div style="line-height: 1.8;">
            <div><strong>Mapped to Frame:</strong> ${page.frameNumber !== null ? page.frameNumber : 'Not mapped'}</div>
            <div><strong>Logical Address Range:</strong></div>
            <div style="font-family: monospace; color: #88ccff;">
                ${pageNum * CONFIG.pageSize} - ${(pageNum + 1) * CONFIG.pageSize - 1}
            </div>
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
    
    controls.update();
    renderer.render(scene, camera);
}

export function resetCamera(): void {
    camera.position.set(0, 5, 20);
    controls.target.set(0, 0, 0);
    controls.update();
}
