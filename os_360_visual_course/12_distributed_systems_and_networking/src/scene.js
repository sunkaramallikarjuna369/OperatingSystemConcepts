/**
 * 12_distributed_systems_and_networking - 360° Interactive Visualization
 * 
 * This scene visualizes distributed systems with network nodes and messages.
 */


// Type definitions
// Configuration
const CONFIG = {
    colors: {
        server: 0x4488ff,
        client: 0x00ff88,
        leader: 0xffdd00,
        link: 0x00ffff,
        message: 0xff8844,
        failed: 0xff4444,
        background: 0x050510,
    },
};

// Global state
let scene;
let camera;
let renderer;
let controls;
let clock;
let nodes = new Map();
let links = [];
let messages = [];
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
    camera.position.set(0, 20, 25);
    
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    container.appendChild(renderer.domElement);
    
    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    
    clock = new THREE.Clock();
    
    createNetwork();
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
 * Create the network of nodes
 */
function createNetwork() {
    // Create server nodes in a ring
    const serverPositions = [
        { x: 0, z: 0, name: 'Server-1', isLeader: true },
        { x: 8, z: 0, name: 'Server-2', isLeader: false },
        { x: 4, z: 7, name: 'Server-3', isLeader: false },
        { x: -4, z: 7, name: 'Server-4', isLeader: false },
        { x: -8, z: 0, name: 'Server-5', isLeader: false },
    ];
    
    serverPositions.forEach((pos, i) => {
        createNode(`server-${i + 1}`, pos.name, 'server', pos.x, pos.z, pos.isLeader);
    });
    
    // Create client nodes
    const clientPositions = [
        { x: 12, z: 5, name: 'Client-A' },
        { x: 10, z: -6, name: 'Client-B' },
        { x: -10, z: -6, name: 'Client-C' },
    ];
    
    clientPositions.forEach((pos, i) => {
        createNode(`client-${i + 1}`, pos.name, 'client', pos.x, pos.z, false);
    });
    
    // Create connections
    createLink('server-1', 'server-2');
    createLink('server-1', 'server-3');
    createLink('server-1', 'server-4');
    createLink('server-1', 'server-5');
    createLink('server-2', 'server-3');
    createLink('server-4', 'server-5');
    createLink('client-1', 'server-2');
    createLink('client-2', 'server-2');
    createLink('client-3', 'server-5');
}

/**
 * Create a network node
 */
function createNode(id, name, type, x, z, isLeader) {
    const radius = type === 'server' ? 1 : 0.6;
    const color = isLeader ? CONFIG.colors.leader : (type === 'server' ? CONFIG.colors.server : CONFIG.colors.client);
    
    const geometry = new THREE.SphereGeometry(radius, 32, 32);
    const material = new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: 0.3,
        metalness: 0.5,
        roughness: 0.5,
    });
    
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, 0, z);
    scene.add(mesh);
    
    // Add leader crown
    if (isLeader) {
        const crownGeometry = new THREE.TorusGeometry(1.3, 0.1, 8, 32);
        const crownMaterial = new THREE.MeshBasicMaterial({
            color: CONFIG.colors.leader,
            transparent: true,
            opacity: 0.6,
        });
        const crown = new THREE.Mesh(crownGeometry, crownMaterial);
        crown.rotation.x = Math.PI / 2;
        crown.position.y = 1.5;
        mesh.add(crown);
    }
    
    const node = {
        id,
        name,
        type,
        isLeader,
        isAlive: true,
        logicalClock: 0,
        mesh,
        position: new THREE.Vector3(x, 0, z),
        connections: [],
    };
    
    mesh.userData = { node };
    nodes.set(id, node);
}

/**
 * Create a network link between nodes
 */
function createLink(fromId, toId) {
    const from = nodes.get(fromId);
    const to = nodes.get(toId);
    
    if (!from || !to) return;
    
    from.connections.push(toId);
    to.connections.push(fromId);
    
    const points = [from.position.clone(), to.position.clone()];
    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    const material = new THREE.LineBasicMaterial({
        color: CONFIG.colors.link,
        transparent: true,
        opacity: 0.4,
    });
    
    const line = new THREE.Line(geometry, material);
    scene.add(line);
    links.push(line);
}

/**
 * Create starfield background
 */
