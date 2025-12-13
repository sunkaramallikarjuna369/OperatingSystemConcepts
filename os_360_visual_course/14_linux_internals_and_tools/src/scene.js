/**
 * 14_linux_internals_and_tools - 360° Interactive Visualization
 * 
 * This scene visualizes Linux tools orbiting around the kernel core.
 */


// Type definitions
// Configuration
const CONFIG = {
    colors: {
        kernel: 0xff8844,
        process: 0x00ff88,
        memory: 0x00ffff,
        io: 0xffdd00,
        network: 0xaa44ff,
        debug: 0xff4444,
        terminal: 0x1a1a2e,
        text: 0x00ff00,
        background: 0x050508,
    },
};

// Global state
let scene;
let camera;
let renderer;
let controls;
let clock;
let kernel;
let tools = [];
let selectedTool = null;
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
    camera.position.set(0, 10, 20);
    
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    container.appendChild(renderer.domElement);
    
    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    
    clock = new THREE.Clock();
    
    createKernel();
    createTools();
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
 * Create the kernel core
 */
function createKernel() {
    const geometry = new THREE.SphereGeometry(3, 32, 32);
    const material = new THREE.MeshStandardMaterial({
        color: CONFIG.colors.kernel,
        emissive: CONFIG.colors.kernel,
        emissiveIntensity: 0.4,
        metalness: 0.3,
        roughness: 0.7,
    });
    
    kernel = new THREE.Mesh(geometry, material);
    scene.add(kernel);
    
    // Kernel glow
    const glowGeometry = new THREE.SphereGeometry(3.5, 32, 32);
    const glowMaterial = new THREE.MeshBasicMaterial({
        color: CONFIG.colors.kernel,
        transparent: true,
        opacity: 0.2,
    });
    const glow = new THREE.Mesh(glowGeometry, glowMaterial);
    scene.add(glow);
    
    // Orbital rings
    const ringColors = [CONFIG.colors.process, CONFIG.colors.memory, CONFIG.colors.io];
    [8, 11, 14].forEach((radius, i) => {
        const ringGeometry = new THREE.TorusGeometry(radius, 0.05, 8, 64);
        const ringMaterial = new THREE.MeshBasicMaterial({
            color: ringColors[i],
            transparent: true,
            opacity: 0.3,
        });
        const ring = new THREE.Mesh(ringGeometry, ringMaterial);
        ring.rotation.x = Math.PI / 2;
        scene.add(ring);
    });
}

/**
 * Create Linux tools
 */
function createTools() {
    const toolConfigs = [
        // Process tools (inner ring)
        { name: 'ps', category: 'process', radius: 8, angle: 0,
          description: 'Report process status',
          command: 'ps aux',
          output: ['USER PID %CPU %MEM COMMAND', 'root 1 0.0 0.1 /sbin/init', 'user 1234 2.5 1.2 /usr/bin/python'] },
        { name: 'top', category: 'process', radius: 8, angle: Math.PI / 2,
          description: 'Display Linux processes',
          command: 'top',
          output: ['Tasks: 245 total, 1 running', '%Cpu(s): 5.2 us, 2.1 sy', 'MiB Mem: 16384 total, 8192 free'] },
        { name: 'htop', category: 'process', radius: 8, angle: Math.PI,
          description: 'Interactive process viewer',
          command: 'htop',
          output: ['CPU[||||      25%]', 'Mem[||||||    60%]', 'PID USER PRI NI VIRT RES'] },
        { name: 'pgrep', category: 'process', radius: 8, angle: 3 * Math.PI / 2,
          description: 'Find processes by name',
          command: 'pgrep -l python',
          output: ['1234 python', '5678 python3'] },
        
        // Memory tools (middle ring)
        { name: 'free', category: 'memory', radius: 11, angle: Math.PI / 4,
          description: 'Display memory usage',
          command: 'free -h',
          output: ['       total  used  free', 'Mem:   16Gi  8.0Gi 8.0Gi', 'Swap:  4.0Gi 0.0Gi 4.0Gi'] },
        { name: 'vmstat', category: 'memory', radius: 11, angle: 3 * Math.PI / 4,
          description: 'Virtual memory statistics',
          command: 'vmstat 1',
          output: ['procs memory swap io system cpu', 'r b swpd free si so bi bo in cs us sy'] },
        { name: 'strace', category: 'debug', radius: 11, angle: 5 * Math.PI / 4,
          description: 'Trace system calls',
          command: 'strace -p 1234',
          output: ['read(3, "data", 1024) = 5', 'write(1, "output", 6) = 6', 'close(3) = 0'] },
        
        // I/O tools (outer ring)
        { name: 'iostat', category: 'io', radius: 14, angle: 0,
          description: 'I/O statistics',
          command: 'iostat -x 1',
          output: ['Device r/s w/s rkB/s wkB/s', 'sda   10.5 25.3 420.0 1012.0'] },
        { name: 'netstat', category: 'network', radius: 14, angle: 2 * Math.PI / 3,
          description: 'Network statistics',
          command: 'netstat -tuln',
          output: ['Proto Local Address State', 'tcp   0.0.0.0:22   LISTEN', 'tcp   0.0.0.0:80   LISTEN'] },
        { name: 'lsof', category: 'io', radius: 14, angle: 4 * Math.PI / 3,
          description: 'List open files',
          command: 'lsof -i :80',
          output: ['COMMAND PID USER FD TYPE NODE NAME', 'nginx   123 root 6u IPv4 TCP *:80'] },
    ];
    
    toolConfigs.forEach(config => {
        createTool(config);
    });
}

