/**
 * 01_intro_and_kernel - 360° Interactive Visualization
 * 
 * This scene represents the kernel * control room. User processes orbit around the kernel, sending system call
 * beams when they need OS services.
 */


// Type definitions for our OS visualization
// Scene configuration
const CONFIG = {
    kernelColor: 0x00ffff,
    processColor: 0x4488ff,
    cpuColor: 0xff8800,
    memoryColor: 0x00ff88,
    ioColor: 0xaa44ff,
    backgroundColor: 0x0a0a0f,
    protectionRingColors: [0x4488ff, 0xffaa00, 0xff4444],
};

// Global state
let scene;
let camera;
let renderer;
let controls;
let kernelCore;
let protectionRings = [];
let userProcesses = [];
let systemCallBeams = [];
let labels = [];
let clock;
let isAnimating = false;
let selectedProcess = null;

// Info panel element
let infoPanel;

/**
 * Initialize the Three.js scene
 */
function initScene(container) {
    // Create scene
    scene = new THREE.Scene();
    scene.background = new THREE.Color(CONFIG.backgroundColor);
    
    // Create camera
    camera = new THREE.PerspectiveCamera(
        60,
        container.clientWidth / container.clientHeight,
        0.1,
        1000
    );
    camera.position.set(12, 8, 12);
    
    // Create renderer
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    container.appendChild(renderer.domElement);
    
    // Create orbit controls for 360° navigation
    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 8;
    controls.maxDistance = 30;
    controls.maxPolarAngle = Math.PI * 0.85;
    controls.minPolarAngle = Math.PI * 0.1;
    
    // Initialize clock for animations
    clock = new THREE.Clock();
    
    // Build the scene
    createStarfield();
    createControlRoom();
    createKernelCore();
    createProtectionRings();
    createHardwareDevices();
    createUserProcesses();
    createLabels();
    addLighting();
    
    // Create info panel
    createInfoPanel(container);
    
    // Add event listeners
    window.addEventListener('resize', function() { onWindowResize(container); });
    renderer.domElement.addEventListener('click', onMouseClick);
    renderer.domElement.addEventListener('mousemove', onMouseMove);
    
    // Start animation loop
    animate();
}

/**
 * Create starfield background
 */
