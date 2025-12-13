/**
 * 02_processes_and_threads - 360° Interactive Visualization
 * 
 * This scene represents processes * Threads are visualized * Process states are shown */


// Type definitions
// Configuration
const CONFIG = {
    colors: {
        new: 0x4488ff,
        ready: 0xffdd00,
        running: 0x00ff88,
        waiting: 0xff8844,
        terminated: 0x666666,
        thread: 0xffffff,
        cpu: 0x00ffff,
        background: 0x0a0a1a,
    },
    cityRadius: 12,
    buildingBaseSize: 1.2,
};

// Global state
let scene;
let camera;
let renderer;
let controls;
let cpuTower;
let processes = [];
let clock;
let selectedProcess = null;
let infoPanel;
// Drag controls state
var draggableObjects = [];
var dragControls = null;
var isDragging = false;

let runningProcessIndex = 0;
let simulationSpeed = 1;

/**
 * Initialize the Three.js scene
 */
function initScene(container) {
    scene = new THREE.Scene();
    scene.background = new THREE.Color(CONFIG.colors.background);
    scene.fog = new THREE.Fog(CONFIG.colors.background, 20, 60);
    
    camera = new THREE.PerspectiveCamera(
        60,
        container.clientWidth / container.clientHeight,
        0.1,
        1000
    );
    camera.position.set(18, 12, 18);
    
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.shadowMap.enabled = true;
    container.appendChild(renderer.domElement);
    
    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 10;
    controls.maxDistance = 40;
    controls.maxPolarAngle = Math.PI * 0.45;
    controls.minPolarAngle = Math.PI * 0.1;
    
    clock = new THREE.Clock();
    
    createCityPlatform();
    createCPUTower();
    createProcessBuildings();
    createStarfield();
    addLighting();
    createInfoPanel(container);
    
    window.addEventListener('resize', function() { onWindowResize(container); });
    renderer.domElement.addEventListener('click', onMouseClick);
    renderer.domElement.addEventListener('mousemove', onMouseMove);
    
    // Initialize drag controls for repositioning objects
    initDragControls();
    
    animate();
}

/**
 * Create the circular city platform
 */
function createCityPlatform() {
    // Main platform
    const platformGeometry = new THREE.CylinderGeometry(16, 16, 0.5, 64);
    const platformMaterial = new THREE.MeshStandardMaterial({
        color: 0x1a1a2e,
        metalness: 0.8,
        roughness: 0.3,
    });
    const platform = new THREE.Mesh(platformGeometry, platformMaterial);
    platform.position.y = -0.25;
    platform.receiveShadow = true;
    scene.add(platform);
    
    // Grid lines
    const gridHelper = new THREE.GridHelper(30, 30, 0x00ffff, 0x003333);
    gridHelper.position.y = 0.01;
    scene.add(gridHelper);
    
    // Outer ring
    const ringGeometry = new THREE.TorusGeometry(16, 0.1, 8, 64);
    const ringMaterial = new THREE.MeshBasicMaterial({ color: 0x00ffff });
    const ring = new THREE.Mesh(ringGeometry, ringMaterial);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.1;
    scene.add(ring);
}

/**
 * Create the central CPU tower
 */
function createCPUTower() {
    cpuTower = new THREE.Group();
    
    // Main tower body
    const towerGeometry = new THREE.CylinderGeometry(1, 1.5, 6, 8);
    const towerMaterial = new THREE.MeshStandardMaterial({
        color: CONFIG.colors.cpu,
        emissive: CONFIG.colors.cpu,
        emissiveIntensity: 0.3,
        metalness: 0.9,
        roughness: 0.1,
    });
    const tower = new THREE.Mesh(towerGeometry, towerMaterial);
    tower.position.y = 3;
    tower.castShadow = true;
    cpuTower.add(tower);
    
    // Glowing core
    const coreGeometry = new THREE.SphereGeometry(0.8, 32, 32);
    const coreMaterial = new THREE.MeshBasicMaterial({
        color: CONFIG.colors.cpu,
        transparent: true,
        opacity: 0.8,
    });
    const core = new THREE.Mesh(coreGeometry, coreMaterial);
    core.position.y = 5;
    cpuTower.add(core);
    
    // Energy rings
    for (let i = 0; i < 3; i++) {
        const ringGeometry = new THREE.TorusGeometry(1.2 + i * 0.3, 0.03, 8, 32);
        const ringMaterial = new THREE.MeshBasicMaterial({
            color: CONFIG.colors.cpu,
            transparent: true,
            opacity: 0.5 - i * 0.1,
        });
        const ring = new THREE.Mesh(ringGeometry, ringMaterial);
        ring.position.y = 5;
        ring.rotation.x = Math.PI / 2;
        ring.userData = { rotationSpeed: 0.5 + i * 0.2 };
        cpuTower.add(ring);
    }
    
    cpuTower.userData = { type: 'cpu', name: 'CPU', draggable: true };
    scene.add(cpuTower);
}