/**
 * Create a single tool visualization
 */
function createTool(config) {
    const group = new THREE.Group();
    
    // Terminal window
    const terminalGeometry = new THREE.BoxGeometry(2.5, 1.8, 0.1);
    const terminalMaterial = new THREE.MeshStandardMaterial({
        color: CONFIG.colors.terminal,
        emissive: CONFIG.colors.terminal,
        emissiveIntensity: 0.1,
    });
    const terminal = new THREE.Mesh(terminalGeometry, terminalMaterial);
    group.add(terminal);
    
    // Screen glow
    const screenGeometry = new THREE.PlaneGeometry(2.3, 1.6);
    const categoryColor = CONFIG.colors[config.category || CONFIG.colors.process;
    const screenMaterial = new THREE.MeshBasicMaterial({
        color: categoryColor,
        transparent: true,
        opacity: 0.2,
    });
    const screen = new THREE.Mesh(screenGeometry, screenMaterial);
    screen.position.z = 0.06;
    group.add(screen);
    
    // Position on orbit
    const x = Math.cos(config.angle) * config.radius;
    const z = Math.sin(config.angle) * config.radius;
    group.position.set(x, 0, z);
    group.lookAt(0, 0, 0);
    group.rotateY(Math.PI);
    
    scene.add(group);
    
    const tool = {
        name: config.name,
        category: config.category,
        description: config.description,
        command: config.command,
        output: config.output,
        mesh: group,
        angle: config.angle,
        radius: config.radius,
    };
    
    group.userData = { tool };
    tools.push(tool);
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
    
    const pointLight = new THREE.PointLight(CONFIG.colors.kernel, 1, 50);
    pointLight.position.set(0, 0, 0);
    scene.add(pointLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.5);
    directionalLight.position.set(10, 10, 10);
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
 * Show tool info
 */
function showToolInfo(tool) {
    const categoryColor = CONFIG.colors[tool.category || CONFIG.colors.process;
    const colorHex = '#' + categoryColor.toString(16).padStart(6, '0');
    
    infoPanel.innerHTML = `
        <h4 style="color: ${colorHex}; margin: 0 0 10px 0; font-size: 1.2rem;">${tool.name}</h4>
        <p style="color: #aaa; margin-bottom: 15px;">${tool.description}</p>
        <div style="background: #0a0a15; padding: 10px; border-radius: 5px; margin-bottom: 15px;">
            <div style="color: #00ff00; margin-bottom: 5px;">$ ${tool.command}</div>
            ${tool.output.map(line => `<div style="color: #888; font-size: 0.85rem;">${line}</div>`).join('')}
        </div>
        <div style="font-size: 0.85rem; color: #666;">
            Category: <span style="color: ${colorHex};">${tool.category}</span>
        </div>
    `;
    infoPanel.style.display = 'block';
    selectedTool = tool;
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
    
    const meshes = tools.map(t => t.mesh);
    const intersects = raycaster.intersectObjects(meshes, true);
    
    if (intersects.length > 0) {
        let obj = intersects[0].object;
        while (obj && !obj.userData.tool && obj.parent) {
            obj = obj.parent;
        }
        if (obj.userData.tool) {
            showToolInfo(obj.userData.tool);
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
    
    // Rotate kernel
    kernel.rotation.y = time * 0.2;
    
    // Orbit tools slowly
    tools.forEach(tool => {
        const speed = 0.1 / tool.radius;
        const newAngle = tool.angle + time * speed;
        const x = Math.cos(newAngle) * tool.radius;
        const z = Math.sin(newAngle) * tool.radius;
        tool.mesh.position.set(x, 0, z);
        tool.mesh.lookAt(0, 0, 0);
        tool.mesh.rotateY(Math.PI);
    });
    
    controls.update();
    renderer.render(scene, camera);
}

function resetCamera() {
    camera.position.set(0, 10, 20);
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
        title: 'Welcome to Linux Internals!',
        description: 'Linux is the most popular operating system for servers. This visualization shows the Linux kernel at the center, with tools orbiting around it like planets around the sun!',
        status: 'Linux tools help you see what the kernel is doing.',
        cameraPosition: { x: 0, y: 10, z: 20 },
        action: function() {
            createFloatingLabel('Welcome to Linux Internals!', new THREE.Vector3(0, 8, 0), '#00ffff');
        }
    },
    {
        id: 'kernel',
        title: 'Linux Kernel - The Heart',
        description: 'The glowing sphere at the center is the LINUX KERNEL. It manages everything: processes, memory, files, devices. All the tools orbit around it because they all talk to the kernel!',
        status: 'The Linux kernel is the core of the operating system.',
        cameraPosition: { x: 0, y: 8, z: 15 },
        action: function() {
            createFloatingLabel('KERNEL: The heart of Linux', new THREE.Vector3(0, 5, 0), '#ff8844');
        }
    },
    {
        id: 'ps',
        title: 'ps - Process Snapshot',
        description: 'The "ps" command shows running processes. It\'s like taking a photo of all the programs currently running. Try "ps aux" to see everything!',
        status: 'ps shows a snapshot of running processes.',
        cameraPosition: { x: 10, y: 8, z: 15 },
        action: function() {
            createFloatingLabel('ps: See running processes', new THREE.Vector3(6, 4, 0), '#00ff88');
        }
    },
    {
        id: 'top',
        title: 'top/htop - Live Monitor',
        description: '"top" and "htop" show live system activity - CPU usage, memory, and processes updating in real-time. Like a heart monitor for your computer!',
        status: 'top/htop show live system activity.',
        cameraPosition: { x: -10, y: 8, z: 15 },
        action: function() {
            createFloatingLabel('top: Live system monitor', new THREE.Vector3(-6, 4, 0), '#4488ff');
        }
    },
    {
        id: 'strace',
        title: 'strace - System Call Tracer',
        description: '"strace" shows every system call a program makes. It\'s like listening to a program\'s conversation with the kernel. Great for debugging!',
        status: 'strace traces system calls made by programs.',
        cameraPosition: { x: 0, y: 10, z: 20 },
        action: function() {
            createFloatingLabel('strace: Trace system calls', new THREE.Vector3(0, 8, 0), '#ffdd00');
        }
    },
    {
        id: 'complete',
        title: 'You Understand Linux Tools!',
        description: 'Now you know! The KERNEL is the heart, "ps" shows processes, "top" monitors live activity, and "strace" traces system calls. Click on tools to learn more!',
        status: 'Congratulations! Click on tools to see their details.',
        cameraPosition: { x: 0, y: 10, z: 20 },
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
