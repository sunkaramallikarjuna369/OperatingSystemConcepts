/**
 * 11_security_and_protection - 360° Interactive Visualization
 * 
 * This scene visualizes security concepts with protection rings and ACLs.
 */


// Type definitions
// Configuration
const CONFIG = {
    colors: {
        kernel: 0xff4444,
        system: 0xff8844,
        user: 0x4488ff,
        resource: 0x00ff88,
        granted: 0x00ff00,
        denied: 0xff0000,
        background: 0x0a0515,
    },
    ringRadii: [3, 6, 9],
};

// Global state
let scene;
let camera;
let renderer;
let controls;
let clock;
let entities = [];
let accessLines = [];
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
    
    createProtectionRings();
    createEntities();
    createPermissionEdges();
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
 * Create protection rings
 */
function createProtectionRings() {
    const ringColors = [CONFIG.colors.kernel, CONFIG.colors.system, CONFIG.colors.user];
    const ringNames = ['Kernel', 'System', 'User'];
    
    CONFIG.ringRadii.forEach((radius, i) => {
        // Ring wall
        const geometry = new THREE.TorusGeometry(radius, 0.2, 16, 64);
        const material = new THREE.MeshStandardMaterial({
            color: ringColors[i],
            emissive: ringColors[i],
            emissiveIntensity: 0.2,
            transparent: true,
            opacity: 0.6,
        });
        
        const ring = new THREE.Mesh(geometry, material);
        ring.rotation.x = Math.PI / 2;
        scene.add(ring);
        
        // Ring floor
        const floorGeometry = new THREE.RingGeometry(
            i === 0 ? 0 : CONFIG.ringRadii[i - 1] + 0.5,
            radius - 0.5,
            64
        );
        const floorMaterial = new THREE.MeshStandardMaterial({
            color: ringColors[i],
            transparent: true,
            opacity: 0.1,
            side: THREE.DoubleSide,
        });
        const floor = new THREE.Mesh(floorGeometry, floorMaterial);
        floor.rotation.x = -Math.PI / 2;
        floor.position.y = -0.1;
        scene.add(floor);
    });
}

/**
 * Create entities (users, processes, resources)
 */
function createEntities() {
    // Kernel resources
    createEntity('kernel_mem', 'Kernel Memory', 'resource', 0, 0, 0, ['root']);
    
    // System services
    createEntity('sys_service', 'System Service', 'process', 1, Math.PI / 4, 0, ['admin', 'root']);
    createEntity('device_driver', 'Device Driver', 'resource', 1, Math.PI, 0, ['admin']);
    
    // User space
    createEntity('user_alice', 'Alice', 'user', 2, 0, 0, ['read', 'write']);
    createEntity('user_bob', 'Bob', 'user', 2, Math.PI / 2, 0, ['read']);
    createEntity('app_process', 'User App', 'process', 2, Math.PI, 0, ['read']);
    createEntity('user_file', 'User File', 'resource', 2, 3 * Math.PI / 2, 0, []);
}

/**
 * Create a single entity
 */
function createEntity(id, name, type, ring, angle, yOffset, permissions) {
    const radius = ring === 0 ? 0 : CONFIG.ringRadii[ring] - 1.5;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    
    let geometry;
    let color;
    
    if (type === 'user') {
        geometry = new THREE.ConeGeometry(0.4, 0.8, 8);
        color = CONFIG.colors.user;
    } else if (type === 'process') {
        geometry = new THREE.BoxGeometry(0.6, 0.6, 0.6);
        color = CONFIG.colors.system;
    } else {
        geometry = new THREE.SphereGeometry(0.4, 16, 16);
        color = CONFIG.colors.resource;
    }
    
    const material = new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: 0.3,
        metalness: 0.5,
        roughness: 0.5,
    });
    
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, 0.5 + yOffset, z);
    scene.add(mesh);
    
    const entity = { id, name, type, ring, mesh, permissions };
    mesh.userData = { entity };
    entities.push(entity);
    
    return entity;
}

