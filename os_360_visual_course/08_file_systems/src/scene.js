/**
 * 08_file_systems - 360° Interactive Visualization
 * 
 * This scene visualizes file system concepts using a 3D directory tree.
 */


// Type definitions
// Configuration
const CONFIG = {
    colors: {
        root: 0xffdd00,
        directory: 0x4488ff,
        file: 0x00ff88,
        executable: 0xff8844,
        symlink: 0xaa44ff,
        allocatedBlock: 0x00ff88,
        freeBlock: 0x333344,
        background: 0x0a0a20,
    },
};

// Global state
let scene;
let camera;
let renderer;
let controls;
let clock;
let rootNode;
let selectedNode = null;
let infoPanel;
// Drag controls state
var draggableObjects = [];
var dragControls = null;
var isDragging = false;

let diskBlocks = [];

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
    camera.position.set(15, 10, 15);
    
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    container.appendChild(renderer.domElement);
    
    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    
    clock = new THREE.Clock();
    
    createFileSystemTree();
    createDiskVisualization();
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
 * Create the file system tree
 */
function createFileSystemTree() {
    // Create root directory
    rootNode = createNode('/', 'directory', 0, 0, 0);
    rootNode.expanded = true;
    
    // Create subdirectories and files
    const home = createNode('home', 'directory', -4, -3, 0, rootNode);
    const etc = createNode('etc', 'directory', 0, -3, 0, rootNode);
    const var_ = createNode('var', 'directory', 4, -3, 0, rootNode);
    
    // Home contents
    createNode('user', 'directory', -6, -6, -2, home);
    createNode('.bashrc', 'file', -4, -6, 2, home);
    
    // Etc contents
    createNode('passwd', 'file', -1, -6, -1, etc);
    createNode('hosts', 'file', 1, -6, 1, etc);
    
    // Var contents
    createNode('log', 'directory', 3, -6, -1, var_);
    createNode('tmp', 'symlink', 5, -6, 1, var_);
    
    // Draw connections
    drawConnections(rootNode);
}

/**
 * Create a file system node
 */
function createNode(name, type, x, y, z, parent?) {
    let geometry;
    let color;
    
    if (type === 'directory') {
        geometry = new THREE.BoxGeometry(1, 0.8, 0.6);
        color = parent ? CONFIG.colors.directory : CONFIG.colors.root;
    } else if (type === 'symlink') {
        geometry = new THREE.OctahedronGeometry(0.4);
        color = CONFIG.colors.symlink;
    } else {
        geometry = new THREE.CylinderGeometry(0.3, 0.3, 0.6, 8);
        color = CONFIG.colors.file;
    }
    
    const material = new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: 0.2,
        metalness: 0.5,
        roughness: 0.5,
    });
    
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    scene.add(mesh);
    
    const node = {
        name,
        type,
        size: type === 'file' ? Math.floor(Math.random() * 10000) + 100 : 4096,
        permissions: type === 'directory' ? 'drwxr-xr-x' : '-rw-r--r--',
        inode: Math.floor(Math.random() * 100000),
        blocks: type === 'file' ? [Math.floor(Math.random() * 64), Math.floor(Math.random() * 64)] : [],
        children: type === 'directory' ? [] : undefined,
        mesh,
        parent,
        expanded: false,
    };
    
    mesh.userData = { node };
    
    if (parent && parent.children) {
        parent.children.push(node);
    }
    
    return node;
}

/**
 * Draw connection lines between nodes
 */
function drawConnections(node) {
    if (!node.children) return;
    
    node.children.forEach(child => {
        const points = [
            node.mesh.position.clone(),
            child.mesh.position.clone(),
        ];
        
        const geometry = new THREE.BufferGeometry().setFromPoints(points);
        const material = new THREE.LineBasicMaterial({
            color: child.type === 'symlink' ? CONFIG.colors.symlink : 0x666688,
            transparent: true,
            opacity: 0.6,
        });
        
        if (child.type === 'symlink') {
            material.opacity = 0.4;
        }
        
        const line = new THREE.Line(geometry, material);
        scene.add(line);
        
        drawConnections(child);
    });
}

/**
 * Create disk block visualization
 */
function createDiskVisualization() {
    const diskGroup = new THREE.Group();
    diskGroup.position.set(0, -12, 0);
    
    // Create disk surface
    const diskGeometry = new THREE.CylinderGeometry(8, 8, 0.3, 32);
    const diskMaterial = new THREE.MeshStandardMaterial({
        color: 0x222233,
        metalness: 0.8,
        roughness: 0.3,
    });
    const disk = new THREE.Mesh(diskGeometry, diskMaterial);
    diskGroup.add(disk);
    
    // Create blocks on disk
    for (let i = 0; i < 64; i++) {
        const angle = (i / 64) * Math.PI * 2;
        const ring = Math.floor(i / 16);
        const radius = 2 + ring * 1.5;
        
        const blockGeometry = new THREE.BoxGeometry(0.8, 0.3, 0.8);
        const blockMaterial = new THREE.MeshStandardMaterial({
            color: Math.random() > 0.7 ? CONFIG.colors.allocatedBlock : CONFIG.colors.freeBlock,
            emissive: 0x000000,
            metalness: 0.5,
            roughness: 0.5,
        });
        
        const block = new THREE.Mesh(blockGeometry, blockMaterial);
        block.position.set(
            Math.cos(angle) * radius,
            0.3,
            Math.sin(angle) * radius
        );
        block.userData = { blockNumber: i };
        diskGroup.add(block);
        diskBlocks.push(block);
    }
    
    scene.add(diskGroup);
}

/**
 * Add lighting
 */
