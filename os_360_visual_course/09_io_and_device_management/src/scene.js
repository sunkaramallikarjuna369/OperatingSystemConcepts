/**
 * 09_io_and_device_management - 360° Interactive Visualization
 * 
 * This scene visualizes I/O concepts including interrupts, polling, and DMA.
 */


// Type definitions
// Configuration
const CONFIG = {
    colors: {
        cpu: 0x00ffff,
        memory: 0x00ff88,
        disk: 0xff8844,
        keyboard: 0x4488ff,
        network: 0xaa44ff,
        display: 0xffdd00,
        interrupt: 0xff4444,
        dma: 0xffaa00,
        background: 0x0a0a1a,
    },
};

// Global state
let scene;
let camera;
let renderer;
let controls;
let clock;
let cpu;
let memory;
let devices = [];
let interruptPulses = [];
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
    camera.position.set(0, 15, 20);
    
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    container.appendChild(renderer.domElement);
    
    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    
    clock = new THREE.Clock();
    
    createCPU();
    createMemory();
    createDevices();
    createDataBus();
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
 * Create the CPU
 */
function createCPU() {
    const geometry = new THREE.BoxGeometry(3, 1.5, 3);
    const material = new THREE.MeshStandardMaterial({
        color: CONFIG.colors.cpu,
        emissive: CONFIG.colors.cpu,
        emissiveIntensity: 0.3,
        metalness: 0.7,
        roughness: 0.3,
    });
    
    cpu = new THREE.Mesh(geometry, material);
    cpu.position.set(0, 0, 0);
    cpu.userData = { type: 'cpu', draggable: true, name: 'CPU' };
    scene.add(cpu);
    
    // CPU glow ring
    const ringGeometry = new THREE.RingGeometry(2, 2.3, 32);
    const ringMaterial = new THREE.MeshBasicMaterial({
        color: CONFIG.colors.cpu,
        transparent: true,
        opacity: 0.3,
        side: THREE.DoubleSide,
    });
    const ring = new THREE.Mesh(ringGeometry, ringMaterial);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.8;
    scene.add(ring);
}

/**
 * Create memory module
 */
function createMemory() {
    const geometry = new THREE.BoxGeometry(4, 1, 2);
    const material = new THREE.MeshStandardMaterial({
        color: CONFIG.colors.memory,
        emissive: CONFIG.colors.memory,
        emissiveIntensity: 0.2,
        metalness: 0.5,
        roughness: 0.5,
    });
    
    memory = new THREE.Mesh(geometry, material);
    memory.position.set(0, 0, -8);
    memory.userData = { type: 'memory', name: 'RAM' };
    scene.add(memory);
}

/**
 * Create I/O devices
 */
function createDevices() {
    const deviceConfigs = [
        { name: 'Disk', type: 'storage', color: CONFIG.colors.disk, angle: 0 },
        { name: 'Keyboard', type: 'input', color: CONFIG.colors.keyboard, angle: Math.PI / 2 },
        { name: 'Network', type: 'network', color: CONFIG.colors.network, angle: Math.PI },
        { name: 'Display', type: 'output', color: CONFIG.colors.display, angle: 3 * Math.PI / 2 },
    ];
    
    const radius = 10;
    
    deviceConfigs.forEach(config => {
        const x = Math.cos(config.angle) * radius;
        const z = Math.sin(config.angle) * radius;
        
        // Device mesh
        const geometry = new THREE.BoxGeometry(2, 1.5, 2);
        const material = new THREE.MeshStandardMaterial({
            color: config.color,
            emissive: config.color,
            emissiveIntensity: 0.2,
            metalness: 0.5,
            roughness: 0.5,
        });
        
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.set(x, 0, z);
        mesh.userData = { type: 'device', draggable: true, name: config.name };
        scene.add(mesh);
        
        // Interrupt line
        const linePoints = [
            new THREE.Vector3(x, 0.5, z),
            new THREE.Vector3(0, 0.5, 0),
        ];
        const lineGeometry = new THREE.BufferGeometry().setFromPoints(linePoints);
        const lineMaterial = new THREE.LineBasicMaterial({
            color: 0x666688,
            transparent: true,
            opacity: 0.5,
        });
        const line = new THREE.Line(lineGeometry, lineMaterial);
        scene.add(line);
        
        devices.push({
            name: config.name,
            type: config.type,
            mesh,
            interruptLine: line,
            position: new THREE.Vector3(x, 0, z),
            color: config.color,
            active: false,
        });
    });
}

/**
 * Create data bus visualization
 */