/**
 * Create process buildings around the city
 */
function createProcessBuildings() {
    const processData = [
        { name: 'Web Browser', threads: 4, height: 4 },
        { name: 'Text Editor', threads: 2, height: 2.5 },
        { name: 'File Manager', threads: 3, height: 3 },
        { name: 'Terminal', threads: 2, height: 2 },
        { name: 'Music Player', threads: 3, height: 2.8 },
        { name: 'System Monitor', threads: 2, height: 2.2 },
        { name: 'Compiler', threads: 4, height: 3.5 },
        { name: 'Database', threads: 5, height: 4.5 },
    ];
    
    const states = ['running', 'ready', 'ready', 'waiting', 'ready', 'waiting', 'ready', 'ready'];
    
    processData.forEach((data, index) => {
        const angle = (index / processData.length) * Math.PI * 2;
        const process = createProcessBuilding(
            index + 1,
            data.name,
            data.height,
            data.threads,
            states[index],
            angle
        );
        processes.push(process);
    });
}

/**
 * Create a single process building
 */
function createProcessBuilding(id, name, height, threadCount, state, angle) {
    const building = new THREE.Group();
    
    const x = Math.cos(angle) * CONFIG.cityRadius;
    const z = Math.sin(angle) * CONFIG.cityRadius;
    building.position.set(x, 0, z);
    
    // Building body
    const bodyGeometry = new THREE.BoxGeometry(
        CONFIG.buildingBaseSize,
        height,
        CONFIG.buildingBaseSize
    );
    const bodyMaterial = new THREE.MeshStandardMaterial({
        color: 0x2a2a4a,
        metalness: 0.7,
        roughness: 0.3,
    });
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    body.position.y = height / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    building.add(body);
    
    // Windows (emissive strips)
    const windowCount = Math.floor(height / 0.5);
    for (let i = 0; i < windowCount; i++) {
        const windowGeometry = new THREE.BoxGeometry(
            CONFIG.buildingBaseSize + 0.02,
            0.15,
            CONFIG.buildingBaseSize + 0.02
        );
        const windowMaterial = new THREE.MeshBasicMaterial({
            color: 0x88aaff,
            transparent: true,
            opacity: 0.6,
        });
        const windowMesh = new THREE.Mesh(windowGeometry, windowMaterial);
        windowMesh.position.y = 0.5 + i * 0.5;
        building.add(windowMesh);
    }
    
    // State halo
    const haloGeometry = new THREE.TorusGeometry(1, 0.08, 8, 32);
    const haloMaterial = new THREE.MeshBasicMaterial({
        color: CONFIG.colors[state],
        transparent: true,
        opacity: 0.8,
    });
    const halo = new THREE.Mesh(haloGeometry, haloMaterial);
    halo.rotation.x = Math.PI / 2;
    halo.position.y = 0.1;
    building.add(halo);
    
    // Create threads
    const threads = [];
    for (let i = 0; i < threadCount; i++) {
        const threadGeometry = new THREE.SphereGeometry(0.1, 8, 8);
        const threadMaterial = new THREE.MeshBasicMaterial({
            color: CONFIG.colors.thread,
        });
        const threadMesh = new THREE.Mesh(threadGeometry, threadMaterial);
        
        const offsetX = (Math.random() - 0.5) * 0.6;
        const offsetZ = (Math.random() - 0.5) * 0.6;
        threadMesh.position.set(offsetX, Math.random() * height, offsetZ);
        building.add(threadMesh);
        
        threads.push({
            mesh: threadMesh,
            position: threadMesh.position.y,
            speed: 0.5 + Math.random() * 0.5,
            direction: Math.random() > 0.5 ? 1 : -1,
            state: 'running',
        });
    }
    
    building.userData = { type: 'process', id, name, draggable: true };
    scene.add(building);
    
    // Connection beam to CPU (for running process)
    if (state === 'running') {
        createCPUBeam(building.position);
    }
    
    return {
        id,
        name,
        building,
        state,
        threads,
        halo,
        angle,
        height,
    };
}

/**
 * Create a beam connecting a process to the CPU
 */
