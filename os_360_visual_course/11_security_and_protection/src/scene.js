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

// Expose functions globally
window.initScene = initScene;
window.resetCamera = resetCamera;