function createStarfield() {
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
function addLighting() {
    const ambientLight = new THREE.AmbientLight(0x404060, 0.5);
    scene.add(ambientLight);
    
    const pointLight = new THREE.PointLight(0xffffff, 1, 100);
    pointLight.position.set(0, 20, 0);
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
 * Send a message between nodes
 */
function sendMessage(fromId, toId) {
    const from = nodes.get(fromId);
    const to = nodes.get(toId);
    
    if (!from || !to || !from.isAlive || !to.isAlive) return;
    
    // Increment logical clock
    from.logicalClock++;
    
    // Create message visualization
    const geometry = new THREE.SphereGeometry(0.3, 16, 16);
    const material = new THREE.MeshBasicMaterial({
        color: CONFIG.colors.message,
        transparent: true,
        opacity: 0.8,
    });
    
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.copy(from.position);
    scene.add(mesh);
    
    messages.push({
        from: fromId,
        to: toId,
        content: `Clock: ${from.logicalClock}`,
        mesh,
        progress: 0,
    });
}

/**
 * Fail a node
 */
function failNode(nodeId) {
    const node = nodes.get(nodeId);
    if (!node) return;
    
    node.isAlive = false;
    (node.mesh.material).color.setHex(CONFIG.colors.failed);
    (node.mesh.material).emissive.setHex(CONFIG.colors.failed);
    (node.mesh.material).emissiveIntensity = 0.1;
    
    // If leader failed, trigger election
    if (node.isLeader) {
        node.isLeader = false;
        setTimeout(() => electLeader(), 1000);
    }
}

/**
 * Recover a node
 */
function recoverNode(nodeId) {
    const node = nodes.get(nodeId);
    if (!node) return;
    
    node.isAlive = true;
    const color = node.type === 'server' ? CONFIG.colors.server : CONFIG.colors.client;
    (node.mesh.material).color.setHex(color);
    (node.mesh.material).emissive.setHex(color);
    (node.mesh.material).emissiveIntensity = 0.3;
}

/**
 * Elect a new leader
 */
function electLeader() {
    // Simple election: first alive server becomes leader
    for (const [id, node] of nodes) {
        if (node.type === 'server' && node.isAlive && !node.isLeader) {
            node.isLeader = true;
            (node.mesh.material).color.setHex(CONFIG.colors.leader);
            (node.mesh.material).emissive.setHex(CONFIG.colors.leader);
            
            // Add crown
            const crownGeometry = new THREE.TorusGeometry(1.3, 0.1, 8, 32);
            const crownMaterial = new THREE.MeshBasicMaterial({
                color: CONFIG.colors.leader,
                transparent: true,
                opacity: 0.6,
            });
            const crown = new THREE.Mesh(crownGeometry, crownMaterial);
            crown.rotation.x = Math.PI / 2;
            crown.position.y = 1.5;
            node.mesh.add(crown);
            
            showInfo('Leader Election', `${node.name} elected leader`);
            break;
        }
    }
}

/**
 * Show info
 */
function showInfo(title, message) {
    infoPanel.innerHTML = `
        <h4 style="color: #4488ff; margin: 0 0 15px 0;">${title}</h4>
        <p style="line-height: 1.6;">${message}</p>
    `;
    infoPanel.style.display = 'block';
}

/**
 * Show node info
 */
function showNodeInfo(node) {
    const status = node.isAlive ? 'Online' : 'Offline';
    const statusColor = node.isAlive ? '#00ff88' : '#ff4444';
    
    infoPanel.innerHTML = `
        <h4 style="color: #4488ff; margin: 0 0 15px 0;">${node.name}</h4>
        <div style="line-height: 1.8;">
            <div><strong>Type:</strong> ${node.type}</div>
            <div><strong>Status:</strong> <span style="color: ${statusColor};">${status}</span></div>
            <div><strong>Leader:</strong> ${node.isLeader ? 'Yes' : 'No'}</div>
            <div><strong>Logical Clock:</strong> ${node.logicalClock}</div>
            <div><strong>Connections:</strong> ${node.connections.length}</div>
        </div>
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
    
    const meshes = Array.from(nodes.values()).map(n => n.mesh);
    const intersects = raycaster.intersectObjects(meshes);
    
    if (intersects.length > 0) {
        const node = intersects[0].object.userData.node;
        showNodeInfo(node);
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
    
    // Animate messages
    messages.forEach((msg, index) => {
        msg.progress += delta * 0.5;
        
        if (msg.progress >= 1) {
            scene.remove(msg.mesh);
            messages.splice(index, 1);
            
            // Update receiver's clock
            const to = nodes.get(msg.to);
            if (to) {
                to.logicalClock++;
            }
        } else {
            const from = nodes.get(msg.from);
            const to = nodes.get(msg.to);
            if (from && to) {
                msg.mesh.position.lerpVectors(from.position, to.position, msg.progress);
            }
        }
    });
    
    // Gentle node animation
    nodes.forEach(node => {
        if (node.isAlive) {
            node.mesh.rotation.y += delta * 0.5;
        }
    });
    
    controls.update();
    renderer.render(scene, camera);
}

function resetCamera() {
    camera.position.set(0, 20, 25);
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
        title: 'Welcome to Distributed Systems!',
        description: 'Imagine many computers working together like a team. Each computer (node) can talk to others by sending messages. Together they can do more than any single computer!',
        status: 'Distributed systems are multiple computers working together.',
        cameraPosition: { x: 0, y: 20, z: 25 },
        action: function() {
            createFloatingLabel('Welcome to Distributed Systems!', new THREE.Vector3(0, 10, 0), '#00ffff');
        }
    },
    {
        id: 'nodes',
        title: 'Nodes - The Team Members',
        description: 'The glowing spheres are NODES - individual computers in the network. Servers (big spheres) provide services, while clients (smaller spheres) request services.',
        status: 'Nodes are individual computers that communicate over a network.',
        cameraPosition: { x: 10, y: 15, z: 20 },
        action: function() {
            createFloatingLabel('NODES: Computers in the network', new THREE.Vector3(5, 8, 0), '#00ff88');
        }
    },
    {
        id: 'messages',
        title: 'Message Passing - How They Talk',
        description: 'Nodes communicate by sending MESSAGES. Click "Send Message" to see a message travel from one node to another. This is how distributed systems coordinate!',
        status: 'Message passing is how nodes communicate with each other.',
        cameraPosition: { x: 0, y: 20, z: 25 },
        action: function() {
            createFloatingLabel('MESSAGES: How nodes communicate', new THREE.Vector3(0, 10, 0), '#ffdd00');
        }
    },
    {
        id: 'failure',
        title: 'Node Failure - When Things Go Wrong',
        description: 'In distributed systems, nodes can FAIL (crash, disconnect). The system must handle failures gracefully. Click "Fail Node" to see what happens when a node goes down.',
        status: 'Distributed systems must handle node failures gracefully.',
        cameraPosition: { x: 0, y: 20, z: 25 },
        action: function() {
            createFloatingLabel('FAILURE: Nodes can crash or disconnect', new THREE.Vector3(0, 10, 0), '#ff4444');
        }
    },
    {
        id: 'leader',
        title: 'Leader Election - Choosing a Boss',
        description: 'Sometimes nodes need to agree on a LEADER to coordinate work. Leader election algorithms help nodes vote and choose one leader. Click "Elect Leader" to see it!',
        status: 'Leader election helps nodes agree on who coordinates the group.',
        cameraPosition: { x: 0, y: 20, z: 25 },
        action: function() {
            createFloatingLabel('LEADER: One node coordinates the group', new THREE.Vector3(0, 10, 0), '#4488ff');
        }
    },
    {
        id: 'complete',
        title: 'You Understand Distributed Systems!',
        description: 'Now you know! NODES are computers, MESSAGES let them talk, FAILURES happen but systems recover, and LEADER ELECTION helps coordinate. Try the demo buttons!',
        status: 'Congratulations! Try the demo buttons to see distributed systems in action.',
        cameraPosition: { x: 0, y: 20, z: 25 },
        action: function() {
            restoreAllObjects();
            createFloatingLabel('Great job! Try the demos!', new THREE.Vector3(0, 10, 0), '#00ff88');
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
window.sendMessage = sendMessage;
window.failNode = failNode;
window.recoverNode = recoverNode;
window.electLeader = electLeader;
window.resetCamera = resetCamera;
window.nextStep = nextStep;
window.previousStep = previousStep;
window.toggleAutoPlay = toggleAutoPlay;