function createStarfield() {
    const starsGeometry = new THREE.BufferGeometry();
    const starPositions = [];
    
    for (let i = 0; i < 2000; i++) {
        const x = (Math.random() - 0.5) * 200;
        const y = (Math.random() - 0.5) * 200;
        const z = (Math.random() - 0.5) * 200;
        starPositions.push(x, y, z);
    }
    
    starsGeometry.setAttribute(
        'position',
        new THREE.Float32BufferAttribute(starPositions, 3)
    );
    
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
 * Create the control room floor and walls
 */
function createControlRoom() {
    // Floor with grid
    const floorGeometry = new THREE.CircleGeometry(20, 64);
    const floorMaterial = new THREE.MeshStandardMaterial({
        color: 0x1a1a2e,
        metalness: 0.8,
        roughness: 0.2,
    });
    const floor = new THREE.Mesh(floorGeometry, floorMaterial);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -3;
    scene.add(floor);
    
    // Grid lines on floor
    const gridHelper = new THREE.GridHelper(40, 40, 0x00ffff, 0x004444);
    gridHelper.position.y = -2.99;
    scene.add(gridHelper);
}

/**
 * Create the central kernel core - a glowing sphere
 */
function createKernelCore() {
    // Main kernel sphere
    const kernelGeometry = new THREE.SphereGeometry(1.5, 32, 32);
    const kernelMaterial = new THREE.MeshStandardMaterial({
        color: CONFIG.kernelColor,
        emissive: CONFIG.kernelColor,
        emissiveIntensity: 0.5,
        metalness: 0.3,
        roughness: 0.2,
    });
    kernelCore = new THREE.Mesh(kernelGeometry, kernelMaterial);
    kernelCore.userData = { type: 'kernel', name: 'Kernel Core' };
    scene.add(kernelCore);
    
    // Outer glow effect
    const glowGeometry = new THREE.SphereGeometry(1.8, 32, 32);
    const glowMaterial = new THREE.MeshBasicMaterial({
        color: CONFIG.kernelColor,
        transparent: true,
        opacity: 0.2,
    });
    const glow = new THREE.Mesh(glowGeometry, glowMaterial);
    kernelCore.add(glow);
    
    // Energy rings around kernel
    for (let i = 0; i < 3; i++) {
        const ringGeometry = new THREE.TorusGeometry(2 + i * 0.3, 0.02, 8, 64);
        const ringMaterial = new THREE.MeshBasicMaterial({
            color: CONFIG.kernelColor,
            transparent: true,
            opacity: 0.6 - i * 0.15,
        });
        const ring = new THREE.Mesh(ringGeometry, ringMaterial);
        ring.rotation.x = Math.PI / 2 + i * 0.2;
        ring.rotation.y = i * 0.3;
        kernelCore.add(ring);
    }
}

/**
 * Create protection rings (user mode, kernel mode boundaries)
 */
function createProtectionRings() {
    const ringRadii = [8, 5, 3];
    const ringNames = ['User Mode (Ring 3)', 'Supervisor (Ring 1-2)', 'Kernel Mode (Ring 0)'];
    
    ringRadii.forEach((radius, index) => {
        const ringGeometry = new THREE.TorusGeometry(radius, 0.05, 8, 64);
        const ringMaterial = new THREE.MeshBasicMaterial({
            color: CONFIG.protectionRingColors[index],
            transparent: true,
            opacity: 0.4,
        });
        const ring = new THREE.Mesh(ringGeometry, ringMaterial);
        ring.rotation.x = Math.PI / 2;
        ring.position.y = -2;
        ring.userData = { type: 'protectionRing', name: ringNames[index] };
        scene.add(ring);
        protectionRings.push(ring);
    });
}

/**
 * Create hardware device representations
 */
function createHardwareDevices() {
    const devices = [
        { name: 'CPU', color: CONFIG.cpuColor, angle: 0 },
        { name: 'Memory', color: CONFIG.memoryColor, angle: Math.PI * 2 / 3 },
        { name: 'I/O Devices', color: CONFIG.ioColor, angle: Math.PI * 4 / 3 },
    ];
    
    devices.forEach((device) => {
        const x = Math.cos(device.angle) * 4;
        const z = Math.sin(device.angle) * 4;
        
        // Device body
        const deviceGeometry = new THREE.BoxGeometry(1, 0.5, 1);
        const deviceMaterial = new THREE.MeshStandardMaterial({
            color: device.color,
            emissive: device.color,
            emissiveIntensity: 0.3,
            metalness: 0.7,
            roughness: 0.3,
        });
        const deviceMesh = new THREE.Mesh(deviceGeometry, deviceMaterial);
        deviceMesh.position.set(x, -2.5, z);
        deviceMesh.userData = { type: 'hardware', name: device.name };
        scene.add(deviceMesh);
        
        // Connection beam to kernel
        const beamGeometry = new THREE.CylinderGeometry(0.02, 0.02, 3, 8);
        const beamMaterial = new THREE.MeshBasicMaterial({
            color: device.color,
            transparent: true,
            opacity: 0.3,
        });
        const beam = new THREE.Mesh(beamGeometry, beamMaterial);
        beam.position.set(x / 2, -1.25, z / 2);
        beam.lookAt(0, 0, 0);
        beam.rotateX(Math.PI / 2);
        scene.add(beam);
    });
}

/**
 * Create user processes */
function createUserProcesses() {
    const processNames = ['Web Browser', 'Text Editor', 'File Manager', 'Terminal', 'Music Player'];
    
    processNames.forEach((name, index) => {
        const angle = (index / processNames.length) * Math.PI * 2;
        const radius = 7;
        
        const processGeometry = new THREE.SphereGeometry(0.4, 16, 16);
        const processMaterial = new THREE.MeshStandardMaterial({
            color: CONFIG.processColor,
            emissive: CONFIG.processColor,
            emissiveIntensity: 0.2,
            metalness: 0.5,
            roughness: 0.3,
        });
        const processMesh = new THREE.Mesh(processGeometry, processMaterial);
        
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;
        processMesh.position.set(x, 0, z);
        processMesh.userData = { type: 'process', name: name };
        
        scene.add(processMesh);
        
        userProcesses.push({
            mesh: processMesh,
            angle: angle,
            speed: 0.1 + Math.random() * 0.1,
            name: name,
            state: 'ready',
        });
    });
}

/**
 * Create floating text labels
 */
function createLabels() {
    const labelData = [
        { text: 'The kernel is the heart of the OS.\nIt controls everything.', position: new THREE.Vector3(0, 3, 0) },
        { text: 'Programs run in user mode\nwith limited access.', position: new THREE.Vector3(8, 2, 0) },
        { text: 'Protection rings keep user programs\nfrom crashing the system.', position: new THREE.Vector3(0, -1, 8) },
    ];
    
    labelData.forEach((data) => {
        const sprite = createTextSprite(data.text);
        sprite.position.copy(data.position);
        scene.add(sprite);
        labels.push({ sprite, text: data.text });
    });
}

/**
 * Create a text sprite for labels
 */
function createTextSprite(text) {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    canvas.width = 512;
    canvas.height = 128;
    
    // Background
    context.fillStyle = 'rgba(0, 20, 40, 0.8)';
    context.fillRect(0, 0, canvas.width, canvas.height);
    
    // Border
    context.strokeStyle = '#00ffff';
    context.lineWidth = 2;
    context.strokeRect(2, 2, canvas.width - 4, canvas.height - 4);
    
    // Text
    context.fillStyle = '#ffffff';
    context.font = '24px Arial';
    context.textAlign = 'center';
    
    const lines = text.split('\n');
    lines.forEach((line, index) => {
        context.fillText(line, canvas.width / 2, 40 + index * 30);
    });
    
    const texture = new THREE.CanvasTexture(canvas);
    const material = new THREE.SpriteMaterial({ map: texture, transparent: true });
    const sprite = new THREE.Sprite(material);
    sprite.scale.set(6, 1.5, 1);
    
    return sprite;
}

/**
 * Add lighting to the scene
 */
function addLighting() {
    // Ambient light
    const ambientLight = new THREE.AmbientLight(0x404040, 0.5);
    scene.add(ambientLight);
    
    // Point light at kernel
    const kernelLight = new THREE.PointLight(CONFIG.kernelColor, 1, 20);
    kernelLight.position.set(0, 0, 0);
    scene.add(kernelLight);
    
    // Directional light
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.5);
    directionalLight.position.set(10, 10, 10);
    scene.add(directionalLight);
}

