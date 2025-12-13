/**
 * 13_virtualization_and_containers - 360° Interactive Visualization
 * 
 * This scene visualizes virtualization with VMs and containers.
 */


// Type definitions
;
}

// Configuration
const CONFIG = {
    colors: {
        host: 0x888899,
        hypervisor: 0xaa44ff,
        vm: 0x4488ff,
        guestOS: 0x00ffff,
        container: 0x00ff88,
        runtime: 0xff8844,
        kernel: 0xffdd00,
        background: 0x080812,
    },
};

// Global state
let scene;
let camera;
let renderer;
let controls;
let clock;
let hosts = [];
let viewMode: 'compact' | 'exploded' = 'compact';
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
    
    createDataCenter();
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
 * Create the data center with hosts
 */
function createDataCenter() {
    // Create two physical hosts
    createHost('host-1', 'Physical Host 1', -8, 0);
    createHost('host-2', 'Physical Host 2', 8, 0);
}

/**
 * Create a physical host
 */
function createHost(id, name, x, z) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    
    // Host tower
    const hostGeometry = new THREE.BoxGeometry(6, 8, 4);
    const hostMaterial = new THREE.MeshStandardMaterial({
        color: CONFIG.colors.host,
        metalness: 0.6,
        roughness: 0.4,
    });
    const hostMesh = new THREE.Mesh(hostGeometry, hostMaterial);
    hostMesh.position.y = 4;
    group.add(hostMesh);
    
    // Hypervisor layer
    const hypervisorGeometry = new THREE.BoxGeometry(5.5, 0.3, 3.5);
    const hypervisorMaterial = new THREE.MeshStandardMaterial({
        color: CONFIG.colors.hypervisor,
        emissive: CONFIG.colors.hypervisor,
        emissiveIntensity: 0.2,
    });
    const hypervisor = new THREE.Mesh(hypervisorGeometry, hypervisorMaterial);
    hypervisor.position.y = 1;
    group.add(hypervisor);
    
    // Shared kernel (for containers)
    const kernelGeometry = new THREE.BoxGeometry(5.5, 0.2, 3.5);
    const kernelMaterial = new THREE.MeshStandardMaterial({
        color: CONFIG.colors.kernel,
        emissive: CONFIG.colors.kernel,
        emissiveIntensity: 0.3,
    });
    const kernel = new THREE.Mesh(kernelGeometry, kernelMaterial);
    kernel.position.y = 0.5;
    group.add(kernel);
    
    scene.add(group);
    
    const host = {
        id,
        name,
        mesh: group,
        vms: [],
        containers: [],
        resources: { cpu: 100, ram: 100 },
    };
    
    group.userData = { host };
    hosts.push(host);
    
    // Add initial VMs and containers
    if (id === 'host-1') {
        createVM(host, 'vm-1', 'VM-1', -1.5, 3);
        createVM(host, 'vm-2', 'VM-2', 1.5, 3);
        createContainer(host, 'container-1', 'nginx', -1.5, 6);
        createContainer(host, 'container-2', 'redis', 0, 6);
        createContainer(host, 'container-3', 'app', 1.5, 6);
    } else {
        createVM(host, 'vm-3', 'VM-3', 0, 3);
        createContainer(host, 'container-4', 'postgres', -1, 6);
        createContainer(host, 'container-5', 'api', 1, 6);
    }
}

/**
 * Create a virtual machine
 */
function createVM(host, id, name, localX, localY) {
    const vmGeometry = new THREE.BoxGeometry(2, 1.5, 2);
    const vmMaterial = new THREE.MeshStandardMaterial({
        color: CONFIG.colors.vm,
        emissive: CONFIG.colors.vm,
        emissiveIntensity: 0.2,
        transparent: true,
        opacity: 0.9,
    });
    
    const vmMesh = new THREE.Mesh(vmGeometry, vmMaterial);
    vmMesh.position.set(localX, localY, 0);
    host.mesh.add(vmMesh);
    
    // Guest OS layer inside VM
    const osGeometry = new THREE.BoxGeometry(1.8, 0.2, 1.8);
    const osMaterial = new THREE.MeshBasicMaterial({
        color: CONFIG.colors.guestOS,
        transparent: true,
        opacity: 0.7,
    });
    const os = new THREE.Mesh(osGeometry, osMaterial);
    os.position.y = -0.5;
    vmMesh.add(os);
    
    const vm = {
        id,
        name,
        mesh: vmMesh,
        cpuAlloc: 25,
        ramAlloc: 25,
    };
    
    vmMesh.userData = { vm, type: 'vm' };
    host.vms.push(vm);
}

