# Visual Design: Introduction and Kernel

## 360° Environment Theme

**Theme:** Futuristic Control Room / Space Station Command Center

The scene is set inside a circular control room floating in space. The walls are transparent, showing stars and nebulae outside. The room has a dark metallic floor with glowing grid lines. At the center sits the kernel core - a pulsating sphere of energy that controls all operations.

## Color Scheme

- **Kernel Core:** Bright cyan (#00ffff) with white (#ffffff) energy pulses
- **User Processes:** Blue orbs (#4488ff) with soft glow
- **CPU Beams:** Orange (#ff8800) energy streams
- **Memory Beams:** Green (#00ff88) energy streams
- **I/O Beams:** Purple (#aa44ff) energy streams
- **Protection Rings:** Concentric translucent rings - outer (blue), middle (yellow), inner (red)
- **Background:** Deep space black (#0a0a0f) with subtle star particles

## Camera Behavior

- **Initial Position:** 45° above horizontal, looking at kernel core from distance of 15 units
- **Orbit Controls:** Full 360° horizontal rotation, -60° to +80° vertical rotation
- **Zoom Range:** 8 units (close) to 30 units (far)
- **Auto-rotate:** Gentle 0.1 rad/sec rotation when idle for 10 seconds
- **Smooth Damping:** Enabled with factor 0.05 for fluid camera movement

## Interaction Model

- **Click on User Process:** Highlights the process, shows system call beam to kernel, displays info panel
- **Click on Kernel Core:** Expands to show internal components (scheduler, memory manager, I/O manager)
- **Click on Hardware Device:** Shows interrupt path back to kernel
- **Hover:** Displays tooltip with component name and 1-sentence description
- **Dropdown Menu:** Select different system call types to visualize (read, write, fork, exec)
- **Play Button:** Animates a complete system call sequence from user to kernel to hardware and back

## Visual Element Mapping

| OS Concept | Visual Representation |
|------------|----------------------|
| Kernel | Central glowing sphere with pulsing energy |
| User Process | Small blue orb floating at room edges |
| System Call | Beam of light from process to kernel |
| CPU | Orange crystalline structure near kernel |
| Memory | Green memory bank panels |
| I/O Devices | Purple device pods around perimeter |
| Protection Rings | Concentric translucent spherical shells |
| User Mode | Outer blue ring zone |
| Kernel Mode | Inner red ring zone |

## In-Scene Text Overlays

Each overlay appears as a floating holographic panel near the relevant component:

1. **Near Kernel Core:** "The kernel is the heart of the OS. It controls everything."
2. **Near User Process:** "Programs run in user mode with limited access."
3. **Near Protection Rings:** "Protection rings keep user programs from crashing the system."
4. **During System Call Animation:** "A system call lets a program ask the kernel for help."
5. **Near Hardware Devices:** "Only the kernel can talk directly to hardware."

## Animation Sequences

### System Call Animation (triggered by Play button)
1. User process orb pulses and emits a beam
2. Beam travels through outer protection ring (brief pause, color shift)
3. Beam reaches kernel core (kernel pulses brighter)
4. Kernel sends beam to appropriate hardware device
5. Response travels back through same path
6. User process receives response (success glow)

### Idle Animation
- Kernel core gently pulses with energy waves
- Star particles drift slowly in background
- Protection rings slowly rotate at different speeds
- Occasional small data packets flow between components