/**
 * Create info panel for displaying component information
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
 * Update info panel content
 */
function updateInfoPanel(title, description) {
    infoPanel.innerHTML = `
        <h3 style="color: #00ffff; margin: 0 0 10px 0;">${title}</h3>
        <p style="margin: 0; line-height: 1.5;">${description}</p>
    `;
    infoPanel.style.display = 'block';
}

/**
 * Handle mouse click for object selection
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
    
    if (intersects.length > 0) {
        const object = intersects[0].object;
        const userData = object.userData;
        
        if (userData.type === 'kernel') {
            updateInfoPanel('Kernel Core', 
                'The kernel is the central component of the operating system. ' +
                'It manages system resources, handles hardware communication, ' +
                'and provides services to user programs through system calls.');
        } else if (userData.type === 'process') {
            updateInfoPanel(`Process: ${userData.name}`,
                'This is a user process running in user mode. ' +
                'It has limited access to system resources and must use ' +
                'system calls to request services from the kernel.');
            triggerSystemCall(object);
        } else if (userData.type === 'hardware') {
            updateInfoPanel(`Hardware: ${userData.name}`,
                'Hardware devices can only be accessed by the kernel. ' +
                'User programs must make system calls to interact with hardware.');
        } else if (userData.type === 'protectionRing') {
            updateInfoPanel(userData.name,
                'Protection rings separate different privilege levels. ' +
                'Ring 0 (kernel mode) has full access, while Ring 3 (user mode) ' +
                'has restricted access to protect system stability.');
        }
    }
}

/**
 * Trigger a system call animation from a process
 */
function triggerSystemCall(processMesh) {
    const points = [
        processMesh.position.clone(),
        new THREE.Vector3(0, 0, 0),
    ];
    
    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    const material = new THREE.LineBasicMaterial({
        color: CONFIG.kernelColor,
        transparent: true,
        opacity: 0.8,
    });
    
    const line = new THREE.Line(geometry, material);
    scene.add(line);
    
    // Remove after animation
    setTimeout(() => {
        scene.remove(line);
    }, 1000);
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
    
    // Update controls
    controls.update();
    
    // Animate kernel core pulsing
    if (kernelCore) {
        const scale = 1 + Math.sin(time * 2) * 0.05;
        kernelCore.scale.set(scale, scale, scale);
        
        // Rotate energy rings
        kernelCore.children.forEach((child, index) => {
            if (child instanceof THREE.Mesh) {
                child.rotation.z += delta * (0.5 + index * 0.2);
            }
        });
    }
    
    // Animate protection rings
    protectionRings.forEach((ring, index) => {
        ring.rotation.z += delta * 0.1 * (index + 1);
    });
    
    // Animate user processes orbiting
    userProcesses.forEach((process) => {
        process.angle += delta * process.speed;
        const radius = 7;
        process.mesh.position.x = Math.cos(process.angle) * radius;
        process.mesh.position.z = Math.sin(process.angle) * radius;
        process.mesh.position.y = Math.sin(process.angle * 2) * 0.5;
    });
    
    // Make labels face camera
    labels.forEach((label) => {
        label.sprite.lookAt(camera.position);
    });
    
    renderer.render(scene, camera);
}