function createCPUBeam(processPosition) {
    const points = [
        processPosition.clone().add(new THREE.Vector3(0, 2, 0)),
        new THREE.Vector3(0, 5, 0),
    ];
    
    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    const material = new THREE.LineBasicMaterial({
        color: CONFIG.colors.running,
        transparent: true,
        opacity: 0.6,
    });
    
    const beam = new THREE.Line(geometry, material);
    scene.add(beam);
    return beam;
}

/**
 * Create starfield background
 */
function createStarfield() {
    const starsGeometry = new THREE.BufferGeometry();
    const positions = [];
    
    for (let i = 0; i < 1500; i++) {
        const x = (Math.random() - 0.5) * 150;
        const y = Math.random() * 80 + 10;
        const z = (Math.random() - 0.5) * 150;
        positions.push(x, y, z);
    }
    
    starsGeometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    
    const starsMaterial = new THREE.PointsMaterial({
        color: 0xffffff,
        size: 0.15,
        transparent: true,
        opacity: 0.8,
    });
    
    const stars = new THREE.Points(starsGeometry, starsMaterial);
    scene.add(stars);
}

/**
 * Add lighting to the scene
 */
function addLighting() {
    const ambientLight = new THREE.AmbientLight(0x404060, 0.4);
    scene.add(ambientLight);
    
    const cpuLight = new THREE.PointLight(CONFIG.colors.cpu, 1, 30);
    cpuLight.position.set(0, 6, 0);
    cpuLight.castShadow = true;
    scene.add(cpuLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.5);
    directionalLight.position.set(10, 20, 10);
    directionalLight.castShadow = true;
    scene.add(directionalLight);
}

/**
 * Create info panel
 */
function createInfoPanel(container) {
    infoPanel = document.createElement('div');
    infoPanel.id = 'info-panel';
    infoPanel.style.cssText = `
        position: absolute;
        top: 20px;
        right: 20px;
        width: 320px;
        padding: 25px;
        background: rgba(0, 20, 40, 0.95);
        border: 2px solid #00ffff;
        border-radius: 15px;
        color: white;
        font-family: 'Segoe UI', Arial, sans-serif;
        display: none;
        box-shadow: 0 0 30px rgba(0, 255, 255, 0.3);
        z-index: 1000;
    `;
    container.appendChild(infoPanel);
    // Create hover tooltip
    var hoverTooltip = document.createElement('div');
    hoverTooltip.id = 'hover-tooltip';
    hoverTooltip.style.cssText = `
        position: absolute;
        padding: 10px 15px;
        background: rgba(0, 40, 60, 0.95);
        border: 1px solid #00ffff;
        border-radius: 8px;
        color: #00ffff;
        font-family: 'Segoe UI', Arial, sans-serif;
        font-size: 14px;
        pointer-events: none;
        display: none;
        z-index: 999;
        white-space: nowrap;
        box-shadow: 0 0 15px rgba(0, 255, 255, 0.2);
    `;
    container.appendChild(hoverTooltip);
    window.hoverTooltip = hoverTooltip;

}

/**
 * Update info panel with PCB information
 */
function showPCBInfo(process) {
    const pcb = {
        pid: process.id,
        name: process.name,
        state: process.state,
        priority: Math.floor(Math.random() * 10) + 1,
        memoryUsage: Math.floor(process.height * 100),
        threadCount: process.threads.length,
    };
    
    const stateColor = CONFIG.colors[process.state].toString(16).padStart(6, '0');
    
    infoPanel.innerHTML = `
        <h3 style="color: #00ffff; margin: 0 0 15px 0;">Process Control Block</h3>
        <div style="margin-bottom: 10px;">
            <strong>PID:</strong> ${pcb.pid}
        </div>
        <div style="margin-bottom: 10px;">
            <strong>Name:</strong> ${pcb.name}
        </div>
        <div style="margin-bottom: 10px;">
            <strong>State:</strong> 
            <span style="color: #${stateColor}; text-transform: uppercase;">${pcb.state}</span>
        </div>
        <div style="margin-bottom: 10px;">
            <strong>Priority:</strong> ${pcb.priority}
        </div>
        <div style="margin-bottom: 10px;">
            <strong>Memory:</strong> ${pcb.memoryUsage} MB
        </div>
        <div style="margin-bottom: 10px;">
            <strong>Threads:</strong> ${pcb.threadCount}
        </div>
        <p style="margin-top: 15px; font-size: 0.85rem; color: #88aacc;">
            A process is a running program. Each process has its own memory space and resources.
        </p>
    `;
    infoPanel.style.display = 'block';
}

