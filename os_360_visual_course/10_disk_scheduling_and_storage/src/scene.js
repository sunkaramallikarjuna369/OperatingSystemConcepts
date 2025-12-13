/**
 * 10_disk_scheduling_and_storage - 360° Interactive Visualization
 * 
 * This scene visualizes disk scheduling algorithms with a 3D disk platter.
 */


// Type definitions
// Configuration
const CONFIG = {
    colors: {
        platter: 0xaabbcc,
        track: 0x334455,
        currentTrack: 0x00ffff,
        headArm: 0xff8844,
        request: 0xffdd00,
        serviced: 0x00ff88,
        path: 0xaa44ff,
        background: 0x0a0a20,
    },
    maxCylinder: 200,
    diskRadius: 10,
};

// Global state
let scene;
let camera;
let renderer;
let controls;
let clock;
let state;
let diskGroup;
let headArm;
let headTip;
let requestMarkers = [];
let pathLine = null;
let infoPanel;
// Drag controls state
var draggableObjects = [];
var dragControls = null;
var isDragging = false;


/**
 * Initialize the Three.js scene
 */
function initScene(container) {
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
    
    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    
    clock = new THREE.Clock();
    
    initState();
    createDisk();
    createHeadArm();
    addLighting();
    createInfoPanel(container);
    updateDisplay();
    
    window.addEventListener('resize', function() { onWindowResize(container); });
    
    // Initialize drag controls for repositioning objects
    initDragControls();
    
    animate();
}

/**
 * Initialize simulation state
 */
function initState() {
    state = {
        algorithm: 'FCFS',
        requestQueue: [98, 183, 37, 122, 14, 124, 65, 67],
        currentPosition: 53,
        direction: 1,
        totalSeek: 0,
        serviced: [],
        isRunning: false,
        speed: 1,
    };
}

/**
 * Create the disk platter
 */
function createDisk() {
    diskGroup = new THREE.Group();
    
    // Main platter
    const platterGeometry = new THREE.CylinderGeometry(CONFIG.diskRadius, CONFIG.diskRadius, 0.3, 64);
    const platterMaterial = new THREE.MeshStandardMaterial({
        color: CONFIG.colors.platter,
        metalness: 0.8,
        roughness: 0.2,
    });
    const platter = new THREE.Mesh(platterGeometry, platterMaterial);
    diskGroup.add(platter);
    
    // Create track rings
    for (let i = 1; i <= 10; i++) {
        const radius = (i / 10) * CONFIG.diskRadius * 0.9;
        const ringGeometry = new THREE.RingGeometry(radius - 0.05, radius + 0.05, 64);
        const ringMaterial = new THREE.MeshBasicMaterial({
            color: CONFIG.colors.track,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.3,
        });
        const ring = new THREE.Mesh(ringGeometry, ringMaterial);
        ring.rotation.x = -Math.PI / 2;
        ring.position.y = 0.16;
        diskGroup.add(ring);
    }
    
    // Spindle
    const spindleGeometry = new THREE.CylinderGeometry(0.5, 0.5, 0.5, 32);
    const spindleMaterial = new THREE.MeshStandardMaterial({
        color: 0x666666,
        metalness: 0.9,
        roughness: 0.1,
    });
    const spindle = new THREE.Mesh(spindleGeometry, spindleMaterial);
    spindle.position.y = 0.25;
    diskGroup.add(spindle);
    
    scene.add(diskGroup);
}

/**
 * Create the head arm
 */
function createHeadArm() {
    // Arm base
    const baseGeometry = new THREE.BoxGeometry(1, 0.5, 1);
    const baseMaterial = new THREE.MeshStandardMaterial({
        color: 0x444444,
        metalness: 0.7,
        roughness: 0.3,
    });
    const base = new THREE.Mesh(baseGeometry, baseMaterial);
    base.position.set(CONFIG.diskRadius + 1, 0.5, 0);
    scene.add(base);
    
    // Arm
    const armGeometry = new THREE.BoxGeometry(CONFIG.diskRadius, 0.2, 0.3);
    const armMaterial = new THREE.MeshStandardMaterial({
        color: CONFIG.colors.headArm,
        emissive: CONFIG.colors.headArm,
        emissiveIntensity: 0.2,
        metalness: 0.6,
        roughness: 0.4,
    });
    headArm = new THREE.Mesh(armGeometry, armMaterial);
    headArm.position.set(CONFIG.diskRadius / 2 + 0.5, 0.7, 0);
    scene.add(headArm);
    
    // Head tip
    const tipGeometry = new THREE.SphereGeometry(0.2, 16, 16);
    const tipMaterial = new THREE.MeshStandardMaterial({
        color: CONFIG.colors.currentTrack,
        emissive: CONFIG.colors.currentTrack,
        emissiveIntensity: 0.5,
    });
    headTip = new THREE.Mesh(tipGeometry, tipMaterial);
    updateHeadPosition();
    scene.add(headTip);
}

