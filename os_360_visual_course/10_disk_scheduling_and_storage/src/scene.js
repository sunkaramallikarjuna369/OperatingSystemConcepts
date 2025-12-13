/**
 * 10_disk_scheduling_and_storage - 360° Interactive Visualization
 * 
 * This scene visualizes disk scheduling algorithms with a 3D disk platter.
 */


// Type definitions
// Configuration
const CONFIG = {
    colors: {
        platter: 0xaabbcc,
        track: 0x334455,
        currentTrack: 0x00ffff,
        headArm: 0xff8844,
        request: 0xffdd00,
        serviced: 0x00ff88,
        path: 0xaa44ff,
        background: 0x0a0a20,
    },
    maxCylinder: 200,
    diskRadius: 10,
};

// Global state
let scene;
let camera;
let renderer;
let controls;
let clock;
let state;
let diskGroup;
let headArm;
let headTip;
let requestMarkers = [];
let pathLine = null;
let infoPanel;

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
    createDisk();
    createHeadArm();
    addLighting();
    createInfoPanel(container);
    updateDisplay();
    
    window.addEventListener('resize', function() { onWindowResize(container); });
    
    animate();
}

/**
 * Initialize simulation state
 */
function initState() {
    state = {
        algorithm: 'FCFS',
        requestQueue: [98, 183, 37, 122, 14, 124, 65, 67],
        currentPosition: 53,
        direction: 1,
        totalSeek: 0,
        serviced: [],
        isRunning: false,
        speed: 1,
    };
}

/**
 * Create the disk platter
 */
function createDisk() {
    diskGroup = new THREE.Group();
    
    // Main platter
    const platterGeometry = new THREE.CylinderGeometry(CONFIG.diskRadius, CONFIG.diskRadius, 0.3, 64);
    const platterMaterial = new THREE.MeshStandardMaterial({
        color: CONFIG.colors.platter,
        metalness: 0.8,
        roughness: 0.2,
    });
    const platter = new THREE.Mesh(platterGeometry, platterMaterial);
    diskGroup.add(platter);
    
    // Create track rings
    for (let i = 1; i <= 10; i++) {
        const radius = (i / 10) * CONFIG.diskRadius * 0.9;
        const ringGeometry = new THREE.RingGeometry(radius - 0.05, radius + 0.05, 64);
        const ringMaterial = new THREE.MeshBasicMaterial({
            color: CONFIG.colors.track,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.3,
        });
        const ring = new THREE.Mesh(ringGeometry, ringMaterial);
        ring.rotation.x = -Math.PI / 2;
        ring.position.y = 0.16;
        diskGroup.add(ring);
    }
    
    // Spindle
    const spindleGeometry = new THREE.CylinderGeometry(0.5, 0.5, 0.5, 32);
    const spindleMaterial = new THREE.MeshStandardMaterial({
        color: 0x666666,
        metalness: 0.9,
        roughness: 0.1,
    });
    const spindle = new THREE.Mesh(spindleGeometry, spindleMaterial);
    spindle.position.y = 0.25;
    diskGroup.add(spindle);
    
    scene.add(diskGroup);
}

/**
 * Create the head arm
 */
function createHeadArm() {
    // Arm base
    const baseGeometry = new THREE.BoxGeometry(1, 0.5, 1);
    const baseMaterial = new THREE.MeshStandardMaterial({
        color: 0x444444,
        metalness: 0.7,
        roughness: 0.3,
    });
    const base = new THREE.Mesh(baseGeometry, baseMaterial);
    base.position.set(CONFIG.diskRadius + 1, 0.5, 0);
    scene.add(base);
    
    // Arm
    const armGeometry = new THREE.BoxGeometry(CONFIG.diskRadius, 0.2, 0.3);
    const armMaterial = new THREE.MeshStandardMaterial({
        color: CONFIG.colors.headArm,
        emissive: CONFIG.colors.headArm,
        emissiveIntensity: 0.2,
        metalness: 0.6,
        roughness: 0.4,
    });
    headArm = new THREE.Mesh(armGeometry, armMaterial);
    headArm.position.set(CONFIG.diskRadius / 2 + 0.5, 0.7, 0);
    scene.add(headArm);
    
    // Head tip
    const tipGeometry = new THREE.SphereGeometry(0.2, 16, 16);
    const tipMaterial = new THREE.MeshStandardMaterial({
        color: CONFIG.colors.currentTrack,
        emissive: CONFIG.colors.currentTrack,
        emissiveIntensity: 0.5,
    });
    headTip = new THREE.Mesh(tipGeometry, tipMaterial);
    updateHeadPosition();
    scene.add(headTip);
}

/**
 * Update head position based on current cylinder
 */