/**
 * Handle mouse click
 */
function onMouseClick(event) {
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
            obj = obj.parent;
        }
        
        if (obj.userData.type === 'process') {
            const process = processes.find(p => p.id === obj.userData.id);
            if (process) {
                selectedProcess = process;
                showPCBInfo(process);
                return;
            }
        } else if (obj.userData.type === 'cpu') {
            infoPanel.innerHTML = `
                <h3 style="color: #00ffff; margin: 0 0 15px 0;">CPU (Central Processing Unit)</h3>
                <p style="line-height: 1.6;">
                    The CPU executes one process at a time. The scheduler decides which process 
                    runs next from the ready queue.
                </p>
                <p style="margin-top: 10px; font-size: 0.85rem; color: #88aacc;">
                    Currently running: ${processes.find(p => p.state === 'running')?.name || 'None'}
                </p>
            `;
            infoPanel.style.display = 'block';
            return;
        }
    }
}

/**
 * Handle window resize
 */
function onWindowResize(container) {
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
}

/**
 * Update process state and visuals
 */
function updateProcessState(process, newState) {
    process.state = newState;
    (process.halo.material).color.setHex(CONFIG.colors[newState]);
}

/**
 * Animation loop
 */


/**
 * Handle mouse move for hover effects
 */
function onMouseMove(event) {
    // Skip hover effects while dragging
    if (isDragging) return;

    var rect = renderer.domElement.getBoundingClientRect();
    var mouse = new THREE.Vector2(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        -((event.clientY - rect.top) / rect.height) * 2 + 1
    );
    
    var raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(mouse, camera);
    
    var intersects = raycaster.intersectObjects(scene.children, true);
    
    // Reset all highlights
    scene.traverse(function(obj) {
        if (obj.userData && obj.userData.originalEmissive !== undefined) {
            if (obj.material && obj.material.emissiveIntensity !== undefined) {
                obj.material.emissiveIntensity = obj.userData.originalEmissive;
            }
        }
    });
    
    var tooltip = window.hoverTooltip;
    if (!tooltip) return;
    
    if (intersects.length > 0) {
        var object = intersects[0].object;
        var userData = object.userData;
        
        // Find parent with userData if current object doesn't have it
        var current = object;
        while (current && (!current.userData || !current.userData.type)) {
            current = current.parent;
        }
        if (current && current.userData && current.userData.type) {
            userData = current.userData;
            object = current;
        }
        
        if (userData && userData.type) {
            // Store original emissive and highlight
            if (object.material && object.material.emissiveIntensity !== undefined) {
                if (object.userData.originalEmissive === undefined) {
                    object.userData.originalEmissive = object.material.emissiveIntensity;
                }
                object.material.emissiveIntensity = 0.8;
            }
            
            // Show tooltip
            var tooltipText = '';
            if (userData.type === 'kernel') {
                tooltipText = 'Click to learn about the Kernel';
            } else if (userData.type === 'process') {
                tooltipText = 'Click: ' + (userData.name || 'Process');
            } else if (userData.type === 'hardware') {
                tooltipText = 'Click: ' + (userData.name || 'Hardware');
            } else if (userData.type === 'protectionRing') {
                tooltipText = 'Click: ' + (userData.name || 'Protection Ring');
            } else if (userData.type === 'cpu') {
                tooltipText = 'Click: CPU Tower';
            } else if (userData.type === 'resource') {
                tooltipText = 'Click: ' + (userData.id || 'Resource');
            } else if (userData.name) {
                tooltipText = 'Click: ' + userData.name;
            } else {
                tooltipText = 'Click for details';
            }
            
            tooltip.textContent = tooltipText;
            tooltip.style.display = 'block';
            tooltip.style.left = (event.clientX + 15) + 'px';
            tooltip.style.top = (event.clientY + 15) + 'px';
            
            renderer.domElement.style.cursor = 'pointer';
        } else {
            tooltip.style.display = 'none';
            renderer.domElement.style.cursor = 'grab';
        }
    } else {
        tooltip.style.display = 'none';
        renderer.domElement.style.cursor = 'grab';
    }
}