function createDataBus() {
    // Bus from CPU to memory
    const busGeometry = new THREE.BoxGeometry(0.5, 0.1, 7);
    const busMaterial = new THREE.MeshStandardMaterial({
        color: 0x444466,
        emissive: 0x222244,
        emissiveIntensity: 0.3,
    });
    const bus = new THREE.Mesh(busGeometry, busMaterial);
    bus.position.set(0, 0.5, -4);
    scene.add(bus);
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
    
    // Colored accent lights
    const cpuLight = new THREE.PointLight(CONFIG.colors.cpu, 0.5, 15);
    cpuLight.position.set(0, 3, 0);
    scene.add(cpuLight);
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
 * Trigger an interrupt from a device
 */
function triggerInterrupt(deviceIndex) {
    if (deviceIndex < 0 || deviceIndex >= devices.length) return;
    
    const device = devices[deviceIndex];
    device.active = true;
    
    // Highlight interrupt line
    (device.interruptLine.material).color.setHex(CONFIG.colors.interrupt);
    (device.interruptLine.material).opacity = 1;
    
    // Create pulse
    const pulseGeometry = new THREE.SphereGeometry(0.3, 16, 16);
    const pulseMaterial = new THREE.MeshBasicMaterial({
        color: CONFIG.colors.interrupt,
        transparent: true,
        opacity: 0.8,
    });
    const pulse = new THREE.Mesh(pulseGeometry, pulseMaterial);
    pulse.position.copy(device.position);
    pulse.position.y = 0.5;
    pulse.userData = { target: new THREE.Vector3(0, 0.5, 0), speed: 0.1 };
    scene.add(pulse);
    interruptPulses.push(pulse);
    
    // Show info
    showDeviceInfo(device, 'INTERRUPT TRIGGERED');
    
    // Reset after delay
    setTimeout(() => {
        device.active = false;
        (device.interruptLine.material).color.setHex(0x666688);
        (device.interruptLine.material).opacity = 0.5;
    }, 2000);
}

/**
 * Demonstrate DMA transfer
 */
function demonstrateDMA() {
    // Create DMA path visualization
    const dmaGeometry = new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
            devices[0].position.clone().setY(1),
            new THREE.Vector3(5, 3, -4),
            memory.position.clone().setY(1),
        ]),
        20, 0.2, 8, false
    );
    
    const dmaMaterial = new THREE.MeshBasicMaterial({
        color: CONFIG.colors.dma,
        transparent: true,
        opacity: 0.6,
    });
    
    const dmaPath = new THREE.Mesh(dmaGeometry, dmaMaterial);
    scene.add(dmaPath);
    
    // Animate data packet
    const packetGeometry = new THREE.BoxGeometry(0.5, 0.5, 0.5);
    const packetMaterial = new THREE.MeshBasicMaterial({ color: CONFIG.colors.dma });
    const packet = new THREE.Mesh(packetGeometry, packetMaterial);
    packet.position.copy(devices[0].position);
    packet.position.y = 1;
    scene.add(packet);
    
    // Simple animation
    let progress = 0;
    const animateDMA = () => {
        progress += 0.02;
        if (progress <= 1) {
            const curve = new THREE.CatmullRomCurve3([
                devices[0].position.clone().setY(1),
                new THREE.Vector3(5, 3, -4),
                memory.position.clone().setY(1),
            ]);
            packet.position.copy(curve.getPoint(progress));
            requestAnimationFrame(animateDMA);
        } else {
            scene.remove(packet);
            scene.remove(dmaPath);
        }
    };
    animateDMA();
    
    showInfo('DMA Transfer', 'Data transfers directly from disk to memory, bypassing the CPU.');
}

/**
 * Show device info
 */
function showDeviceInfo(device, status) {
    infoPanel.innerHTML = `
        <h3 style="color: #${device.color.toString(16)}; margin: 0 0 15px 0;">${device.name}</h3>
        <div style="line-height: 1.8;">
            <div><strong>Type:</strong> ${device.type}</div>
            <div><strong>Status:</strong> <span style="color: #ff4444;">${status}</span></div>
        </div>
        <p style="margin-top: 15px; font-size: 0.85rem; color: #aaa;">
            The device sends an interrupt signal to the CPU to request attention.
        </p>
    `;
    infoPanel.style.display = 'block';
}

/**
 * Show general info
 */
