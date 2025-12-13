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

// Expose functions globally
window.initScene = initScene;
window.setAlgorithm = setAlgorithm;
window.resetCamera = resetCamera;