function animate() {
    requestAnimationFrame(animate);
    
    const delta = clock.getDelta() * simulationSpeed;
    const time = clock.getElapsedTime();
    
    controls.update();
    
    // Animate CPU tower
    if (cpuTower) {
        cpuTower.children.forEach((child) => {
            if (child.userData.rotationSpeed) {
                child.rotation.z += delta * child.userData.rotationSpeed;
            }
        });
        
        // Pulse the core
        const core = cpuTower.children[1];
        if (core) {
            const scale = 1 + Math.sin(time * 3) * 0.1;
            core.scale.set(scale, scale, scale);
        }
    }
    
    // Animate threads inside buildings
    processes.forEach((process) => {
        process.threads.forEach((thread) => {
            thread.position += delta * thread.speed * thread.direction;
            
            if (thread.position > process.height - 0.5) {
                thread.direction = -1;
            } else if (thread.position < 0.5) {
                thread.direction = 1;
            }
            
            thread.mesh.position.y = thread.position;
        });
        
        // Pulse halo for running process
        if (process.state === 'running') {
            const opacity = 0.6 + Math.sin(time * 4) * 0.3;
            (process.halo.material).opacity = opacity;
        }
    });
    
    renderer.render(scene, camera);
}

/**
 * Simulate a context switch
 */
function simulateContextSwitch() {
    const readyProcesses = processes.filter(p => p.state === 'ready');
    const runningProcess = processes.find(p => p.state === 'running');
    
    if (runningProcess && readyProcesses.length > 0) {
        updateProcessState(runningProcess, 'ready');
        const nextProcess = readyProcesses[Math.floor(Math.random() * readyProcesses.length)];
        updateProcessState(nextProcess, 'running');
    }
}

/**
 * Simulate fork operation
 */
function simulateFork() {
    const runningProcess = processes.find(p => p.state === 'running');
    if (runningProcess) {
        console.log(`Forking process: ${runningProcess.name}`);
        // Visual feedback would be added here
    }
}

/**
 * Set simulation speed
 */
function setSimulationSpeed(speed) {
    simulationSpeed = speed;
}

/**
 * Reset camera
 */
function resetCamera() {
    camera.position.set(18, 12, 18);
    controls.target.set(0, 0, 0);
    controls.update();
}


/**
 * Initialize drag controls for repositioning 3D objects
 */
function initDragControls() {
    // Collect all draggable objects from the scene
    draggableObjects = [];
    scene.traverse(function(obj) {
        if (obj.userData && obj.userData.draggable) {
            draggableObjects.push(obj);
        }
    });
    
    if (draggableObjects.length === 0) return;
    
    // Create drag controls
    dragControls = new THREE.DragControls(draggableObjects, camera, renderer.domElement);
    
    // When drag starts, disable orbit controls and hide tooltip
    dragControls.addEventListener('dragstart', function(event) {
        isDragging = true;
        controls.enabled = false;
        
        // Hide tooltip during drag
        var tooltip = window.hoverTooltip;
        if (tooltip) {
            tooltip.style.display = 'none';
        }
        
        // Change cursor
        renderer.domElement.style.cursor = 'grabbing';
    });
    
    // When drag ends, re-enable orbit controls
    dragControls.addEventListener('dragend', function(event) {
        isDragging = false;
        controls.enabled = true;
        
        // Reset cursor
        renderer.domElement.style.cursor = 'grab';
    });
    
    // Optional: highlight object on hover during drag mode
    dragControls.addEventListener('hoveron', function(event) {
        if (!isDragging) {
            renderer.domElement.style.cursor = 'grab';
        }
    });
    
    dragControls.addEventListener('hoveroff', function(event) {
        if (!isDragging) {
            renderer.domElement.style.cursor = 'auto';
        }
    });
}

// ============================================
// GUIDED TOUR SYSTEM - ENHANCED FOR LAYMEN
// ============================================

// Store floating labels and arrows created during tour
var tourLabels = [];
var tourArrows = [];

/**
 * Create a floating label that appears directly on a 3D object
 */