function updateHeadPosition() {
    const radius = (state.currentPosition / CONFIG.maxCylinder) * CONFIG.diskRadius * 0.9;
    headTip.position.set(radius, 0.7, 0);
    
    // Update arm to point to head
    const armLength = radius + 0.5;
    headArm.scale.x = armLength / (CONFIG.diskRadius / 2);
    headArm.position.x = armLength / 2 + 0.5;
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
    
    const pointLight = new THREE.PointLight(0x00ffff, 0.5, 20);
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
 * Update display
 */
function updateDisplay() {
    // Clear old markers
    requestMarkers.forEach(m => scene.remove(m));
    requestMarkers = [];
    
    // Create request markers
    state.requestQueue.forEach((cylinder, i) => {
        const radius = (cylinder / CONFIG.maxCylinder) * CONFIG.diskRadius * 0.9;
        const angle = (i / state.requestQueue.length) * Math.PI * 2;
        
        const geometry = new THREE.SphereGeometry(0.15, 16, 16);
        const isServiced = state.serviced.includes(cylinder);
        const material = new THREE.MeshBasicMaterial({
            color: isServiced ? CONFIG.colors.serviced : CONFIG.colors.request,
        });
        
        const marker = new THREE.Mesh(geometry, material);
        marker.position.set(
            Math.cos(angle) * radius,
            0.3,
            Math.sin(angle) * radius
        );
        scene.add(marker);
        requestMarkers.push(marker);
    });
    
    // Update info panel
    infoPanel.innerHTML = `
        <h4 style="color: #ff8844; margin: 0 0 15px 0;">Disk Scheduling</h4>
        <div style="line-height: 1.8; font-size: 0.9rem;">
            <div><strong>Algorithm:</strong> ${state.algorithm}</div>
            <div><strong>Head Position:</strong> ${state.currentPosition}</div>
            <div><strong>Total Seek:</strong> ${state.totalSeek} cylinders</div>
            <div><strong>Serviced:</strong> ${state.serviced.length}/${state.requestQueue.length}</div>
        </div>
        <div style="margin-top: 10px; font-size: 0.85rem; color: #aaa;">
            Queue: [${state.requestQueue.join(', ')}]
        </div>
    `;
}

/**
 * Get next request based on algorithm
 */
function getNextRequest() {
    const pending = state.requestQueue.filter(r => !state.serviced.includes(r));
    if (pending.length === 0) return null;
    
    switch (state.algorithm) {
        case 'FCFS':
            return pending[0];
            
        case 'SSTF':
            return pending.reduce((nearest, r) => {
                const distNearest = Math.abs(nearest - state.currentPosition);
                const distR = Math.abs(r - state.currentPosition);
                return distR < distNearest ? r : nearest;
            });
            
        case 'SCAN':
        case 'LOOK':
            const inDirection = pending.filter(r => 
                state.direction > 0 ? r >= state.currentPosition : r <= state.currentPosition
            );
            if (inDirection.length > 0) {
                return state.direction > 0 
                    ? Math.min(...inDirection)
                    : Math.max(...inDirection);
            }
            state.direction *= -1;
            return getNextRequest();
            
        case 'CSCAN':
            const forward = pending.filter(r => r >= state.currentPosition);
            if (forward.length > 0) {
                return Math.min(...forward);
            }
            state.currentPosition = 0;
            return Math.min(...pending);
            
        default:
            return pending[0];
    }
}

/**
 * Execute one step
 */
function step() {
    const next = getNextRequest();
    if (next === null) {
        return;
    }
    
    const seekDistance = Math.abs(next - state.currentPosition);
    state.totalSeek += seekDistance;
    state.currentPosition = next;
    state.serviced.push(next);
    
    updateHeadPosition();
    updateDisplay();
}

/**
 * Set algorithm
 */
function setAlgorithm(algo) {
    state.algorithm = algo;
    reset();
}

/**
 * Set request queue
 */
function setRequestQueue(queue) {
    const nums = queue.split(',').map(s => parseInt(s.trim())).filter(n => !isNaN(n) && n >= 0 && n <= CONFIG.maxCylinder);
    if (nums.length > 0) {
        state.requestQueue = nums;
        reset();
    }
}

/**
 * Reset simulation
 */
function reset() {
    state.currentPosition = 53;
    state.direction = 1;
    state.totalSeek = 0;
    state.serviced = [];
    updateHeadPosition();
    updateDisplay();
}

/**
 * Auto-run simulation
 */
function autoRun() {
    state.isRunning = true;
    const interval = setInterval(() => {
        if (!state.isRunning || state.serviced.length >= state.requestQueue.length) {
            clearInterval(interval);
            state.isRunning = false;
            return;
        }
        step();
    }, 800 / state.speed);
}

/**
 * Stop auto-run
 */
function stopRun() {
    state.isRunning = false;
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
    
    // Slowly rotate disk
    diskGroup.rotation.y = time * 0.5;
    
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