/**
 * Create a container
 */
function createContainer(host, id, image, localX, localY) {
    const containerGeometry = new THREE.BoxGeometry(1, 0.8, 1);
    const containerMaterial = new THREE.MeshStandardMaterial({
        color: CONFIG.colors.container,
        emissive: CONFIG.colors.container,
        emissiveIntensity: 0.3,
    });
    
    const containerMesh = new THREE.Mesh(containerGeometry, containerMaterial);
    containerMesh.position.set(localX, localY, 0);
    host.mesh.add(containerMesh);
    
    const container = {
        id,
        name: image,
        mesh: containerMesh,
        image,
    };
    
    containerMesh.userData = { container, type: 'container' };
    host.containers.push(container);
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
    
    // Accent lights
    const purpleLight = new THREE.PointLight(CONFIG.colors.hypervisor, 0.5, 30);
    purpleLight.position.set(0, 10, 0);
    scene.add(purpleLight);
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
 * Toggle view mode
 */
function toggleViewMode() {
    viewMode = viewMode === 'compact' ? 'exploded' : 'compact';
    
    hosts.forEach(host => {
        const offset = viewMode === 'exploded' ? 2 : 0;
        
        host.vms.forEach(vm => {
            vm.mesh.position.y += (viewMode === 'exploded' ? -1 : 1);
        });
        
        host.containers.forEach(container => {
            container.mesh.position.y += (viewMode === 'exploded' ? 1 : -1);
        });
    });
}

/**
 * Show host info
 */
function showHostInfo(host) {
    infoPanel.innerHTML = `
        <h4 style="color: #aa44ff; margin: 0 0 15px 0;">${host.name}</h4>
        <div style="line-height: 1.8;">
            <div><strong>VMs:</strong> ${host.vms.length}</div>
            <div><strong>Containers:</strong> ${host.containers.length}</div>
            <div><strong>CPU Available:</strong> ${host.resources.cpu}%</div>
            <div><strong>RAM Available:</strong> ${host.resources.ram}%</div>
        </div>
        <p style="margin-top: 15px; font-size: 0.85rem; color: #aaa;">
            Physical host running hypervisor and container runtime.
        </p>
    `;
    infoPanel.style.display = 'block';
}

/**
 * Show VM info
 */
function showVMInfo(vm) {
    infoPanel.innerHTML = `
        <h4 style="color: #4488ff; margin: 0 0 15px 0;">${vm.name}</h4>
        <div style="line-height: 1.8;">
            <div><strong>Type:</strong> Virtual Machine</div>
            <div><strong>CPU Allocated:</strong> ${vm.cpuAlloc}%</div>
            <div><strong>RAM Allocated:</strong> ${vm.ramAlloc}%</div>
            <div><strong>Has Own Kernel:</strong> Yes</div>
        </div>
        <p style="margin-top: 15px; font-size: 0.85rem; color: #aaa;">
            Full isolation with dedicated guest OS and kernel.
        </p>
    `;
    infoPanel.style.display = 'block';
}

/**
 * Show container info
 */
function showContainerInfo(container) {
    infoPanel.innerHTML = `
        <h4 style="color: #00ff88; margin: 0 0 15px 0;">${container.name}</h4>
        <div style="line-height: 1.8;">
            <div><strong>Type:</strong> Container</div>
            <div><strong>Image:</strong> ${container.image}</div>
            <div><strong>Shares Kernel:</strong> Yes</div>
            <div><strong>Isolation:</strong> Namespaces + Cgroups</div>
        </div>
        <p style="margin-top: 15px; font-size: 0.85rem; color: #aaa;">
            Lightweight isolation sharing host kernel.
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
    
    // Collect all clickable objects
    const clickables = [];
    hosts.forEach(host => {
        clickables.push(host.mesh);
        host.vms.forEach(vm => clickables.push(vm.mesh));
        host.containers.forEach(c => clickables.push(c.mesh));
    });
    
    const intersects = raycaster.intersectObjects(clickables, true);
    
    if (intersects.length > 0) {
        let obj = intersects[0].object;
        
        // Walk up to find userData
        while (obj && !obj.userData.type && obj.parent) {
            obj = obj.parent;
        }
        
        if (obj.userData.type === 'vm') {
            showVMInfo(obj.userData.vm);
        } else if (obj.userData.type === 'container') {
            showContainerInfo(obj.userData.container);
        } else if (obj.userData.host) {
            showHostInfo(obj.userData.host);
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
    
    // Gentle floating animation for containers
    hosts.forEach(host => {
        host.containers.forEach((container, i) => {
            container.mesh.position.y += Math.sin(time * 2 + i) * 0.001;
        });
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
        title: 'Welcome to Virtualization!',
        description: 'Imagine one powerful computer pretending to be many smaller computers. That\'s virtualization! It lets you run multiple operating systems on a single machine.',
        status: 'Virtualization lets one computer act like many.',
        cameraPosition: { x: 0, y: 15, z: 20 },
        action: function() {
            createFloatingLabel('Welcome to Virtualization!', new THREE.Vector3(0, 10, 0), '#00ffff');
        }
    },
    {
        id: 'host',
        title: 'Host Machine - The Real Computer',
        description: 'The large platform is the HOST - the actual physical computer. It has real hardware: CPU, memory, disk. Everything else runs on top of this host.',
        status: 'The host is the physical computer that runs everything.',
        cameraPosition: { x: 10, y: 12, z: 15 },
        action: function() {
            createFloatingLabel('HOST: The real physical computer', new THREE.Vector3(5, 5, 0), '#ff8844');
        }
    },
    {
        id: 'hypervisor',
        title: 'Hypervisor - The Traffic Controller',
        description: 'The glowing layer is the HYPERVISOR - software that manages virtual machines. It divides the host\'s resources and gives each VM its share. Like a traffic controller!',
        status: 'The hypervisor manages and isolates virtual machines.',
        cameraPosition: { x: 0, y: 12, z: 18 },
        action: function() {
            createFloatingLabel('HYPERVISOR: Manages VMs', new THREE.Vector3(0, 6, 0), '#00ff88');
        }
    },
    {
        id: 'vm',
        title: 'Virtual Machines - Fake Computers',
        description: 'The boxes on top are VIRTUAL MACHINES (VMs). Each VM thinks it\'s a real computer with its own OS. But they\'re all sharing the same physical host!',
        status: 'VMs are isolated environments that act like separate computers.',
        cameraPosition: { x: 0, y: 15, z: 20 },
        action: function() {
            createFloatingLabel('VMs: Each thinks it\'s a real computer', new THREE.Vector3(0, 10, 0), '#4488ff');
        }
    },
    {
        id: 'containers',
        title: 'Containers - Lightweight Packages',
        description: 'CONTAINERS are lighter than VMs. They share the host\'s OS kernel but have isolated apps. Like apartments in a building - shared walls but separate living spaces!',
        status: 'Containers are lightweight, sharing the OS kernel.',
        cameraPosition: { x: 0, y: 15, z: 20 },
        action: function() {
            createFloatingLabel('CONTAINERS: Lightweight, shared kernel', new THREE.Vector3(0, 10, 0), '#ffdd00');
        }
    },
    {
        id: 'complete',
        title: 'You Understand Virtualization!',
        description: 'Now you know! The HOST is the real computer, the HYPERVISOR manages resources, VMs are full fake computers, and CONTAINERS are lightweight packages. Try the demos!',
        status: 'Congratulations! Try creating VMs and containers to see how they work.',
        cameraPosition: { x: 0, y: 15, z: 20 },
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
window.createVM = createVM;
window.createContainer = createContainer;
window.toggleViewMode = toggleViewMode;
window.resetCamera = resetCamera;
window.nextStep = nextStep;
window.previousStep = previousStep;
window.toggleAutoPlay = toggleAutoPlay;