function createFloatingLabel(text, position, color) {
    color = color || '#00ffff';
    var canvas = document.createElement('canvas');
    var context = canvas.getContext('2d');
    canvas.width = 512;
    canvas.height = 160;
    
    // Semi-transparent dark background
    context.fillStyle = 'rgba(0, 10, 20, 0.9)';
    context.beginPath();
    context.roundRect(10, 10, canvas.width - 20, canvas.height - 20, 15);
    context.fill();
    
    // Glowing border
    context.strokeStyle = color;
    context.lineWidth = 4;
    context.beginPath();
    context.roundRect(10, 10, canvas.width - 20, canvas.height - 20, 15);
    context.stroke();
    
    // Text
    context.fillStyle = '#ffffff';
    context.font = 'bold 28px Arial';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    
    // Word wrap
    var words = text.split(' ');
    var lines = [];
    var currentLine = '';
    var maxWidth = canvas.width - 60;
    
    words.forEach(function(word) {
        var testLine = currentLine + (currentLine ? ' ' : '') + word;
        var metrics = context.measureText(testLine);
        if (metrics.width > maxWidth && currentLine) {
            lines.push(currentLine);
            currentLine = word;
        } else {
            currentLine = testLine;
        }
    });
    if (currentLine) lines.push(currentLine);
    
    var lineHeight = 35;
    var startY = canvas.height / 2 - ((lines.length - 1) * lineHeight) / 2;
    lines.forEach(function(line, i) {
        context.fillText(line, canvas.width / 2, startY + i * lineHeight);
    });
    
    var texture = new THREE.CanvasTexture(canvas);
    var material = new THREE.SpriteMaterial({ 
        map: texture, 
        transparent: true,
        depthTest: false
    });
    var sprite = new THREE.Sprite(material);
    sprite.position.copy(position);
    sprite.scale.set(8, 2.5, 1);
    sprite.renderOrder = 999;
    
    scene.add(sprite);
    tourLabels.push(sprite);
    
    // Animate label appearing
    sprite.material.opacity = 0;
    var startTime = Date.now();
    function fadeIn() {
        var elapsed = Date.now() - startTime;
        var progress = Math.min(elapsed / 300, 1);
        sprite.material.opacity = progress;
        if (progress < 1) requestAnimationFrame(fadeIn);
    }
    fadeIn();
    
    return sprite;
}

/**
 * Create an animated arrow showing data flow
 */
function createAnimatedArrow(fromPos, toPos, color) {
    color = color || 0x00ffff;
    
    var direction = new THREE.Vector3().subVectors(toPos, fromPos);
    var length = direction.length();
    direction.normalize();
    
    var arrowGeometry = new THREE.CylinderGeometry(0.08, 0.08, length * 0.8, 8);
    var arrowMaterial = new THREE.MeshBasicMaterial({
        color: color,
        transparent: true,
        opacity: 0.9
    });
    var arrow = new THREE.Mesh(arrowGeometry, arrowMaterial);
    
    var midpoint = new THREE.Vector3().addVectors(fromPos, toPos).multiplyScalar(0.5);
    arrow.position.copy(midpoint);
    arrow.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction);
    
    var headGeometry = new THREE.ConeGeometry(0.2, 0.5, 8);
    var headMaterial = new THREE.MeshBasicMaterial({
        color: color,
        transparent: true,
        opacity: 0.9
    });
    var head = new THREE.Mesh(headGeometry, headMaterial);
    head.position.copy(toPos).sub(direction.clone().multiplyScalar(0.25));
    head.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction);
    
    scene.add(arrow);
    scene.add(head);
    tourArrows.push(arrow);
    tourArrows.push(head);
    
    // Animate pulsing
    var startTime = Date.now();
    function pulse() {
        if (!arrow.parent) return;
        var elapsed = Date.now() - startTime;
        var intensity = 0.5 + 0.5 * Math.sin(elapsed / 200);
        arrow.material.opacity = 0.5 + intensity * 0.5;
        head.material.opacity = 0.5 + intensity * 0.5;
        requestAnimationFrame(pulse);
    }
    pulse();
    
    return { shaft: arrow, head: head };
}

/**
 * Clear all tour labels and arrows
 */
function clearTourVisuals() {
    tourLabels.forEach(function(label) {
        scene.remove(label);
        if (label.material.map) label.material.map.dispose();
        label.material.dispose();
    });
    tourLabels = [];
    
    tourArrows.forEach(function(arrow) {
        scene.remove(arrow);
        arrow.geometry.dispose();
        arrow.material.dispose();
    });
    tourArrows = [];
}

/**
 * Dim all objects except the highlighted type
 */
function dimOtherObjects(highlightType) {
    scene.traverse(function(obj) {
        if (obj.material && obj.userData && obj.userData.type) {
            if (obj.userData.originalOpacity === undefined) {
                obj.userData.originalOpacity = obj.material.opacity !== undefined ? obj.material.opacity : 1;
            }
            
            if (highlightType && obj.userData.type !== highlightType) {
                obj.material.transparent = true;
                obj.material.opacity = 0.2;
            } else {
                obj.material.opacity = obj.userData.originalOpacity;
                if (obj.material.emissiveIntensity !== undefined) {
                    obj.material.emissiveIntensity = 0.8;
                }
            }
        }
    });
}