function showInfo(title, message) {
    infoPanel.innerHTML = `
        <h3 style="color: #ffaa00; margin: 0 0 15px 0;">${title}</h3>
        <p style="line-height: 1.6;">${message}</p>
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
    
    const meshes = [cpu, memory, ...devices.map(d => d.mesh)];
    const intersects = raycaster.intersectObjects(meshes);
    
    if (intersects.length > 0) {
        const userData = intersects[0].object.userData;
        if (userData.type === 'device') {
            const deviceIndex = devices.findIndex(d => d.name === userData.name);
            if (deviceIndex !== -1) {
                triggerInterrupt(deviceIndex);
            }
        } else if (userData.type === 'cpu') {
            showInfo('CPU', 'The CPU processes all I/O requests and handles interrupts from devices.');
        } else if (userData.type === 'memory') {
            showInfo('RAM', 'Main memory stores data being transferred to/from devices.');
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
    
    // Animate CPU
    cpu.rotation.y = time * 0.2;
    
    // Animate interrupt pulses
    interruptPulses.forEach((pulse, index) => {
        const target = pulse.userData.target;
        pulse.position.lerp(target, pulse.userData.speed);
        
        if (pulse.position.distanceTo(target) < 0.5) {
            scene.remove(pulse);
            interruptPulses.splice(index, 1);
            
            // Flash CPU
            (cpu.material).emissiveIntensity = 0.8;
            setTimeout(() => {
                (cpu.material).emissiveIntensity = 0.3;
            }, 200);
        }
    });
    
    controls.update();
    renderer.render(scene, camera);
}

function resetCamera() {
    camera.position.set(0, 15, 20);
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
        title: 'Welcome to I/O and Device Management!',
        description: 'Your computer talks to many devices - keyboard, mouse, disk, network. This visualization shows how the CPU communicates with all these devices!',
        status: 'I/O management handles communication between CPU and devices.',
        cameraPosition: { x: 0, y: 15, z: 20 },
        action: function() {
            createFloatingLabel('Welcome to I/O Management!', new THREE.Vector3(0, 8, 0), '#00ffff');
        }
    },
    {
        id: 'cpu',
        title: 'CPU - The Brain',
        description: 'The central tower is the CPU - the brain of your computer. It processes data and coordinates with all devices. But it can\'t do everything at once!',
        status: 'The CPU is the central processor that runs your programs.',
        cameraPosition: { x: 0, y: 10, z: 15 },
        action: function() {
            dimOtherObjects('cpu');
            createFloatingLabel('CPU: The computer\'s brain', new THREE.Vector3(0, 6, 0), '#ff8844');
        }
    },
    {
        id: 'devices',
        title: 'Devices - The Peripherals',
        description: 'The colored boxes around the CPU are DEVICES - disk drives, keyboards, network cards. Each device needs to communicate with the CPU to work.',
        status: 'Devices are peripherals that connect to your computer.',
        cameraPosition: { x: 10, y: 12, z: 15 },
        action: function() {
            dimOtherObjects('device');
            createFloatingLabel('DEVICES: Disk, keyboard, network...', new THREE.Vector3(5, 4, 0), '#00ff88');
        }
    },
    {
        id: 'interrupts',
        title: 'Interrupts - "Hey CPU, I Need You!"',
        description: 'When a device needs attention, it sends an INTERRUPT - like tapping someone on the shoulder. The CPU stops what it\'s doing and handles the request.',
        status: 'Interrupts let devices get the CPU\'s attention immediately.',
        cameraPosition: { x: 0, y: 15, z: 20 },
        action: function() {
            restoreAllObjects();
            createFloatingLabel('INTERRUPT: Device taps CPU\'s shoulder', new THREE.Vector3(0, 8, 0), '#ffdd00');
        }
    },
    {
        id: 'polling',
        title: 'Polling vs Interrupts',
        description: 'POLLING is when the CPU keeps asking "Are you ready yet?" - wasteful! INTERRUPTS are better - the device says "I\'m ready!" when it\'s done.',
        status: 'Interrupts are more efficient than polling for most devices.',
        cameraPosition: { x: 0, y: 15, z: 20 },
        action: function() {
            restoreAllObjects();
            createFloatingLabel('Polling = wasteful, Interrupts = smart', new THREE.Vector3(0, 8, 0), '#ff4444');
        }
    },
    {
        id: 'complete',
        title: 'You Understand I/O Management!',
        description: 'Now you know! DEVICES connect to the CPU, INTERRUPTS let them get attention, and the CPU coordinates everything. Click "Trigger Interrupt" to see it in action!',
        status: 'Congratulations! Try triggering an interrupt to see how it works.',
        cameraPosition: { x: 0, y: 15, z: 20 },
        action: function() {
            restoreAllObjects();
            createFloatingLabel('Great job! Try the demo!', new THREE.Vector3(0, 8, 0), '#00ff88');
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
window.triggerInterrupt = triggerInterrupt;
window.resetCamera = resetCamera;
window.nextStep = nextStep;
window.previousStep = previousStep;
window.toggleAutoPlay = toggleAutoPlay;
