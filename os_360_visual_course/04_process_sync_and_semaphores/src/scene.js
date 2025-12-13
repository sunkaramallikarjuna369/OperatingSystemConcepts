/**
 * 04_process_sync_and_semaphores - 360° Interactive Visualization
 * 
 * This scene visualizes process synchronization using a factory metaphor.
 * Semaphores control access to critical sections (workstations).
 */


// Type definitions
// Configuration
const CONFIG = {
    colors: {
        criticalSection: 0xff8844,
        semaphore: 0x00ffff,
        available: 0x00ff88,
        blocked: 0xff4444,
        worker: 0x4488ff,
        waiting: 0xffdd00,
        mutex: 0xaa44ff,
        background: 0x0f1520,
    },
};

// Global state
let scene;
let camera;
let renderer;
let controls;
let clock;
let semaphores = [];
let workers = [];
let criticalSections = [];
let isRunning = false;
let simulationSpeed = 1;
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
    scene.fog = new THREE.FogExp2(CONFIG.colors.background, 0.015);
    
    camera = new THREE.PerspectiveCamera(
        60,
        container.clientWidth / container.clientHeight,
        0.1,
        1000
    );
    camera.position.set(15, 12, 15);
    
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
    
    clock = new THREE.Clock();
    
    createFactory();
    createCriticalSections();
    createWorkers();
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
 * Create factory floor
 */
function createFactory() {
    // Floor
    const floorGeometry = new THREE.PlaneGeometry(40, 40);
    const floorMaterial = new THREE.MeshStandardMaterial({
        color: 0x1a1a2e,
        metalness: 0.8,
        roughness: 0.3,
    });
    const floor = new THREE.Mesh(floorGeometry, floorMaterial);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);
    
    // Grid
    const gridHelper = new THREE.GridHelper(40, 40, 0x00ffff, 0x002222);
    gridHelper.position.y = 0.01;
    scene.add(gridHelper);
}

/**
 * Create critical sections with semaphores
 */
function createCriticalSections() {
    const sectionData = [
        { id: 'CS1', position: new THREE.Vector3(-8, 0, -5), maxCount: 2, name: 'Database' },
        { id: 'CS2', position: new THREE.Vector3(8, 0, -5), maxCount: 1, name: 'Printer' },
        { id: 'CS3', position: new THREE.Vector3(0, 0, 5), maxCount: 3, name: 'Buffer' },
    ];
    
    sectionData.forEach(data => {
        const section = createCriticalSection(data.id, data.position, data.maxCount, data.name);
        criticalSections.push(section);
        semaphores.push(section.semaphore);
    });
}

/**
 * Create a single critical section
 */
function createCriticalSection(id, position, maxCount, name) {
    const group = new THREE.Group();
    group.position.copy(position);
    
    // Platform
    const platformGeometry = new THREE.CylinderGeometry(3, 3, 0.3, 32);
    const platformMaterial = new THREE.MeshStandardMaterial({
        color: 0x2a2a4a,
        metalness: 0.7,
        roughness: 0.3,
    });
    const platform = new THREE.Mesh(platformGeometry, platformMaterial);
    platform.position.y = 0.15;
    group.add(platform);
    
    // Boundary ring
    const ringGeometry = new THREE.TorusGeometry(3, 0.1, 8, 32);
    const ringMaterial = new THREE.MeshBasicMaterial({
        color: CONFIG.colors.criticalSection,
        transparent: true,
        opacity: 0.8,
    });
    const ring = new THREE.Mesh(ringGeometry, ringMaterial);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.4;
    group.add(ring);
    
    // Semaphore gate
    const semaphore = createSemaphore(id, maxCount, new THREE.Vector3(0, 0, 3.5));
    group.add(semaphore.gate);
    
    group.userData = { type: 'criticalSection', id, name };
    scene.add(group);
    
    return {
        id,
        position,
        mesh: group,
        semaphore: { ...semaphore, position: position.clone().add(new THREE.Vector3(0, 0, 3.5)) },
        occupants: [],
    };
}