/**
 * Restore all objects to normal opacity
 */
function restoreAllObjects() {
    scene.traverse(function(obj) {
        if (obj.material && obj.userData) {
            if (obj.userData.originalOpacity !== undefined) {
                obj.material.opacity = obj.userData.originalOpacity;
            }
            if (obj.material.emissiveIntensity !== undefined && obj.userData.originalEmissive !== undefined) {
                obj.material.emissiveIntensity = obj.userData.originalEmissive;
            }
        }
    });
}

// Tour steps with floating labels and visual isolation
var TOUR_STEPS = [
    {
        id: 'welcome',
        title: 'Welcome to the City of Processes!',
        description: 'Imagine your computer as a busy city. Each building represents a PROCESS - a running program. Let\'s explore how they work together!',
        status: 'This is a city where each building is a running program on your computer.',
        cameraPosition: { x: 18, y: 12, z: 18 },
        highlight: null,
        action: function() {
            createFloatingLabel('Welcome to Process City!', new THREE.Vector3(0, 8, 0), '#00ffff');
        }
    },
    {
        id: 'cpu',
        title: 'The CPU Tower - The City\'s Power Plant',
        description: 'See that tall glowing tower in the center? That\'s the CPU (Central Processing Unit). It\'s like the city\'s power plant - it gives energy (processing time) to the buildings (programs).',
        status: 'The CPU is the brain of your computer. It can only work on ONE process at a time.',
        cameraPosition: { x: 8, y: 6, z: 8 },
        highlight: 'cpu',
        action: function() {
            dimOtherObjects('cpu');
            createFloatingLabel('CPU: The Power Plant', new THREE.Vector3(0, 8, 0), '#00ffff');
        }
    },
    {
        id: 'processes',
        title: 'Process Buildings - Your Programs',
        description: 'Each building is a PROCESS. A process is a program that\'s running - like your web browser, music player, or game. Each has its own memory space (the building\'s rooms).',
        status: 'Each building is a separate program. They don\'t share rooms (memory) with each other.',
        cameraPosition: { x: 15, y: 8, z: 15 },
        highlight: 'process',
        action: function() {
            dimOtherObjects('process');
            createFloatingLabel('PROCESSES: Your running programs', new THREE.Vector3(10, 6, 0), '#4488ff');
        }
    },
    {
        id: 'states',
        title: 'Process States - Building Colors',
        description: 'Notice the colored rings around buildings? GREEN = Running (using CPU), YELLOW = Ready (waiting for CPU), ORANGE = Waiting (waiting for something else), GRAY = Terminated (finished).',
        status: 'Colors show what each process is doing. Only ONE can be green (running) at a time!',
        cameraPosition: { x: 12, y: 10, z: 12 },
        highlight: null,
        action: function() {
            restoreAllObjects();
            createFloatingLabel('STATES: Green=Running, Yellow=Ready', new THREE.Vector3(0, 8, 0), '#00ff88');
        }
    },
    {
        id: 'threads',
        title: 'Threads - Workers Inside Buildings',
        description: 'See the small lights moving inside buildings? Those are THREADS - workers inside a process. They share the building\'s rooms (memory) and work together on tasks.',
        status: 'Threads are like workers in a building. They share the same space and can work together.',
        cameraPosition: { x: 10, y: 5, z: 10 },
        highlight: null,
        action: function() {
            restoreAllObjects();
            createFloatingLabel('THREADS: Workers inside each building', new THREE.Vector3(8, 4, 0), '#ffffff');
        }
    },
    {
        id: 'contextswitch',
        title: 'Context Switch - Changing Who Uses the CPU',
        description: 'The CPU can only power one building at a time. A CONTEXT SWITCH is when the CPU stops powering one building and starts powering another. Try the "Context Switch" button!',
        status: 'Context switching lets multiple programs share the CPU by taking turns very quickly.',
        cameraPosition: { x: 15, y: 10, z: 15 },
        highlight: null,
        action: function() {
            restoreAllObjects();
            // Show arrow from a process to CPU
            if (processes.length > 0) {
                var processPos = processes[0].building.position.clone();
                processPos.y += 3;
                var cpuPos = new THREE.Vector3(0, 5, 0);
                createAnimatedArrow(processPos, cpuPos, 0x00ff88);
                createFloatingLabel('CONTEXT SWITCH: CPU changes which program it runs', new THREE.Vector3(0, 10, 0), '#00ff88');
            }
        }
    },
    {
        id: 'complete',
        title: 'You\'re a Process Expert!',
        description: 'Now you understand: PROCESSES are running programs (buildings), THREADS are workers inside them, and the CPU takes turns powering each one through CONTEXT SWITCHES!',
        status: 'Congratulations! Click on any building to see its details. Try the buttons to see processes in action!',
        cameraPosition: { x: 18, y: 12, z: 18 },
        highlight: null,
        action: function() {
            restoreAllObjects();
            createFloatingLabel('Great job! Now explore on your own!', new THREE.Vector3(0, 8, 0), '#00ff88');
        }
    }
];

