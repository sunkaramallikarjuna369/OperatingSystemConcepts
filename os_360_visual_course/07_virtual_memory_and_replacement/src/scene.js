/**
 * 07_virtual_memory_and_replacement - 360° Interactive Visualization
 * 
 * This scene visualizes virtual memory and page replacement algorithms
 * using a dual-ring orbital metaphor.
 */


// Type definitions
// Configuration
const CONFIG = {
    colors: {
        ram: 0x00ffff,
        disk: 0x663399,
        activePage: 0x00ff88,
        victim: 0xff4444,
        pageFault: 0xffdd00,
        background: 0x050515,
    },
    ramFrames: 4,
    ramRadius: 5,
    diskRadius: 10,
};

// Global state
let scene;
let camera;
let renderer;
let controls;
let clock;
let state;
let ramRing;
let diskRing;
let infoPanel;
// Drag controls state
var draggableObjects = [];
var dragControls = null;
var isDragging = false;

let statsPanel;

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
    createMemoryRings();
    createRAMSlots();
    createStarfield();
    addLighting();
    createPanels(container);
    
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
        algorithm: 'FIFO',
        referenceString: [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5],
        currentIndex: 0,
        ramSlots: [],
        pageFaults: 0,
        isRunning: false,
        speed: 1,
    };
}

/**
 * Create the RAM and Disk rings
 */
function createMemoryRings() {
    // RAM ring (inner, bright)
    const ramGeometry = new THREE.TorusGeometry(CONFIG.ramRadius, 0.3, 16, 64);
    const ramMaterial = new THREE.MeshStandardMaterial({
        color: CONFIG.colors.ram,
        emissive: CONFIG.colors.ram,
        emissiveIntensity: 0.3,
        metalness: 0.8,
        roughness: 0.2,
    });
    ramRing = new THREE.Mesh(ramGeometry, ramMaterial);
    ramRing.rotation.x = Math.PI / 2;
    scene.add(ramRing);
    
    // Disk ring (outer, dim)
    const diskGeometry = new THREE.TorusGeometry(CONFIG.diskRadius, 0.2, 16, 64);
    const diskMaterial = new THREE.MeshStandardMaterial({
        color: CONFIG.colors.disk,
        emissive: CONFIG.colors.disk,
        emissiveIntensity: 0.1,
        metalness: 0.5,
        roughness: 0.5,
        transparent: true,
        opacity: 0.6,
    });
    diskRing = new THREE.Mesh(diskGeometry, diskMaterial);
    diskRing.rotation.x = Math.PI / 2;
    scene.add(diskRing);
}

/**
 * Create RAM frame slots
 */
function createRAMSlots() {
    for (let i = 0; i < CONFIG.ramFrames; i++) {
        const angle = (i / CONFIG.ramFrames) * Math.PI * 2;
        const x = Math.cos(angle) * CONFIG.ramRadius;
        const z = Math.sin(angle) * CONFIG.ramRadius;
        
        const geometry = new THREE.BoxGeometry(1.2, 0.4, 1.2);
        const material = new THREE.MeshStandardMaterial({
            color: 0x333355,
            metalness: 0.5,
            roughness: 0.5,
        });
        
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.set(x, 0, z);
        mesh.lookAt(0, 0, 0);
        scene.add(mesh);
        
        state.ramSlots.push({
            pageNumber: null,
            mesh,
            loadTime: 0,
            lastUsed: 0,
            referenceBit: false,
        });
    }
}

/**
 * Create starfield background
 */
function createStarfield() {
    const starsGeometry = new THREE.BufferGeometry();
    const starPositions = [];
    
    for (let i = 0; i < 1500; i++) {
        starPositions.push(
            (Math.random() - 0.5) * 150,
            (Math.random() - 0.5) * 150,
            (Math.random() - 0.5) * 150
        );
    }
    
    starsGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starPositions, 3));
    
    const starsMaterial = new THREE.PointsMaterial({
        color: 0xffffff,
        size: 0.1,
        transparent: true,
        opacity: 0.7,
    });
    
    const stars = new THREE.Points(starsGeometry, starsMaterial);
    scene.add(stars);
}