/**
 * Create a semaphore gate
 */
function createSemaphore(id, maxCount, localPosition) {
    const gate = new THREE.Group();
    gate.position.copy(localPosition);
    
    // Gate posts
    const postGeometry = new THREE.CylinderGeometry(0.1, 0.1, 2, 8);
    const postMaterial = new THREE.MeshStandardMaterial({
        color: CONFIG.colors.semaphore,
        emissive: CONFIG.colors.semaphore,
        emissiveIntensity: 0.3,
    });
    
    const leftPost = new THREE.Mesh(postGeometry, postMaterial);
    leftPost.position.set(-1, 1, 0);
    gate.add(leftPost);
    
    const rightPost = new THREE.Mesh(postGeometry, postMaterial);
    rightPost.position.set(1, 1, 0);
    gate.add(rightPost);
    
    // Counter display
    const counterGeometry = new THREE.BoxGeometry(1.5, 0.6, 0.2);
    const counterMaterial = new THREE.MeshBasicMaterial({
        color: CONFIG.colors.available,
    });
    const counter = new THREE.Mesh(counterGeometry, counterMaterial);
    counter.position.set(0, 2.2, 0);
    gate.add(counter);
    
    // Gate bar
    const barGeometry = new THREE.BoxGeometry(2, 0.1, 0.1);
    const barMaterial = new THREE.MeshStandardMaterial({
        color: CONFIG.colors.available,
        emissive: CONFIG.colors.available,
        emissiveIntensity: 0.5,
    });
    const bar = new THREE.Mesh(barGeometry, barMaterial);
    bar.position.set(0, 1.8, 0);
    gate.add(bar);
    
    gate.userData = { type: 'semaphore', draggable: true, id };
    
    return {
        id,
        count: maxCount,
        maxCount,
        position: localPosition,
        gate,
        counter,
        waitingQueue: [],
    };
}

/**
 * Create worker robots
 */
function createWorkers() {
    const workerPositions = [
        new THREE.Vector3(-12, 0, 0),
        new THREE.Vector3(-10, 0, 3),
        new THREE.Vector3(12, 0, 0),
        new THREE.Vector3(10, 0, 3),
        new THREE.Vector3(0, 0, -10),
    ];
    
    workerPositions.forEach((pos, index) => {
        const worker = createWorker(index + 1, pos);
        workers.push(worker);
    });
}

/**
 * Create a single worker robot
 */
function createWorker(id, position) {
    const group = new THREE.Group();
    group.position.copy(position);
    
    // Body
    const bodyGeometry = new THREE.CylinderGeometry(0.4, 0.5, 1, 8);
    const bodyMaterial = new THREE.MeshStandardMaterial({
        color: CONFIG.colors.worker,
        emissive: CONFIG.colors.worker,
        emissiveIntensity: 0.2,
        metalness: 0.7,
        roughness: 0.3,
    });
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    body.position.y = 0.5;
    group.add(body);
    
    // Head
    const headGeometry = new THREE.SphereGeometry(0.3, 16, 16);
    const head = new THREE.Mesh(headGeometry, bodyMaterial);
    head.position.y = 1.2;
    group.add(head);
    
    // ID indicator
    const indicatorGeometry = new THREE.RingGeometry(0.5, 0.6, 16);
    const indicatorMaterial = new THREE.MeshBasicMaterial({
        color: CONFIG.colors.worker,
        side: THREE.DoubleSide,
    });
    const indicator = new THREE.Mesh(indicatorGeometry, indicatorMaterial);
    indicator.rotation.x = Math.PI / 2;
    indicator.position.y = 0.02;
    group.add(indicator);
    
    group.userData = { type: 'worker', id };
    scene.add(group);
    
    return {
        id,
        mesh: group,
        state: 'idle',
        targetSemaphore: null,
        position: position.clone(),
        heldResources: [],
    };
}

/**
 * Add lighting
 */