/**
 * Create permission edges
 */
function createPermissionEdges() {
    // Alice can access user file
    createPermissionLine(
        entities.find(e => e.id === 'user_alice'),
        entities.find(e => e.id === 'user_file'),
        true
    );
    
    // Bob can read user file
    createPermissionLine(
        entities.find(e => e.id === 'user_bob'),
        entities.find(e => e.id === 'user_file'),
        true
    );
    
    // System service can access device driver
    createPermissionLine(
        entities.find(e => e.id === 'sys_service'),
        entities.find(e => e.id === 'device_driver'),
        true
    );
}

/**
 * Create a permission line between entities
 */
function createPermissionLine(from, to, granted) {
    const points = [
        from.mesh.position.clone(),
        to.mesh.position.clone(),
    ];
    
    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    const material = new THREE.LineBasicMaterial({
        color: granted ? CONFIG.colors.granted : CONFIG.colors.denied,
        transparent: true,
        opacity: 0.5,
    });
    
    const line = new THREE.Line(geometry, material);
    scene.add(line);
    accessLines.push(line);
}

/**
 * Add lighting
 */
function addLighting() {
    const ambientLight = new THREE.AmbientLight(0x404060, 0.5);
    scene.add(ambientLight);
    
    const pointLight = new THREE.PointLight(0xffffff, 1, 50);
    pointLight.position.set(0, 15, 0);
    scene.add(pointLight);
    
    // Colored accent lights for each ring
    const kernelLight = new THREE.PointLight(CONFIG.colors.kernel, 0.3, 10);
    kernelLight.position.set(0, 2, 0);
    scene.add(kernelLight);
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
 * Simulate access attempt
 */
function simulateAccess(fromId, toId) {
    const from = entities.find(e => e.id === fromId);
    const to = entities.find(e => e.id === toId);
    
    if (!from || !to) return;
    
    // Check if access is allowed (simplified)
    const granted = from.ring <= to.ring || from.permissions.includes('admin');
    
    // Animate access attempt
    const points = [from.mesh.position.clone(), to.mesh.position.clone()];
    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    const material = new THREE.LineBasicMaterial({
        color: granted ? CONFIG.colors.granted : CONFIG.colors.denied,
        linewidth: 3,
    });
    
    const line = new THREE.Line(geometry, material);
    scene.add(line);
    
    // Flash the target
    const originalEmissive = (to.mesh.material).emissiveIntensity;
    (to.mesh.material).emissiveIntensity = 1;
    (to.mesh.material).emissive.setHex(
        granted ? CONFIG.colors.granted : CONFIG.colors.denied
    );
    
    setTimeout(() => {
        scene.remove(line);
        (to.mesh.material).emissiveIntensity = originalEmissive;
        (to.mesh.material).emissive.setHex(CONFIG.colors.resource);
    }, 1500);
    
    showAccessResult(from, to, granted);
}

/**
 * Show access result
 */
function showAccessResult(from, to, granted) {
    infoPanel.innerHTML = `
        <h4 style="color: ${granted ? '#00ff00' : '#ff4444'}; margin: 0 0 15px 0;">
            Access ${granted ? 'Granted' : 'Denied'}
        </h4>
        <div style="line-height: 1.8;">
            <div><strong>Requester:</strong> ${from.name}</div>
            <div><strong>Resource:</strong> ${to.name}</div>
            <div><strong>Requester Ring:</strong> ${from.ring}</div>
            <div><strong>Resource Ring:</strong> ${to.ring}</div>
        </div>
        <p style="margin-top: 15px; font-size: 0.85rem; color: #aaa;">
            ${granted 
                ? 'Permission check passed. Access allowed.'
                : 'Insufficient privileges. Access blocked.'}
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
    
    const meshes = entities.map(e => e.mesh);
    const intersects = raycaster.intersectObjects(meshes);
    
    if (intersects.length > 0) {
        const entity = intersects[0].object.userData.entity;
        showEntityInfo(entity);
    }
}

/**
 * Show entity info
 */
function showEntityInfo(entity) {
    const ringNames = ['Kernel', 'System', 'User'];
    
    infoPanel.innerHTML = `
        <h4 style="color: #ff8844; margin: 0 0 15px 0;">${entity.name}</h4>
        <div style="line-height: 1.8;">
            <div><strong>Type:</strong> ${entity.type}</div>
            <div><strong>Ring:</strong> ${ringNames[entity.ring]} (${entity.ring})</div>
            <div><strong>Permissions:</strong> ${entity.permissions.join(', ') || 'none'}</div>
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
    
    // Gentle rotation for entities
    entities.forEach(entity => {
        entity.mesh.rotation.y = time * 0.5;
    });
    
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
        title: 'Welcome to Security and Protection!',
        description: 'Imagine your computer as a fortress with multiple walls. Security keeps bad guys out, and protection controls who can access what inside. Let\'s explore!',
        status: 'Security protects your computer from threats and controls access.',
        cameraPosition: { x: 15, y: 12, z: 15 },
        action: function() {
            createFloatingLabel('Welcome to Security!', new THREE.Vector3(0, 8, 0), '#00ffff');
        }
    },
    {
        id: 'rings',
        title: 'Protection Rings - Security Zones',
        description: 'The colored rings are PROTECTION RINGS - like security zones in a building. The inner ring (Ring 0) is the most trusted - only the kernel lives there. Outer rings have less power.',
        status: 'Protection rings separate trusted code from untrusted code.',
        cameraPosition: { x: 12, y: 8, z: 12 },
        action: function() {
            createFloatingLabel('RINGS: Inner = More trusted', new THREE.Vector3(0, 4, 0), '#ff4444');
        }
    },
    {
        id: 'users',
        title: 'Users and Processes',
        description: 'The floating entities are USERS and PROCESSES. Each has an identity and permissions. Like employees in a company - some can access the vault, others can\'t!',
        status: 'Users and processes have identities that determine their access.',
        cameraPosition: { x: 10, y: 10, z: 10 },
        action: function() {
            createFloatingLabel('USERS: Each has different permissions', new THREE.Vector3(5, 6, 0), '#4488ff');
        }
    },
    {
        id: 'acl',
        title: 'Access Control Lists (ACL)',
        description: 'The lines connecting entities to resources are PERMISSIONS. An ACL is like a guest list - it says who can read, write, or execute each resource.',
        status: 'ACLs define who can access what resources and how.',
        cameraPosition: { x: 15, y: 12, z: 15 },
        action: function() {
            createFloatingLabel('ACL: Who can access what?', new THREE.Vector3(0, 8, 0), '#00ff88');
        }
    },
    {
        id: 'authentication',
        title: 'Authentication - Who Are You?',
        description: 'AUTHENTICATION verifies identity - like showing your ID at the door. Passwords, fingerprints, and face recognition are all authentication methods.',
        status: 'Authentication verifies you are who you claim to be.',
        cameraPosition: { x: 15, y: 12, z: 15 },
        action: function() {
            createFloatingLabel('AUTHENTICATION: Prove your identity', new THREE.Vector3(0, 8, 0), '#ffdd00');
        }
    },
    {
        id: 'complete',
        title: 'You Understand Security!',
        description: 'Now you know! PROTECTION RINGS separate trust levels, USERS have identities, ACLs control access, and AUTHENTICATION verifies who you are. Click entities to explore!',
        status: 'Congratulations! Click on entities to see their permissions.',
        cameraPosition: { x: 15, y: 12, z: 15 },
        action: function() {
            restoreAllObjects();
            createFloatingLabel('Great job! Click to explore!', new THREE.Vector3(0, 8, 0), '#00ff88');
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
window.resetCamera = resetCamera;
window.nextStep = nextStep;
window.previousStep = previousStep;
window.toggleAutoPlay = toggleAutoPlay;