/**
 * Play system call demonstration animation
 */
function playSystemCallDemo() {
    if (userProcesses.length > 0) {
        const randomProcess = userProcesses[Math.floor(Math.random() * userProcesses.length)];
        triggerSystemCall(randomProcess.mesh);
        updateInfoPanel('System Call in Progress',
            `${randomProcess.name} is making a system call to the kernel. ` +
            'The request travels through protection rings to reach kernel mode.');
    }
}

/**
 * Reset camera to initial position
 */
function resetCamera() {
    camera.position.set(12, 8, 12);
    controls.target.set(0, 0, 0);
    controls.update();
}

// ============================================
// GUIDED TOUR SYSTEM
// ============================================

// Tour steps - each step explains what's happening in simple terms
var TOUR_STEPS = [
    {
        id: 'welcome',
        title: 'Welcome to the Operating System!',
        description: 'Think of your computer like a city. The Operating System (OS) is the city manager that keeps everything running smoothly. Let\'s explore how it works!',
        status: 'This is your computer\'s control center. Everything you see represents a part of the operating system.',
        cameraPosition: { x: 12, y: 8, z: 12 },
        highlight: null
    },
    {
        id: 'kernel',
        title: 'The Kernel - The Boss',
        description: 'See that big glowing cyan sphere in the center? That\'s the KERNEL. It\'s like the mayor of our computer city - it controls everything and talks to all the hardware.',
        status: 'The kernel is the core of the OS. It has complete control over everything in the system.',
        cameraPosition: { x: 5, y: 3, z: 5 },
        highlight: 'kernel',
        action: function() { highlightObject('kernel'); }
    },
    {
        id: 'processes',
        title: 'User Programs - The Citizens',
        description: 'The small blue balls orbiting around are USER PROCESSES - these are your programs like web browsers, music players, and text editors. They\'re like citizens in our city.',
        status: 'Each blue ball is a running program. They orbit the kernel because they need its help to do things.',
        cameraPosition: { x: 10, y: 5, z: 10 },
        highlight: 'process',
        action: function() { highlightObject('process'); }
    },
    {
        id: 'hardware',
        title: 'Hardware - The City Infrastructure',
        description: 'The colored boxes (orange CPU, green Memory, purple I/O) are HARDWARE devices. Only the kernel can talk to them directly - programs must ask the kernel for help.',
        status: 'Hardware devices can only be accessed by the kernel. This keeps your computer safe and stable.',
        cameraPosition: { x: 8, y: 2, z: 8 },
        highlight: 'hardware',
        action: function() { highlightObject('hardware'); }
    },
    {
        id: 'protection',
        title: 'Protection Rings - Security Zones',
        description: 'See the colored rings on the floor? These are PROTECTION RINGS. The inner red ring (Ring 0) is where the kernel lives with full power. Programs live in the outer blue ring (Ring 3) with limited access.',
        status: 'Protection rings prevent programs from crashing your computer. Programs can\'t access things they shouldn\'t.',
        cameraPosition: { x: 12, y: 4, z: 0 },
        highlight: 'protectionRing',
        action: function() { highlightObject('protectionRing'); }
    },
    {
        id: 'systemcall',
        title: 'System Calls - Asking for Help',
        description: 'When a program needs something (like reading a file), it sends a SYSTEM CALL to the kernel. Watch the beam of light from a program to the kernel - that\'s a system call in action!',
        status: 'System calls are how programs ask the kernel for help. The kernel does the work and sends back the result.',
        cameraPosition: { x: 10, y: 6, z: 10 },
        highlight: null,
        action: function() { 
            if (userProcesses.length > 0) {
                triggerSystemCall(userProcesses[0].mesh);
            }
        }
    },
    {
        id: 'complete',
        title: 'You Did It!',
        description: 'Now you understand the basics! The KERNEL controls everything, PROGRAMS ask it for help through SYSTEM CALLS, and PROTECTION RINGS keep everything safe. Click on any object to learn more!',
        status: 'Congratulations! You now understand how an operating system works. Explore freely!',
        cameraPosition: { x: 12, y: 8, z: 12 },
        highlight: null
    }
];