/**
 * Update head position based on current cylinder
 */
function updateHeadPosition() {
    const radius = (state.currentPosition / CONFIG.maxCylinder) * CONFIG.diskRadius * 0.9;
    headTip.position.set(radius, 0.7, 0);
    
    // Update arm to point to head
    const armLength = radius + 0.5;
    headArm.scale.x = armLength / (CONFIG.diskRadius / 2);
    headArm.position.x = armLength / 2 + 0.5;
}

/**
 * Add lighting
 */
function addLighting() {
    const ambientLight = new THREE.AmbientLight(0x404060, 0.5);
    scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(10, 20, 10);
    scene.add(directionalLight);
    
    const pointLight = new THREE.PointLight(0x00ffff, 0.5, 20);
    pointLight.position.set(0, 5, 0);
    scene.add(pointLight);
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
 * Update display
 */
function updateDisplay() {
    // Clear old markers
    requestMarkers.forEach(m => scene.remove(m));
    requestMarkers = [];
    
    // Create request markers
    state.requestQueue.forEach((cylinder, i) => {
        const radius = (cylinder / CONFIG.maxCylinder) * CONFIG.diskRadius * 0.9;
        const angle = (i / state.requestQueue.length) * Math.PI * 2;
        
        const geometry = new THREE.SphereGeometry(0.15, 16, 16);
        const isServiced = state.serviced.includes(cylinder);
        const material = new THREE.MeshBasicMaterial({
            color: isServiced ? CONFIG.colors.serviced : CONFIG.colors.request,
        });
        
        const marker = new THREE.Mesh(geometry, material);
        marker.position.set(
            Math.cos(angle) * radius,
            0.3,
            Math.sin(angle) * radius
        );
        scene.add(marker);
        requestMarkers.push(marker);
    });
    
    // Update info panel
    infoPanel.innerHTML = `
        <h4 style="color: #ff8844; margin: 0 0 15px 0;">Disk Scheduling</h4>
        <div style="line-height: 1.8; font-size: 0.9rem;">
            <div><strong>Algorithm:</strong> ${state.algorithm}</div>
            <div><strong>Head Position:</strong> ${state.currentPosition}</div>
            <div><strong>Total Seek:</strong> ${state.totalSeek} cylinders</div>
            <div><strong>Serviced:</strong> ${state.serviced.length}/${state.requestQueue.length}</div>
        </div>
        <div style="margin-top: 10px; font-size: 0.85rem; color: #aaa;">
            Queue: [${state.requestQueue.join(', ')}]
        </div>
    `;
}

/**
 * Get next request based on algorithm
 */
function getNextRequest() {
    const pending = state.requestQueue.filter(r => !state.serviced.includes(r));
    if (pending.length === 0) return null;
    
    switch (state.algorithm) {
        case 'FCFS':
            return pending[0];
            
        case 'SSTF':
            return pending.reduce((nearest, r) => {
                const distNearest = Math.abs(nearest - state.currentPosition);
                const distR = Math.abs(r - state.currentPosition);
                return distR < distNearest ? r : nearest;
            });
            
        case 'SCAN':
        case 'LOOK':
            const inDirection = pending.filter(r => 
                state.direction > 0 ? r >= state.currentPosition : r <= state.currentPosition
            );
            if (inDirection.length > 0) {
                return state.direction > 0 
                    ? Math.min(...inDirection)
                    : Math.max(...inDirection);
            }
            state.direction *= -1;
            return getNextRequest();
            
        case 'CSCAN':
            const forward = pending.filter(r => r >= state.currentPosition);
            if (forward.length > 0) {
                return Math.min(...forward);
            }
            state.currentPosition = 0;
            return Math.min(...pending);
            
        default:
            return pending[0];
    }
}

/**
 * Execute one step
 */
function step() {
    const next = getNextRequest();
    if (next === null) {
        return;
    }
    
    const seekDistance = Math.abs(next - state.currentPosition);
    state.totalSeek += seekDistance;
    state.currentPosition = next;
    state.serviced.push(next);
    
    updateHeadPosition();
    updateDisplay();
}

/**
 * Set algorithm
 */
function setAlgorithm(algo) {
    state.algorithm = algo;
    reset();
}

/**
 * Set request queue
 */
function setRequestQueue(queue) {
    const nums = queue.split(',').map(s => parseInt(s.trim())).filter(n => !isNaN(n) && n >= 0 && n <= CONFIG.maxCylinder);
    if (nums.length > 0) {
        state.requestQueue = nums;
        reset();
    }
}

/**
 * Reset simulation
 */
function reset() {
    state.currentPosition = 53;
    state.direction = 1;
    state.totalSeek = 0;
    state.serviced = [];
    updateHeadPosition();
    updateDisplay();
}

/**
 * Auto-run simulation
 */
function autoRun() {
    state.isRunning = true;
    const interval = setInterval(() => {
        if (!state.isRunning || state.serviced.length >= state.requestQueue.length) {
            clearInterval(interval);
            state.isRunning = false;
            return;
        }
        step();
    }, 800 / state.speed);
}

/**
 * Stop auto-run
 */
function stopRun() {
    state.isRunning = false;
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
    
    const time = clock.getElapsedTime();
    
    // Slowly rotate disk
    diskGroup.rotation.y = time * 0.5;
    
    controls.update();
    renderer.render(scene, camera);
}

function resetCamera() {
    camera.position.set(0, 15, 15);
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

var tourLabels = [];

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
    var material = new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false });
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

