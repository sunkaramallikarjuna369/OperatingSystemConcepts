/**
 * 03_cpu_scheduling - 360° Interactive Visualization
 * 
 * This scene visualizes CPU scheduling algorithms using a conveyor belt
 * metaphor. Processes queue up and move to the CPU based on the selected
 * scheduling algorithm.
 */


// Type definitions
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
let scene;
let camera;
let renderer;
let controls;
let cpuStation;
let conveyor;
let processes = [];
let clock;
let currentAlgorithm = 'fcfs';
let timeQuantum = 2;
let simulationSpeed = 1;
let isRunning = false;
let currentTime = 0;
let runningProcess = null;
let quantumRemaining = 0;
let infoPanel;
// Drag controls state
var draggableObjects = [];
var dragControls = null;
var isDragging = false;

let metricsPanel;

/**
 * Initialize the Three.js scene
 */
function initScene(container) {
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
    
    controls = new THREE.OrbitControls(camera, renderer.domElement);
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
    
    window.addEventListener('resize', function() { onWindowResize(container); });
    renderer.domElement.addEventListener('click', onMouseClick);
    renderer.domElement.addEventListener('mousemove', onMouseMove);
    
    // Initialize drag controls for repositioning objects
    initDragControls();
    
    animate();
}

/**
 * Create the factory floor
 */
