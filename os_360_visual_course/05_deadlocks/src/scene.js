/**
 * 05_deadlocks - 360° Interactive Visualization
 * 
 * This scene visualizes deadlock concepts using a resource allocation graph.
 * Processes and resources are nodes, edges show requests and assignments.
 */


// Type definitions
// Configuration
const CONFIG = {
    colors: {
        process: 0x4488ff,
        resource: 0xff8844,
        requestEdge: 0xffdd00,
        assignmentEdge: 0x00ff88,
        deadlock: 0xff4444,
        safe: 0x00ff88,
        unsafe: 0xff8844,
        background: 0x050510,
    },
};

// Global state
let scene;
let camera;
let renderer;
let controls;
let clock;
let processes = new Map();
let resources = new Map();
let edges = [];
let deadlockCycle = [];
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
    camera.position.set(12, 8, 12);
    
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    container.appendChild(renderer.domElement);
    
    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.5;
    
    clock = new THREE.Clock();
    
    createStarfield();
    createInitialGraph();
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
 * Create starfield background
 */
function createStarfield() {
    const starsGeometry = new THREE.BufferGeometry();
    const starPositions = [];
    
    for (let i = 0; i < 2000; i++) {
        starPositions.push(
            (Math.random() - 0.5) * 200,
            (Math.random() - 0.5) * 200,
            (Math.random() - 0.5) * 200
        );
    }
    
    starsGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starPositions, 3));
    
    const starsMaterial = new THREE.PointsMaterial({
        color: 0xffffff,
        size: 0.1,
        transparent: true,
        opacity: 0.8,
    });
    
    const stars = new THREE.Points(starsGeometry, starsMaterial);
    scene.add(stars);
}

/**
 * Create initial resource allocation graph
 */
function createInitialGraph() {
    // Create processes
    createProcess('P1', new THREE.Vector3(-5, 2, 0));
    createProcess('P2', new THREE.Vector3(0, 4, 0));
    createProcess('P3', new THREE.Vector3(5, 2, 0));
    
    // Create resources
    createResource('R1', new THREE.Vector3(-3, -2, 0), 1);
    createResource('R2', new THREE.Vector3(3, -2, 0), 1);
    
    // Create initial edges (potential deadlock scenario)
    createEdge('P1', 'R1', 'assignment');
    createEdge('P2', 'R2', 'assignment');
    createEdge('P1', 'R2', 'request');
    createEdge('P2', 'R1', 'request');
}

/**
 * Create a process node
 */
function createProcess(id, position) {
    const geometry = new THREE.SphereGeometry(0.6, 32, 32);
    const material = new THREE.MeshStandardMaterial({
        color: CONFIG.colors.process,
        emissive: CONFIG.colors.process,
        emissiveIntensity: 0.3,
        metalness: 0.5,
        roughness: 0.3,
    });
    
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.copy(position);
    mesh.userData = { type: 'process', draggable: true, id };
    scene.add(mesh);
    
    // Add glow ring
    const ringGeometry = new THREE.RingGeometry(0.7, 0.8, 32);
    const ringMaterial = new THREE.MeshBasicMaterial({
        color: CONFIG.colors.process,
        transparent: true,
        opacity: 0.5,
        side: THREE.DoubleSide,
    });
    const ring = new THREE.Mesh(ringGeometry, ringMaterial);
    ring.position.copy(position);
    scene.add(ring);
    
    processes.set(id, {
        id,
        mesh,
        position,
        heldResources: [],
        requestedResources: [],
    });
}

/**
 * Create a resource node
 */
function createResource(id, position, instances) {
    const geometry = new THREE.BoxGeometry(0.8, 0.8, 0.8);
    const material = new THREE.MeshStandardMaterial({
        color: CONFIG.colors.resource,
        emissive: CONFIG.colors.resource,
        emissiveIntensity: 0.3,
        metalness: 0.5,
        roughness: 0.3,
    });
    
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.copy(position);
    mesh.userData = { type: 'resource', draggable: true, id };
    scene.add(mesh);
    
    resources.set(id, {
        id,
        mesh,
        position,
        instances,
        available: instances,
        heldBy: [],
    });
}

/**
 * Create an edge between nodes
 */
