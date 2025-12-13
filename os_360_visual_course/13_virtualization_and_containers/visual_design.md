# Visual Design: Virtualization and Containers

## 360° Environment Theme

**Theme:** Data Center / Cloud Infrastructure

The scene shows a data center with physical servers, virtual machines nested inside them, and containers as lightweight units. The layered architecture is clearly visible from all angles.

## Color Scheme

- **Physical Host:** Gray (#888899) server tower
- **Hypervisor:** Purple (#aa44ff) management layer
- **Virtual Machine:** Blue (#4488ff) nested capsule
- **Guest OS:** Cyan (#00ffff) OS layer
- **Container:** Green (#00ff88) lightweight box
- **Container Runtime:** Orange (#ff8844) Docker layer
- **Shared Kernel:** Yellow (#ffdd00) common base
- **Background:** Dark data center (#080812)

## Camera Behavior

- **Initial Position:** Above and angled to see host hierarchy
- **Orbit Controls:** Full 360° around the data center
- **Zoom Range:** 5 units (single container) to 50 units (full data center)
- **Layer Toggle:** Show/hide VM layer, container layer
- **Explode View:** Separate layers for clarity

## Interaction Model

- **Click Host:** Show host resources and VMs
- **Click VM:** Show VM configuration and containers
- **Click Container:** Show container details
- **Create VM:** Spawn new virtual machine
- **Create Container:** Spawn new container
- **View Mode:** Toggle between compact and exploded views

## Visual Element Mapping

| OS Concept | Visual Representation |
|------------|----------------------|
| Physical Host | Large gray tower |
| Hypervisor | Purple platform on host |
| Virtual Machine | Blue capsule on hypervisor |
| Guest OS | Cyan layer inside VM |
| Container Runtime | Orange platform |
| Container | Green box on runtime |
| Shared Kernel | Yellow base layer |
| Resource Allocation | Colored bars (CPU, RAM) |
| Isolation Boundary | Glowing outline |

## In-Scene Text Overlays

1. **Near Host:** "Physical servers provide the actual hardware."
2. **Near Hypervisor:** "The hypervisor manages virtual machines."
3. **Near VM:** "Each VM has its own operating system."
4. **Near Container:** "Containers share the host kernel but isolate processes."
5. **Comparison:** "VMs are heavier but more isolated; containers are lighter but share more."

## Animation Sequences

### VM Creation
1. Host receives create request
2. Hypervisor allocates resources
3. VM capsule materializes
4. Guest OS boots inside VM
5. VM becomes operational

### Container Creation
1. Container runtime receives request
2. Image layers stack up
3. Container box appears
4. Process starts inside
5. Container running (very fast)

### Resource Isolation Demo
1. Show CPU/RAM bars on host
2. Allocate portion to VM
3. VM's resources are isolated
4. Show container sharing kernel
5. Container has resource limits (cgroups)