function clearTourVisuals() {
    tourLabels.forEach(function(label) {
        scene.remove(label);
        if (label.material.map) label.material.map.dispose();
        label.material.dispose();
    });
    tourLabels = [];
}

function restoreAllObjects() {
    scene.traverse(function(obj) {
        if (obj.material && obj.userData && obj.userData.originalOpacity !== undefined) {
            obj.material.opacity = obj.userData.originalOpacity;
        }
    });
}

var TOUR_STEPS = [
    {
        id: 'welcome',
        title: 'Welcome to Disk Scheduling!',
        description: 'Imagine a record player with a needle that reads data. The disk spins, and the needle (head) moves to different tracks. Scheduling decides the best order to read data!',
        status: 'Disk scheduling optimizes the order of read/write requests.',
        cameraPosition: { x: 0, y: 15, z: 15 },
        action: function() {
            createFloatingLabel('Welcome to Disk Scheduling!', new THREE.Vector3(0, 8, 0), '#00ffff');
        }
    },
    {
        id: 'platter',
        title: 'Disk Platter - The Spinning Record',
        description: 'The spinning disk is the PLATTER - where data is stored in circular tracks. Each track is like a groove on a vinyl record, numbered from center (0) to edge.',
        status: 'The platter stores data in circular tracks, like grooves on a record.',
        cameraPosition: { x: 0, y: 12, z: 12 },
        action: function() {
            createFloatingLabel('PLATTER: Data stored in circular tracks', new THREE.Vector3(0, 5, 0), '#00ff88');
        }
    },
    {
        id: 'head',
        title: 'Read/Write Head - The Needle',
        description: 'The arm with the glowing tip is the READ/WRITE HEAD. It moves in and out to reach different tracks. Moving the head takes time - that\'s called SEEK TIME.',
        status: 'The head moves to different tracks. Seek time is the time to move.',
        cameraPosition: { x: 8, y: 10, z: 10 },
        action: function() {
            createFloatingLabel('HEAD: Moves to read/write data', new THREE.Vector3(5, 5, 0), '#ff8844');
        }
    },
    {
        id: 'fcfs',
        title: 'FCFS - First Come, First Served',
        description: 'FCFS serves requests in the order they arrive. Simple but inefficient - the head might jump back and forth across the disk like a confused shopper!',
        status: 'FCFS: Simple but can cause lots of head movement.',
        cameraPosition: { x: 0, y: 15, z: 15 },
        action: function() {
            createFloatingLabel('FCFS: Serve in arrival order (simple)', new THREE.Vector3(0, 8, 0), '#4488ff');
        }
    },
    {
        id: 'sstf',
        title: 'SSTF - Shortest Seek Time First',
        description: 'SSTF always goes to the nearest request. Like a smart shopper who grabs nearby items first. Faster, but some requests might wait forever (starvation)!',
        status: 'SSTF: Go to nearest request. Fast but can cause starvation.',
        cameraPosition: { x: 0, y: 15, z: 15 },
        action: function() {
            createFloatingLabel('SSTF: Go to nearest (fast but unfair)', new THREE.Vector3(0, 8, 0), '#ffdd00');
        }
    },
    {
        id: 'scan',
        title: 'SCAN - The Elevator Algorithm',
        description: 'SCAN moves the head in one direction, serving all requests, then reverses. Like an elevator that goes up, stops at each floor, then goes down. Fair and efficient!',
        status: 'SCAN: Move in one direction, then reverse. Like an elevator.',
        cameraPosition: { x: 0, y: 15, z: 15 },
        action: function() {
            createFloatingLabel('SCAN: Elevator algorithm (fair)', new THREE.Vector3(0, 8, 0), '#ff4444');
        }
    },
    {
        id: 'complete',
        title: 'You Understand Disk Scheduling!',
        description: 'Now you know! The HEAD moves to TRACKS on the PLATTER. FCFS is simple, SSTF is fast, and SCAN is fair. Try different algorithms to see how they work!',
        status: 'Congratulations! Try different algorithms to compare them.',
        cameraPosition: { x: 0, y: 15, z: 15 },
        action: function() {
            restoreAllObjects();
            createFloatingLabel('Great job! Try the simulation!', new THREE.Vector3(0, 8, 0), '#00ff88');
        }
    }
];