var currentStepIndex = 0;
var isAutoPlaying = false;
var autoPlayInterval = null;

function setStatus(text) {
    var statusText = document.getElementById('status-text');
    if (statusText) {
        statusText.textContent = text;
    }
}

function updateTourPanel() {
    var step = TOUR_STEPS[currentStepIndex];
    
    document.getElementById('step-number').textContent = 'Step ' + (currentStepIndex + 1);
    document.getElementById('total-steps').textContent = TOUR_STEPS.length;
    document.getElementById('tour-title').textContent = step.title;
    document.getElementById('tour-description').textContent = step.description;
    
    setStatus(step.status);
    
    var prevBtn = document.getElementById('btn-prev');
    var nextBtn = document.getElementById('btn-next');
    
    prevBtn.disabled = currentStepIndex === 0;
    
    if (currentStepIndex === TOUR_STEPS.length - 1) {
        nextBtn.textContent = 'Restart Tour';
    } else if (currentStepIndex === 0) {
        nextBtn.textContent = 'Start Tour';
    } else {
        nextBtn.textContent = 'Next';
    }
}

function goToStep(index) {
    if (index < 0 || index >= TOUR_STEPS.length) return;
    
    currentStepIndex = index;
    var step = TOUR_STEPS[currentStepIndex];
    
    // Clear previous step's floating labels and arrows
    clearTourVisuals();
    
    // Restore all objects to normal opacity
    restoreAllObjects();
    
    updateTourPanel();
    
    if (step.cameraPosition) {
        animateCamera(step.cameraPosition);
    }
    
    // Execute step action (floating labels, dimming, etc.)
    if (step.action) {
        setTimeout(step.action, 600);
    }
}

function animateCamera(targetPos) {
    var startPos = {
        x: camera.position.x,
        y: camera.position.y,
        z: camera.position.z
    };
    var duration = 1000;
    var startTime = Date.now();
    
    function animate() {
        var elapsed = Date.now() - startTime;
        var progress = Math.min(elapsed / duration, 1);
        var eased = 1 - Math.pow(1 - progress, 3);
        
        camera.position.x = startPos.x + (targetPos.x - startPos.x) * eased;
        camera.position.y = startPos.y + (targetPos.y - startPos.y) * eased;
        camera.position.z = startPos.z + (targetPos.z - startPos.z) * eased;
        
        controls.update();
        
        if (progress < 1) {
            requestAnimationFrame(animate);
        }
    }
    
    // Initialize drag controls for repositioning objects
    initDragControls();
    
    animate();
}

function nextStep() {
    if (currentStepIndex >= TOUR_STEPS.length - 1) {
        goToStep(0);
    } else {
        goToStep(currentStepIndex + 1);
    }
}

function previousStep() {
    if (currentStepIndex > 0) {
        goToStep(currentStepIndex - 1);
    }
}

function toggleAutoPlay() {
    var autoBtn = document.getElementById('btn-auto');
    
    if (isAutoPlaying) {
        isAutoPlaying = false;
        if (autoPlayInterval) {
            clearInterval(autoPlayInterval);
            autoPlayInterval = null;
        }
        autoBtn.textContent = 'Auto Play';
    } else {
        isAutoPlaying = true;
        autoBtn.textContent = 'Stop';
        
        autoPlayInterval = setInterval(function() {
            if (currentStepIndex >= TOUR_STEPS.length - 1) {
                toggleAutoPlay();
            } else {
                nextStep();
            }
        }, 5000);
        
        if (currentStepIndex === 0) {
            nextStep();
        }
    }
}

setTimeout(function() {
    updateTourPanel();
}, 100);

// Expose functions globally
window.initScene = initScene;
window.simulateContextSwitch = simulateContextSwitch;
window.simulateFork = simulateFork;
window.setSimulationSpeed = setSimulationSpeed;
window.resetCamera = resetCamera;
window.nextStep = nextStep;
window.previousStep = previousStep;
window.toggleAutoPlay = toggleAutoPlay;