var currentStepIndex = 0;
var isAutoPlaying = false;
var autoPlayInterval = null;

/**
 * Update the status bar text
 */
function setStatus(text) {
    var statusText = document.getElementById('status-text');
    if (statusText) {
        statusText.textContent = text;
    }
}

/**
 * Update the tour panel with current step
 */
function updateTourPanel() {
    var step = TOUR_STEPS[currentStepIndex];
    
    document.getElementById('step-number').textContent = 'Step ' + (currentStepIndex + 1);
    document.getElementById('total-steps').textContent = TOUR_STEPS.length;
    document.getElementById('tour-title').textContent = step.title;
    document.getElementById('tour-description').textContent = step.description;
    
    // Update status bar
    setStatus(step.status);
    
    // Update button states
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

/**
 * Go to a specific step
 */
function goToStep(index) {
    if (index < 0 || index >= TOUR_STEPS.length) return;
    
    currentStepIndex = index;
    var step = TOUR_STEPS[currentStepIndex];
    
    // Update UI
    updateTourPanel();
    
    // Move camera smoothly
    if (step.cameraPosition) {
        animateCamera(step.cameraPosition);
    }
    
    // Reset all highlights first
    resetHighlights();
    
    // Execute step action (highlight, animation, etc.)
    if (step.action) {
        setTimeout(step.action, 500);
    }
}

/**
 * Animate camera to position
 */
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
        
        // Ease out cubic
        var eased = 1 - Math.pow(1 - progress, 3);
        
        camera.position.x = startPos.x + (targetPos.x - startPos.x) * eased;
        camera.position.y = startPos.y + (targetPos.y - startPos.y) * eased;
        camera.position.z = startPos.z + (targetPos.z - startPos.z) * eased;
        
        controls.update();
        
        if (progress < 1) {
            requestAnimationFrame(animate);
        }
    }
    
    animate();
}

/**
 * Highlight objects of a specific type
 */
function highlightObject(type) {
    scene.traverse(function(obj) {
        if (obj.userData && obj.userData.type === type) {
            if (obj.material && obj.material.emissiveIntensity !== undefined) {
                obj.userData.wasHighlighted = true;
                obj.material.emissiveIntensity = 1.0;
            }
        }
    });
}

/**
 * Reset all highlights
 */
function resetHighlights() {
    scene.traverse(function(obj) {
        if (obj.userData && obj.userData.wasHighlighted) {
            if (obj.material && obj.material.emissiveIntensity !== undefined) {
                obj.material.emissiveIntensity = obj.userData.originalEmissive || 0.3;
            }
            obj.userData.wasHighlighted = false;
        }
    });
}

/**
 * Go to next step
 */
function nextStep() {
    if (currentStepIndex >= TOUR_STEPS.length - 1) {
        // Restart tour
        goToStep(0);
    } else {
        goToStep(currentStepIndex + 1);
    }
}

/**
 * Go to previous step
 */
function previousStep() {
    if (currentStepIndex > 0) {
        goToStep(currentStepIndex - 1);
    }
}

/**
 * Toggle auto play
 */
function toggleAutoPlay() {
    var autoBtn = document.getElementById('btn-auto');
    
    if (isAutoPlaying) {
        // Stop auto play
        isAutoPlaying = false;
        if (autoPlayInterval) {
            clearInterval(autoPlayInterval);
            autoPlayInterval = null;
        }
        autoBtn.textContent = 'Auto Play';
        autoBtn.classList.remove('btn-primary');
        autoBtn.classList.add('btn-secondary');
    } else {
        // Start auto play
        isAutoPlaying = true;
        autoBtn.textContent = 'Stop';
        autoBtn.classList.remove('btn-secondary');
        autoBtn.classList.add('btn-primary');
        
        // Advance every 5 seconds
        autoPlayInterval = setInterval(function() {
            if (currentStepIndex >= TOUR_STEPS.length - 1) {
                // Stop at the end
                toggleAutoPlay();
            } else {
                nextStep();
            }
        }, 5000);
        
        // Start immediately if at beginning
        if (currentStepIndex === 0) {
            nextStep();
        }
    }
}

// Initialize tour panel on load
setTimeout(function() {
    updateTourPanel();
}, 100);

// Expose functions globally
window.initScene = initScene;
window.playSystemCallDemo = playSystemCallDemo;
window.resetCamera = resetCamera;
window.nextStep = nextStep;
window.previousStep = previousStep;
window.toggleAutoPlay = toggleAutoPlay;