var currentStepIndex = 0;
var isAutoPlaying = false;
var autoPlayInterval = null;

function setStatus(text) {
    var statusText = document.getElementById('status-text');
    if (statusText) statusText.textContent = text;
}

function updateTourPanel() {
    var step = TOUR_STEPS[currentStepIndex];
    var stepNum = document.getElementById('step-number');
    var totalSteps = document.getElementById('total-steps');
    var title = document.getElementById('tour-title');
    var desc = document.getElementById('tour-description');
    
    if (stepNum) stepNum.textContent = 'Step ' + (currentStepIndex + 1);
    if (totalSteps) totalSteps.textContent = TOUR_STEPS.length;
    if (title) title.textContent = step.title;
    if (desc) desc.textContent = step.description;
    setStatus(step.status);
    
    var prevBtn = document.getElementById('btn-prev');
    var nextBtn = document.getElementById('btn-next');
    if (prevBtn) prevBtn.disabled = currentStepIndex === 0;
    if (nextBtn) {
        if (currentStepIndex === TOUR_STEPS.length - 1) nextBtn.textContent = 'Restart Tour';
        else if (currentStepIndex === 0) nextBtn.textContent = 'Start Tour';
        else nextBtn.textContent = 'Next';
    }
}

function goToStep(index) {
    if (index < 0 || index >= TOUR_STEPS.length) return;
    currentStepIndex = index;
    var step = TOUR_STEPS[currentStepIndex];
    clearTourVisuals();
    restoreAllObjects();
    updateTourPanel();
    if (step.cameraPosition) animateCameraTour(step.cameraPosition);
    if (step.action) setTimeout(step.action, 600);
}

function animateCameraTour(targetPos) {
    var startPos = { x: camera.position.x, y: camera.position.y, z: camera.position.z };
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
        if (progress < 1) requestAnimationFrame(animateStep);
    }
    animateStep();
}

function nextStep() {
    if (currentStepIndex >= TOUR_STEPS.length - 1) goToStep(0);
    else goToStep(currentStepIndex + 1);
}

function previousStep() {
    if (currentStepIndex > 0) goToStep(currentStepIndex - 1);
}

function toggleAutoPlay() {
    var autoBtn = document.getElementById('btn-auto');
    if (isAutoPlaying) {
        isAutoPlaying = false;
        if (autoPlayInterval) { clearInterval(autoPlayInterval); autoPlayInterval = null; }
        if (autoBtn) autoBtn.textContent = 'Auto Play';
    } else {
        isAutoPlaying = true;
        if (autoBtn) autoBtn.textContent = 'Stop';
        autoPlayInterval = setInterval(function() {
            if (currentStepIndex >= TOUR_STEPS.length - 1) toggleAutoPlay();
            else nextStep();
        }, 5000);
        if (currentStepIndex === 0) nextStep();
    }
}

setTimeout(function() { updateTourPanel(); }, 100);

// Expose functions globally
window.initScene = initScene;
window.setAlgorithm = setAlgorithm;
window.resetCamera = resetCamera;
window.nextStep = nextStep;
window.previousStep = previousStep;
window.toggleAutoPlay = toggleAutoPlay;