function addLighting() {
    const ambientLight = new THREE.AmbientLight(0x404060, 0.5);
    scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.6);
    directionalLight.position.set(10, 20, 10);
    directionalLight.castShadow = true;
    scene.add(directionalLight);
    
    // Point lights at critical sections
    criticalSections.forEach(cs => {
        const light = new THREE.PointLight(CONFIG.colors.criticalSection, 0.5, 10);
        light.position.copy(cs.position).add(new THREE.Vector3(0, 3, 0));
        scene.add(light);
    });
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
 * Show semaphore info
 */
function showSemaphoreInfo(semaphore) {
    const statusColor = semaphore.count > 0 ? '#00ff88' : '#ff4444';
    infoPanel.innerHTML = `
        <h3 style="color: #00ffff; margin: 0 0 15px 0;">Semaphore: ${semaphore.id}</h3>
        <div style="line-height: 1.8;">
            <div><strong>Count:</strong> <span style="color: ${statusColor};">${semaphore.count}/${semaphore.maxCount}</span></div>
            <div><strong>Status:</strong> ${semaphore.count > 0 ? 'Available' : 'Blocked'}</div>
            <div><strong>Waiting:</strong> ${semaphore.waitingQueue.length} processes</div>
        </div>
        <p style="margin-top: 15px; font-size: 0.85rem; color: #88aacc;">
            Semaphores control access to shared resources. Wait (P) decrements, Signal (V) increments.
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
        
        if (obj.userData.type === 'semaphore') {
            const sem = semaphores.find(s => s.id === obj.userData.id);
            if (sem) showSemaphoreInfo(sem);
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
 * Semaphore wait (P) operation
 */
function semaphoreWait(semaphore, worker) {
    if (semaphore.count > 0) {
        semaphore.count--;
        updateSemaphoreVisual(semaphore);
        return true;
    } else {
        semaphore.waitingQueue.push(worker);
        worker.state = 'waiting';
        return false;
    }
}

/**
 * Semaphore signal (V) operation
 */
function semaphoreSignal(semaphore) {
    if (semaphore.waitingQueue.length > 0) {
        const nextWorker = semaphore.waitingQueue.shift();
        nextWorker.state = 'moving';
    } else {
        semaphore.count++;
    }
    updateSemaphoreVisual(semaphore);
}

/**
 * Update semaphore visual
 */
function updateSemaphoreVisual(semaphore) {
    const color = semaphore.count > 0 ? CONFIG.colors.available : CONFIG.colors.blocked;
    (semaphore.counter.material).color.setHex(color);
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
    
    // Animate workers
    workers.forEach(worker => {
        if (worker.state === 'waiting') {
            // Pulse effect for waiting workers
            const scale = 1 + Math.sin(time * 3) * 0.1;
            worker.mesh.scale.set(scale, scale, scale);
        }
    });
    
    // Animate semaphore gates
    semaphores.forEach(sem => {
        const bar = sem.gate.children[3];
        if (bar && sem.count > 0) {
            bar.rotation.z = Math.sin(time * 2) * 0.1;
        }
    });
    
    renderer.render(scene, camera);
}

// Export functions for UI
function startSimulation() {
    isRunning = true;
}

function pauseSimulation() {
    isRunning = false;
}

function setSimulationSpeed(speed) {
    simulationSpeed = speed;
}

function resetSimulation() {
    isRunning = false;
    semaphores.forEach(sem => {
        sem.count = sem.maxCount;
        sem.waitingQueue = [];
        updateSemaphoreVisual(sem);
    });
    workers.forEach(w => {
        w.state = 'idle';
        w.heldResources = [];
    });
}

function resetCamera() {
    camera.position.set(15, 12, 15);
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
var tourArrows = [];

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

function createAnimatedArrow(fromPos, toPos, color) {
    color = color || 0x00ffff;
    var direction = new THREE.Vector3().subVectors(toPos, fromPos);
    var length = direction.length();
    direction.normalize();
    
    var arrowGeometry = new THREE.CylinderGeometry(0.08, 0.08, length * 0.8, 8);
    var arrowMaterial = new THREE.MeshBasicMaterial({ color: color, transparent: true, opacity: 0.9 });
    var arrow = new THREE.Mesh(arrowGeometry, arrowMaterial);
    
    var midpoint = new THREE.Vector3().addVectors(fromPos, toPos).multiplyScalar(0.5);
    arrow.position.copy(midpoint);
    arrow.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction);
    
    var headGeometry = new THREE.ConeGeometry(0.2, 0.5, 8);
    var headMaterial = new THREE.MeshBasicMaterial({ color: color, transparent: true, opacity: 0.9 });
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
            }
        }
    });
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
        title: 'Welcome to the Synchronization Factory!',
        description: 'Imagine a factory where workers need to share tools. If two workers grab the same tool at once, things break! This visualization shows how computers prevent that.',
        status: 'This shows how programs share resources safely without conflicts.',
        cameraPosition: { x: 15, y: 12, z: 15 },
        action: function() {
            createFloatingLabel('Welcome to Synchronization!', new THREE.Vector3(0, 6, 0), '#00ffff');
        }
    },
    {
        id: 'workers',
        title: 'Workers - The Programs',
        description: 'The colored robots are WORKERS (processes). Each worker needs to use shared resources to do their job, but they must take turns!',
        status: 'Workers are programs that need to share resources like files or memory.',
        cameraPosition: { x: 10, y: 8, z: 10 },
        action: function() {
            dimOtherObjects('worker');
            createFloatingLabel('WORKERS: Programs that share resources', new THREE.Vector3(0, 5, 0), '#4488ff');
        }
    },
    {
        id: 'critical',
        title: 'Critical Sections - The Shared Workstations',
        description: 'The glowing platforms are CRITICAL SECTIONS - shared workstations that only ONE worker can use at a time. Like a single bathroom - you lock the door!',
        status: 'Critical sections are shared resources. Only one process can use them at a time.',
        cameraPosition: { x: 12, y: 10, z: 12 },
        action: function() {
            dimOtherObjects('criticalSection');
            createFloatingLabel('CRITICAL SECTION: Only ONE at a time!', new THREE.Vector3(0, 4, 0), '#ff8844');
        }
    },
    {
        id: 'semaphore',
        title: 'Semaphores - The Traffic Lights',
        description: 'The gates with counters are SEMAPHORES - like traffic lights that control how many workers can enter. The number shows how many "permits" are available.',
        status: 'Semaphores control access. The counter shows available permits.',
        cameraPosition: { x: 10, y: 8, z: 10 },
        action: function() {
            dimOtherObjects('semaphore');
            createFloatingLabel('SEMAPHORE: Traffic light for programs', new THREE.Vector3(0, 5, 0), '#00ff88');
        }
    },
    {
        id: 'waiting',
        title: 'Waiting and Signaling',
        description: 'When a worker wants to enter, they WAIT (ask for a permit). When they leave, they SIGNAL (return the permit). This prevents crashes!',
        status: 'Wait = request access. Signal = release access. This prevents conflicts.',
        cameraPosition: { x: 15, y: 12, z: 15 },
        action: function() {
            restoreAllObjects();
            createFloatingLabel('WAIT to enter, SIGNAL when done!', new THREE.Vector3(0, 6, 0), '#ffdd00');
        }
    },
    {
        id: 'complete',
        title: 'You Understand Synchronization!',
        description: 'Now you know how programs share resources safely! SEMAPHORES control access, CRITICAL SECTIONS are protected areas, and WORKERS wait their turn.',
        status: 'Congratulations! Try the simulation to see synchronization in action!',
        cameraPosition: { x: 15, y: 12, z: 15 },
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
window.setSimulationSpeed = setSimulationSpeed;
window.resetCamera = resetCamera;
window.nextStep = nextStep;
window.previousStep = previousStep;
window.toggleAutoPlay = toggleAutoPlay;