function addLighting() {
    const ambientLight = new THREE.AmbientLight(0x404060, 0.5);
    scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.6);
    directionalLight.position.set(10, 20, 10);
    scene.add(directionalLight);
    
    const pointLight = new THREE.PointLight(0xffdd00, 0.5, 30);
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
    
    const objects = scene.children.filter(obj => obj instanceof THREE.Mesh && obj.userData.node);
    const intersects = raycaster.intersectObjects(objects);
    
    if (intersects.length > 0) {
        const node = intersects[0].object.userData.node;
        selectNode(node);
    }
}

/**
 * Select a node and show its info
 */
function selectNode(node) {
    // Reset previous selection
    if (selectedNode) {
        (selectedNode.mesh.material).emissiveIntensity = 0.2;
    }
    
    selectedNode = node;
    (node.mesh.material).emissiveIntensity = 0.6;
    
    // Build path
    let path = node.name;
    let current = node.parent;
    while (current) {
        path = current.name + (current.name === '/' ? '' : '/') + path;
        current = current.parent;
    }
    
    // Show info panel
    infoPanel.innerHTML = `
        <h3 style="color: #4488ff; margin: 0 0 15px 0;">${node.name}</h3>
        <div style="line-height: 1.8; font-size: 0.9rem;">
            <div><strong>Path:</strong> ${path}</div>
            <div><strong>Type:</strong> ${node.type}</div>
            <div><strong>Size:</strong> ${node.size} bytes</div>
            <div><strong>Permissions:</strong> <code>${node.permissions}</code></div>
            <div><strong>Inode:</strong> ${node.inode}</div>
            ${node.blocks.length > 0 ? `<div><strong>Blocks:</strong> ${node.blocks.join(', ')}</div>` : ''}
        </div>
    `;
    infoPanel.style.display = 'block';
    
    // Highlight disk blocks
    highlightBlocks(node.blocks);
}

/**
 * Highlight disk blocks for a file
 */
function highlightBlocks(blocks) {
    diskBlocks.forEach((block, i) => {
        const material = block.material;
        if (blocks.includes(i)) {
            material.emissive.setHex(CONFIG.colors.file);
            material.emissiveIntensity = 0.5;
        } else {
            material.emissive.setHex(0x000000);
            material.emissiveIntensity = 0;
        }
    });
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
    
    // Gentle rotation for root node
    if (rootNode) {
        rootNode.mesh.rotation.y = Math.sin(time * 0.5) * 0.1;
    }
    
    controls.update();
    renderer.render(scene, camera);
}

function resetCamera() {
    camera.position.set(15, 10, 15);
    controls.target.set(0, -3, 0);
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
        title: 'Welcome to File Systems!',
        description: 'Imagine your hard drive as a giant library. The file system is the librarian who knows where every book (file) is stored and how to find it quickly!',
        status: 'File systems organize data on disk so you can find your files.',
        cameraPosition: { x: 15, y: 10, z: 15 },
        action: function() {
            createFloatingLabel('Welcome to File Systems!', new THREE.Vector3(0, 5, 0), '#00ffff');
        }
    },
    {
        id: 'tree',
        title: 'Directory Tree - The Organization',
        description: 'The floating tree structure shows DIRECTORIES (folders) and FILES. The root "/" is at the top, and branches lead to subdirectories like /home, /usr, /etc.',
        status: 'Directories organize files into a tree structure, like folders in a filing cabinet.',
        cameraPosition: { x: 10, y: 8, z: 10 },
        action: function() {
            dimOtherObjects('directory');
            createFloatingLabel('DIRECTORIES: Folders that organize files', new THREE.Vector3(0, 3, 0), '#00ff88');
        }
    },
    {
        id: 'files',
        title: 'Files - Your Data',
        description: 'The leaf nodes are FILES - your documents, photos, programs. Each file has a name, size, and permissions. Click on any file to see its details!',
        status: 'Files contain your actual data - documents, images, programs, etc.',
        cameraPosition: { x: 12, y: 6, z: 12 },
        action: function() {
            dimOtherObjects('file');
            createFloatingLabel('FILES: Your documents and data', new THREE.Vector3(0, -2, 0), '#4488ff');
        }
    },
    {
        id: 'blocks',
        title: 'Disk Blocks - Where Data Lives',
        description: 'The grid below shows DISK BLOCKS - the actual storage units on your hard drive. Files are split into blocks and scattered across the disk!',
        status: 'Disk blocks are fixed-size storage units. Files may span multiple blocks.',
        cameraPosition: { x: 15, y: 5, z: 15 },
        action: function() {
            dimOtherObjects('block');
            createFloatingLabel('DISK BLOCKS: Physical storage units', new THREE.Vector3(0, -6, 0), '#ff8844');
        }
    },
    {
        id: 'inode',
        title: 'Inodes - The File\'s ID Card',
        description: 'Each file has an INODE - like an ID card that stores metadata: owner, permissions, size, and which blocks contain the file\'s data.',
        status: 'Inodes store file metadata and point to the actual data blocks.',
        cameraPosition: { x: 15, y: 10, z: 15 },
        action: function() {
            restoreAllObjects();
            createFloatingLabel('INODE: File metadata and block pointers', new THREE.Vector3(0, 5, 0), '#ffdd00');
        }
    },
    {
        id: 'complete',
        title: 'You Understand File Systems!',
        description: 'Now you know! DIRECTORIES organize files, FILES contain data, BLOCKS store data on disk, and INODES track everything. Click on nodes to explore!',
        status: 'Congratulations! Click on files and directories to see their details.',
        cameraPosition: { x: 15, y: 10, z: 15 },
        action: function() {
            restoreAllObjects();
            createFloatingLabel('Great job! Click to explore!', new THREE.Vector3(0, 5, 0), '#00ff88');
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