function createFloor() {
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
function createConveyor() {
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
function createCPUStation() {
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
    cpuStation.userData = { type: 'cpu', draggable: true, name: 'CPU' };
    scene.add(cpuStation);
}

/**
 * Create initial set of processes
 */
function createInitialProcesses() {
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
function createProcess(id, name, burstTime, priority, queuePosition) {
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
    mesh.userData = { type: 'process', draggable: true, id, name };
    
    scene.add(mesh);
    
    const process = {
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
function addLighting() {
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
function createPanels(container) {
    // Info panel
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
function updateMetricsPanel() {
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
function calculateMetrics() {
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
function showProcessInfo(process) {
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
function onWindowResize(container) {
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
}

/**
 * Get next process based on algorithm
 */
function getNextProcess() {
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
function simulationStep() {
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
function moveProcessToCPU(process) {
    const targetPos = new THREE.Vector3(0, 2, 0);
    animateProcessMove(process.mesh, targetPos);
    (process.mesh.material).emissiveIntensity = 0.5;
}

/**
 * Move process back to queue
 */
function moveProcessToQueue(process) {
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
function moveProcessToCompleted(process) {
    const targetPos = new THREE.Vector3(15, 0, 0);
    animateProcessMove(process.mesh, targetPos);
    (process.mesh.material).color.setHex(CONFIG.colors.completed);
    (process.mesh.material).emissiveIntensity = 0.1;
}

/**
 * Animate process movement
 */
function animateProcessMove(mesh, target) {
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
function setAlgorithm(algorithm) {
    currentAlgorithm = algorithm;
}

function setTimeQuantum(quantum) {
    timeQuantum = quantum;
}

function setSimulationSpeed(speed) {
    simulationSpeed = speed;
}

function startSimulation() {
    isRunning = true;
    runSimulationLoop();
}

function pauseSimulation() {
    isRunning = false;
}

function stepSimulation() {
    simulationStep();
}

function resetSimulation() {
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
        (p.mesh.material).emissiveIntensity = 0.2;
    });
    
    updateMetricsPanel();
}

function runSimulationLoop() {
    if (!isRunning) return;
    
    simulationStep();
    setTimeout(runSimulationLoop, 1000 / simulationSpeed);
}

function resetCamera() {
    camera.position.set(12, 10, 12);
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
    
    context.fillStyle = 'rgba(0, 10, 20, 0.9)';
    context.beginPath();
    context.roundRect(10, 10, canvas.width - 20, canvas.height - 20, 15);
    context.fill();
    
    context.strokeStyle = color;
    context.lineWidth = 4;
    context.beginPath();
    context.roundRect(10, 10, canvas.width - 20, canvas.height - 20, 15);
    context.stroke();
    
    context.fillStyle = '#ffffff';
    context.font = 'bold 28px Arial';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    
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
        title: 'Welcome to CPU Scheduling!',
        description: 'Imagine a restaurant with ONE chef (the CPU) and many orders (processes) waiting to be cooked. The scheduler decides which order gets cooked next!',
        status: 'This visualization shows how the CPU decides which program to run next.',
        cameraPosition: { x: 12, y: 10, z: 12 },
        highlight: null,
        action: function() {
            createFloatingLabel('Welcome to CPU Scheduling!', new THREE.Vector3(0, 6, 0), '#00ffff');
        }
    },
    {
        id: 'cpu',
        title: 'The CPU Station - The Chef',
        description: 'See that glowing platform in the center? That\'s the CPU - your computer\'s "chef". It can only work on ONE process at a time, just like a chef can only cook one dish at a time.',
        status: 'The CPU is the brain of your computer. It executes instructions one process at a time.',
        cameraPosition: { x: 6, y: 5, z: 6 },
        highlight: 'cpu',
        action: function() {
            dimOtherObjects('cpu');
            createFloatingLabel('CPU: The Chef (works on ONE order at a time)', new THREE.Vector3(0, 5, 0), '#00ffff');
        }
    },
    {
        id: 'queue',
        title: 'The Ready Queue - Waiting Orders',
        description: 'The colored balls on the circular track are PROCESSES waiting their turn. This is called the READY QUEUE - like orders waiting to be cooked.',
        status: 'Processes wait in the ready queue until the CPU is ready to work on them.',
        cameraPosition: { x: 10, y: 8, z: 10 },
        highlight: 'process',
        action: function() {
            dimOtherObjects('process');
            createFloatingLabel('READY QUEUE: Orders waiting to be cooked', new THREE.Vector3(6, 4, 0), '#ffdd00');
        }
    },
    {
        id: 'fcfs',
        title: 'First-Come, First-Served (FCFS)',
        description: 'The simplest algorithm: whoever arrives first gets served first. Fair, but a long process can make everyone wait (like a big order holding up the line).',
        status: 'FCFS: Simple and fair, but short processes may wait behind long ones.',
        cameraPosition: { x: 12, y: 10, z: 12 },
        highlight: null,
        action: function() {
            restoreAllObjects();
            createFloatingLabel('FCFS: First in line gets served first', new THREE.Vector3(0, 6, 0), '#ff8844');
        }
    },
    {
        id: 'sjf',
        title: 'Shortest Job First (SJF)',
        description: 'The shortest process goes first. This minimizes average waiting time, but long processes might wait forever if short ones keep arriving!',
        status: 'SJF: Efficient but can starve long processes. Best average wait time.',
        cameraPosition: { x: 12, y: 10, z: 12 },
        highlight: null,
        action: function() {
            restoreAllObjects();
            createFloatingLabel('SJF: Smallest order gets cooked first', new THREE.Vector3(0, 6, 0), '#00ff88');
        }
    },
    {
        id: 'roundrobin',
        title: 'Round Robin - Taking Turns',
        description: 'Each process gets a small time slice (quantum), then goes back to the queue. Everyone gets a fair share! Like giving each order a few minutes of cooking time.',
        status: 'Round Robin: Fair sharing. Each process gets equal CPU time slices.',
        cameraPosition: { x: 12, y: 10, z: 12 },
        highlight: null,
        action: function() {
            restoreAllObjects();
            // Show arrow from queue to CPU and back
            if (processes.length > 0) {
                var processPos = processes[0].mesh.position.clone();
                processPos.y += 1;
                var cpuPos = new THREE.Vector3(0, 2, 0);
                createAnimatedArrow(processPos, cpuPos, 0x00ffff);
                createFloatingLabel('ROUND ROBIN: Everyone takes turns!', new THREE.Vector3(0, 6, 0), '#00ffff');
            }
        }
    },
    {
        id: 'complete',
        title: 'You\'re a Scheduling Expert!',
        description: 'Now you understand CPU scheduling! Try different algorithms using the dropdown and watch how processes move. Notice how waiting times change with each algorithm.',
        status: 'Congratulations! Try the simulation controls to see scheduling in action!',
        cameraPosition: { x: 12, y: 10, z: 12 },
        highlight: null,
        action: function() {
            restoreAllObjects();
            createFloatingLabel('Great job! Try the simulation!', new THREE.Vector3(0, 6, 0), '#00ff88');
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
        animateCameraTour(step.cameraPosition);
    }
    
    // Execute step action (floating labels, dimming, etc.)
    if (step.action) {
        setTimeout(step.action, 600);
    }
}

function animateCameraTour(targetPos) {
    var startPos = {
        x: camera.position.x,
        y: camera.position.y,
        z: camera.position.z
    };
    var duration = 1000;
    var startTime = Date.now();
    
    function animateStep() {
        var elapsed = Date.now() - startTime;
        var progress = Math.min(elapsed / duration, 1);
        var eased = 1 - Math.pow(1 - progress, 3);
        
        camera.position.x = startPos.x + (targetPos.x - startPos.x) * eased;
        camera.position.y = startPos.y + (targetPos.y - startPos.y) * eased;
        camera.position.z = startPos.z + (targetPos.z - startPos.z) * eased;
        
        controls.update();
        
        if (progress < 1) {
            requestAnimationFrame(animateStep);
        }
    }
    
    animateStep();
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
window.setAlgorithm = setAlgorithm;
window.setSimulationSpeed = setSimulationSpeed;
window.resetCamera = resetCamera;
window.startSimulation = startSimulation;
window.pauseSimulation = pauseSimulation;
window.stepSimulation = stepSimulation;
window.resetSimulation = resetSimulation;
window.nextStep = nextStep;
window.previousStep = previousStep;
window.toggleAutoPlay = toggleAutoPlay;