function createEdge(from, to, type) {
    const fromNode = processes.get(from) || resources.get(from);
    const toNode = processes.get(to) || resources.get(to);
    
    if (!fromNode || !toNode) return;
    
    const points = [fromNode.position.clone(), toNode.position.clone()];
    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    
    const color = type === 'request' ? CONFIG.colors.requestEdge : CONFIG.colors.assignmentEdge;
    const material = new THREE.LineBasicMaterial({
        color,
        linewidth: 2,
    });
    
    if (type === 'request') {
        material.transparent = true;
        material.opacity = 0.7;
    }
    
    const line = new THREE.Line(geometry, material);
    scene.add(line);
    
    edges.push({ from, to, type, line });
    
    // Update node data
    if (type === 'assignment') {
        const resource = resources.get(from);
        const process = processes.get(to);
        if (resource && process) {
            resource.heldBy.push(to);
            resource.available--;
            process.heldResources.push(from);
        }
    } else {
        const process = processes.get(from);
        if (process) {
            process.requestedResources.push(to);
        }
    }
}

/**
 * Add lighting
 */
function addLighting() {
    const ambientLight = new THREE.AmbientLight(0x404060, 0.5);
    scene.add(ambientLight);
    
    const pointLight = new THREE.PointLight(0xffffff, 1, 50);
    pointLight.position.set(0, 10, 0);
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
 * Detect deadlock using cycle detection
 */
function detectDeadlock() {
    deadlockCycle = [];
    
    // Build adjacency list for wait-for graph
    const waitFor = new Map();
    
    processes.forEach((_, pid) => {
        waitFor.set(pid, []);
    });
    
    // For each request edge, find who holds the resource
    edges.forEach(edge => {
        if (edge.type === 'request') {
            const resource = resources.get(edge.to);
            if (resource) {
                resource.heldBy.forEach(holder => {
                    if (holder !== edge.from) {
                        waitFor.get(edge.from)?.push(holder);
                    }
                });
            }
        }
    });
    
    // DFS to find cycle
    const visited = new Set();
    const recStack = new Set();
    const path = [];
    
    function dfs(node) {
        visited.add(node);
        recStack.add(node);
        path.push(node);
        
        const neighbors = waitFor.get(node) || [];
        for (const neighbor of neighbors) {
            if (!visited.has(neighbor)) {
                if (dfs(neighbor)) return true;
            } else if (recStack.has(neighbor)) {
                // Found cycle
                const cycleStart = path.indexOf(neighbor);
                deadlockCycle = path.slice(cycleStart);
                return true;
            }
        }
        
        path.pop();
        recStack.delete(node);
        return false;
    }
    
    for (const pid of processes.keys()) {
        if (!visited.has(pid)) {
            if (dfs(pid)) {
                highlightDeadlock();
                return true;
            }
        }
    }
    
    return false;
}

/**
 * Highlight deadlock cycle
 */
function highlightDeadlock() {
    // Highlight processes in cycle
    deadlockCycle.forEach(pid => {
        const process = processes.get(pid);
        if (process) {
            (process.mesh.material).emissive.setHex(CONFIG.colors.deadlock);
            (process.mesh.material).emissiveIntensity = 0.8;
        }
    });
    
    // Show deadlock message
    infoPanel.innerHTML = `
        <h3 style="color: #ff4444; margin: 0 0 15px 0;">DEADLOCK DETECTED</h3>
        <p style="line-height: 1.6;">
            Circular wait found: ${deadlockCycle.join(' → ')} → ${deadlockCycle[0]}
        </p>
        <p style="margin-top: 10px; font-size: 0.85rem; color: #ff8888;">
            These processes are waiting forever in a cycle.
        </p>
    `;
    infoPanel.style.display = 'block';
    infoPanel.style.borderColor = '#ff4444';
}

/**
 * Run Banker's Algorithm
 */
function runBankersAlgorithm() {
    // Simplified Banker's Algorithm
    const available = new Map();
    resources.forEach((r, id) => available.set(id, r.available));
    
    const finished = new Set();
    let changed = true;
    
    while (changed) {
        changed = false;
        
        processes.forEach((process, pid) => {
            if (finished.has(pid)) return;
            
            // Check if process can finish with available resources
            let canFinish = true;
            process.requestedResources.forEach(rid => {
                if ((available.get(rid) || 0) < 1) {
                    canFinish = false;
                }
            });
            
            if (canFinish) {
                finished.add(pid);
                changed = true;
                
                // Release held resources
                process.heldResources.forEach(rid => {
                    available.set(rid, (available.get(rid) || 0) + 1);
                });
            }
        });
    }
    
    const isSafe = finished.size === processes.size;
    
    infoPanel.innerHTML = `
        <h3 style="color: ${isSafe ? '#00ff88' : '#ff8844'}; margin: 0 0 15px 0;">
            ${isSafe ? 'SAFE STATE' : 'UNSAFE STATE'}
        </h3>
        <p style="line-height: 1.6;">
            ${isSafe 
                ? 'All processes can complete without deadlock.' 
                : 'System may enter deadlock. Some processes cannot complete.'}
        </p>
    `;
    infoPanel.style.display = 'block';
    infoPanel.style.borderColor = isSafe ? '#00ff88' : '#ff8844';
    
    return isSafe;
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
    
    const meshes = [...Array.from(processes.values()).map(p => p.mesh),
                    ...Array.from(resources.values()).map(r => r.mesh)];
    const intersects = raycaster.intersectObjects(meshes);
    
    if (intersects.length > 0) {
        const userData = intersects[0].object.userData;
        if (userData.type === 'process') {
            showProcessInfo(userData.id);
        } else if (userData.type === 'resource') {
            showResourceInfo(userData.id);
        }
    }
}

/**
 * Show process info
 */
function showProcessInfo(id) {
    const process = processes.get(id);
    if (!process) return;
    
    infoPanel.innerHTML = `
        <h3 style="color: #4488ff; margin: 0 0 15px 0;">Process ${id}</h3>
        <div style="line-height: 1.8;">
            <div><strong>Holding:</strong> ${process.heldResources.join(', ') || 'None'}</div>
            <div><strong>Requesting:</strong> ${process.requestedResources.join(', ') || 'None'}</div>
        </div>
    `;
    infoPanel.style.display = 'block';
    infoPanel.style.borderColor = '#4488ff';
}

/**
 * Show resource info
 */
function showResourceInfo(id) {
    const resource = resources.get(id);
    if (!resource) return;
    
    infoPanel.innerHTML = `
        <h3 style="color: #ff8844; margin: 0 0 15px 0;">Resource ${id}</h3>
        <div style="line-height: 1.8;">
            <div><strong>Instances:</strong> ${resource.instances}</div>
            <div><strong>Available:</strong> ${resource.available}</div>
            <div><strong>Held by:</strong> ${resource.heldBy.join(', ') || 'None'}</div>
        </div>
    `;
    infoPanel.style.display = 'block';
    infoPanel.style.borderColor = '#ff8844';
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
    
    controls.update();
    
    // Animate process nodes
    processes.forEach(process => {
        process.mesh.rotation.y = time * 0.5;
    });
    
    // Animate resource nodes
    resources.forEach(resource => {
        resource.mesh.rotation.x = time * 0.3;
        resource.mesh.rotation.y = time * 0.5;
    });
    
    // Pulse deadlock cycle
    if (deadlockCycle.length > 0) {
        const pulse = Math.sin(time * 4) * 0.3 + 0.7;
        deadlockCycle.forEach(pid => {
            const process = processes.get(pid);
            if (process) {
                (process.mesh.material).emissiveIntensity = pulse;
            }
        });
    }
    
    renderer.render(scene, camera);
}

/**
 * Reset the visualization
 */
function resetVisualization() {
    deadlockCycle = [];
    
    processes.forEach(process => {
        (process.mesh.material).emissive.setHex(CONFIG.colors.process);
        (process.mesh.material).emissiveIntensity = 0.3;
    });
    
    infoPanel.style.display = 'none';
}

function resetCamera() {
    camera.position.set(12, 8, 12);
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
        title: 'Welcome to Deadlock City!',
        description: 'Imagine a traffic jam where cars are stuck in a circle - each car waiting for the one in front to move, but nobody can! That\'s a DEADLOCK in computers.',
        status: 'This visualization shows how processes can get stuck waiting for each other forever.',
        cameraPosition: { x: 12, y: 8, z: 12 },
        highlight: null,
        action: function() {
            createFloatingLabel('Welcome to Deadlock City!', new THREE.Vector3(0, 5, 0), '#00ffff');
        }
    },
    {
        id: 'processes',
        title: 'Processes - The Blue Spheres',
        description: 'The BLUE spheres are PROCESSES - running programs that need resources to do their work. Think of them as workers who need tools.',
        status: 'Processes are programs that need resources (like files, memory, or devices) to run.',
        cameraPosition: { x: 8, y: 6, z: 8 },
        highlight: 'process',
        action: function() {
            dimOtherObjects('process');
            createFloatingLabel('PROCESSES: Workers who need tools', new THREE.Vector3(0, 4, 0), '#4488ff');
        }
    },
    {
        id: 'resources',
        title: 'Resources - The Orange Boxes',
        description: 'The ORANGE boxes are RESOURCES - things processes need, like files, printers, or memory. Each resource can only be used by ONE process at a time.',
        status: 'Resources are limited things that processes must share (files, printers, memory, etc.).',
        cameraPosition: { x: 10, y: 6, z: 10 },
        highlight: 'resource',
        action: function() {
            dimOtherObjects('resource');
            createFloatingLabel('RESOURCES: Tools that only ONE can use', new THREE.Vector3(0, 4, 0), '#ff8844');
        }
    },
    {
        id: 'edges',
        title: 'Request and Assignment Edges',
        description: 'YELLOW lines = "I want this resource" (request). GREEN lines = "I have this resource" (assignment). When these form a CIRCLE, we have a deadlock!',
        status: 'Yellow = requesting, Green = holding. A cycle of these edges means deadlock!',
        cameraPosition: { x: 12, y: 8, z: 12 },
        highlight: null,
        action: function() {
            restoreAllObjects();
            createFloatingLabel('LINES: Yellow=Want, Green=Have', new THREE.Vector3(0, 5, 0), '#ffdd00');
        }
    },
    {
        id: 'deadlock',
        title: 'The Deadly Cycle',
        description: 'DEADLOCK happens when: Process A holds Resource 1 and wants Resource 2, while Process B holds Resource 2 and wants Resource 1. Neither can proceed!',
        status: 'Deadlock = circular waiting. Everyone is stuck waiting for someone else.',
        cameraPosition: { x: 12, y: 8, z: 12 },
        highlight: null,
        action: function() {
            restoreAllObjects();
            createFloatingLabel('DEADLOCK: A circle of waiting!', new THREE.Vector3(0, 5, 0), '#ff4444');
        }
    },
    {
        id: 'detection',
        title: 'Detecting Deadlocks',
        description: 'Click "Detect Deadlock" to find cycles in the graph. If there\'s a cycle, the edges turn RED to show the deadlock. The system is stuck!',
        status: 'Detection finds cycles in the resource allocation graph. Red = deadlock found!',
        cameraPosition: { x: 12, y: 8, z: 12 },
        highlight: null,
        action: function() {
            restoreAllObjects();
            createFloatingLabel('Click DETECT to find the cycle!', new THREE.Vector3(0, 5, 0), '#ff4444');
        }
    },
    {
        id: 'complete',
        title: 'You\'re a Deadlock Expert!',
        description: 'Now you understand deadlocks! Try the "Detect Deadlock" button to find cycles, or "Banker\'s Algorithm" to check if the system is safe. Click on nodes to learn more!',
        status: 'Congratulations! Try the buttons to see deadlock detection in action!',
        cameraPosition: { x: 12, y: 8, z: 12 },
        highlight: null,
        action: function() {
            restoreAllObjects();
            createFloatingLabel('Great job! Try the buttons!', new THREE.Vector3(0, 5, 0), '#00ff88');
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
window.detectDeadlock = detectDeadlock;
window.runBankersAlgorithm = runBankersAlgorithm;
window.resetVisualization = resetVisualization;
window.resetCamera = resetCamera;
window.nextStep = nextStep;
window.previousStep = previousStep;
window.toggleAutoPlay = toggleAutoPlay;