/**
 * Add lighting
 */
function addLighting() {
    const ambientLight = new THREE.AmbientLight(0x404060, 0.4);
    scene.add(ambientLight);
    
    const pointLight = new THREE.PointLight(0xffffff, 1, 50);
    pointLight.position.set(0, 10, 0);
    scene.add(pointLight);
    
    // Colored accent lights
    const cyanLight = new THREE.PointLight(CONFIG.colors.ram, 0.5, 20);
    cyanLight.position.set(0, 2, 0);
    scene.add(cyanLight);
}

/**
 * Create info and stats panels
 */
function createPanels(container) {
    // Info panel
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
    infoPanel.innerHTML = `
        <h4 style="color: #00ffff; margin: 0 0 10px 0;">Current State</h4>
        <div id="state-info">Ready to start</div>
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

    
    // Stats panel
    statsPanel = document.createElement('div');
    statsPanel.id = 'stats-panel';
    statsPanel.style.cssText = `
        position: absolute;
        top: 20px;
        right: 20px;
        padding: 15px 20px;
        background: rgba(5, 5, 21, 0.9);
        border: 1px solid #00ff88;
        border-radius: 10px;
        color: white;
        font-family: 'Segoe UI', Arial, sans-serif;
    `;
    updateStats();
    container.appendChild(statsPanel);
}

/**
 * Update statistics display
 */
function updateStats() {
    const total = state.currentIndex;
    const faultRate = total > 0 ? ((state.pageFaults / total) * 100).toFixed(1) : '0.0';
    
    statsPanel.innerHTML = `
        <div style="font-size: 0.9rem;">
            <div><strong>Algorithm:</strong> ${state.algorithm}</div>
            <div><strong>Page Faults:</strong> ${state.pageFaults}</div>
            <div><strong>Accesses:</strong> ${total} / ${state.referenceString.length}</div>
            <div><strong>Fault Rate:</strong> ${faultRate}%</div>
        </div>
    `;
}

/**
 * Find page in RAM
 */
function findPageInRAM(pageNum) {
    return state.ramSlots.findIndex(slot => slot.pageNumber === pageNum);
}

/**
 * Find empty slot in RAM
 */
function findEmptySlot() {
    return state.ramSlots.findIndex(slot => slot.pageNumber === null);
}

/**
 * Select victim based on algorithm
 */
function selectVictim() {
    switch (state.algorithm) {
        case 'FIFO':
            // Oldest loaded page
            let oldestTime = Infinity;
            let oldestIndex = 0;
            state.ramSlots.forEach((slot, i) => {
                if (slot.loadTime < oldestTime) {
                    oldestTime = slot.loadTime;
                    oldestIndex = i;
                }
            });
            return oldestIndex;
            
        case 'LRU':
            // Least recently used
            let lruTime = Infinity;
            let lruIndex = 0;
            state.ramSlots.forEach((slot, i) => {
                if (slot.lastUsed < lruTime) {
                    lruTime = slot.lastUsed;
                    lruIndex = i;
                }
            });
            return lruIndex;
            
        case 'Optimal':
            // Farthest future use
            let farthest = -1;
            let farthestIndex = 0;
            state.ramSlots.forEach((slot, i) => {
                if (slot.pageNumber === null) return;
                
                const nextUse = state.referenceString
                    .slice(state.currentIndex + 1)
                    .indexOf(slot.pageNumber);
                
                if (nextUse === -1) {
                    // Never used again - best victim
                    farthestIndex = i;
                    farthest = Infinity;
                } else if (nextUse > farthest) {
                    farthest = nextUse;
                    farthestIndex = i;
                }
            });
            return farthestIndex;
            
        case 'Clock':
            // Second chance / Clock algorithm
            for (let attempts = 0; attempts < CONFIG.ramFrames * 2; attempts++) {
                const i = attempts % CONFIG.ramFrames;
                if (!state.ramSlots[i].referenceBit) {
                    return i;
                }
                state.ramSlots[i].referenceBit = false;
            }
            return 0;
            
        default:
            return 0;
    }
}

/**
 * Execute one step of the simulation
 */
function step() {
    if (state.currentIndex >= state.referenceString.length) {
        updateInfoPanel('Simulation complete!', '#00ff88');
        return;
    }
    
    const pageNum = state.referenceString[state.currentIndex];
    const slotIndex = findPageInRAM(pageNum);
    
    if (slotIndex !== -1) {
        // Page hit
        state.ramSlots[slotIndex].lastUsed = state.currentIndex;
        state.ramSlots[slotIndex].referenceBit = true;
        highlightSlot(slotIndex, CONFIG.colors.activePage);
        updateInfoPanel(`Page ${pageNum}: HIT`, '#00ff88');
    } else {
        // Page fault
        state.pageFaults++;
        
        let targetSlot = findEmptySlot();
        if (targetSlot === -1) {
            targetSlot = selectVictim();
            const victimPage = state.ramSlots[targetSlot].pageNumber;
            highlightSlot(targetSlot, CONFIG.colors.victim);
            updateInfoPanel(`Page ${pageNum}: FAULT (evicted page ${victimPage})`, '#ff4444');
        } else {
            updateInfoPanel(`Page ${pageNum}: FAULT (loaded into empty slot)`, '#ffdd00');
        }
        
        // Load new page
        state.ramSlots[targetSlot].pageNumber = pageNum;
        state.ramSlots[targetSlot].loadTime = state.currentIndex;
        state.ramSlots[targetSlot].lastUsed = state.currentIndex;
        state.ramSlots[targetSlot].referenceBit = true;
        
        setTimeout(() => highlightSlot(targetSlot, CONFIG.colors.activePage), 300);
    }
    
    state.currentIndex++;
    updateStats();
    updateSlotLabels();
}

/**
 * Highlight a RAM slot
 */
function highlightSlot(index, color) {
    const slot = state.ramSlots[index];
    (slot.mesh.material).color.setHex(color);
    (slot.mesh.material).emissive.setHex(color);
    (slot.mesh.material).emissiveIntensity = 0.5;
    
    setTimeout(() => {
        (slot.mesh.material).emissiveIntensity = 0.2;
    }, 500);
}

/**
 * Update slot visual labels
 */
function updateSlotLabels() {
    state.ramSlots.forEach((slot, i) => {
        if (slot.pageNumber !== null) {
            (slot.mesh.material).color.setHex(CONFIG.colors.activePage);
        } else {
            (slot.mesh.material).color.setHex(0x333355);
        }
    });
}

/**
 * Update info panel
 */
function updateInfoPanel(message, color) {
    const stateInfo = document.getElementById('state-info');
    if (stateInfo) {
        const ramContents = state.ramSlots
            .map((s, i) => s.pageNumber !== null ? `[${s.pageNumber}]` : '[ ]')
            .join(' ');
        
        stateInfo.innerHTML = `
            <div style="color: ${color}; margin-bottom: 10px;">${message}</div>
            <div style="font-family: monospace;">RAM: ${ramContents}</div>
        `;
    }
}

/**
 * Set the algorithm
 */
function setAlgorithm(algo) {
    state.algorithm = algo;
    updateStats();
}

/**
 * Set reference string
 */
function setReferenceString(str) {
    const nums = str.split(',').map(s => parseInt(s.trim())).filter(n => !isNaN(n));
    if (nums.length > 0) {
        state.referenceString = nums;
        reset();
    }
}

/**
 * Reset simulation
 */
function reset() {
    state.currentIndex = 0;
    state.pageFaults = 0;
    state.ramSlots.forEach(slot => {
        slot.pageNumber = null;
        slot.loadTime = 0;
        slot.lastUsed = 0;
        slot.referenceBit = false;
        (slot.mesh.material).color.setHex(0x333355);
    });
    updateStats();
    updateInfoPanel('Ready to start', '#ffffff');
}

/**
 * Auto-run simulation
 */
function autoRun() {
    if (state.currentIndex >= state.referenceString.length) return;
    
    state.isRunning = true;
    const interval = setInterval(() => {
        if (!state.isRunning || state.currentIndex >= state.referenceString.length) {
            clearInterval(interval);
            state.isRunning = false;
            return;
        }
        step();
    }, 1000 / state.speed);
}

/**
 * Stop auto-run
 */
function stopRun() {
    state.isRunning = false;
}

/**
 * Set simulation speed
 */
function setSpeed(speed) {
    state.speed = speed;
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
    
    // Slowly rotate rings
    ramRing.rotation.z = time * 0.1;
    diskRing.rotation.z = -time * 0.05;
    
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
        title: 'Welcome to Virtual Memory!',
        description: 'Imagine your RAM is a small desk, but you have a huge filing cabinet (disk). Virtual memory lets programs use more space than fits on the desk by swapping papers back and forth!',
        status: 'Virtual memory lets programs use more memory than physically available.',
        cameraPosition: { x: 0, y: 15, z: 15 },
        action: function() {
            createFloatingLabel('Welcome to Virtual Memory!', new THREE.Vector3(0, 8, 0), '#00ffff');
        }
    },
    {
        id: 'ram',
        title: 'RAM - The Fast Inner Ring',
        description: 'The inner glowing ring is RAM - fast but limited. Only a few pages can fit here at once. Think of it as your desk - small but quick to access.',
        status: 'RAM is fast but limited. Pages here can be accessed instantly.',
        cameraPosition: { x: 0, y: 10, z: 12 },
        action: function() {
            dimOtherObjects('ram');
            createFloatingLabel('RAM: Fast but small (your desk)', new THREE.Vector3(0, 5, 0), '#00ff88');
        }
    },
    {
        id: 'disk',
        title: 'Disk - The Slow Outer Ring',
        description: 'The outer ring is DISK storage - huge but slow. Pages not in RAM live here. Like a filing cabinet - lots of space but takes time to find things.',
        status: 'Disk is slow but huge. Pages here take longer to access.',
        cameraPosition: { x: 0, y: 15, z: 18 },
        action: function() {
            dimOtherObjects('disk');
            createFloatingLabel('DISK: Slow but huge (filing cabinet)', new THREE.Vector3(0, 3, 8), '#ff8844');
        }
    },
    {
        id: 'pagefault',
        title: 'Page Fault - Need Something from the Cabinet',
        description: 'When a program needs a page not in RAM, that\'s a PAGE FAULT. The computer must fetch it from disk (slow!) and maybe kick out another page to make room.',
        status: 'Page fault = page not in RAM. Must fetch from disk (slow!).',
        cameraPosition: { x: 0, y: 15, z: 15 },
        action: function() {
            restoreAllObjects();
            createFloatingLabel('PAGE FAULT: Fetch from disk!', new THREE.Vector3(0, 8, 0), '#ff4444');
        }
    },
    {
        id: 'replacement',
        title: 'Page Replacement - Who Gets Kicked Out?',
        description: 'When RAM is full and we need a new page, we must REPLACE one. FIFO kicks out the oldest. LRU kicks out the least recently used. Optimal knows the future (impossible in real life!).',
        status: 'Replacement algorithms decide which page to remove from RAM.',
        cameraPosition: { x: 0, y: 15, z: 15 },
        action: function() {
            restoreAllObjects();
            createFloatingLabel('FIFO, LRU, Optimal: Who leaves?', new THREE.Vector3(0, 8, 0), '#ffdd00');
        }
    },
    {
        id: 'complete',
        title: 'You Understand Virtual Memory!',
        description: 'Now you know! RAM is fast but small, DISK is slow but huge. PAGE FAULTS happen when we need something from disk. REPLACEMENT decides who gets kicked out!',
        status: 'Congratulations! Try different algorithms to see how they perform.',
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
