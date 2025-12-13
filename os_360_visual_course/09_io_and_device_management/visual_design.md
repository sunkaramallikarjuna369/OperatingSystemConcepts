# Visual Design: I/O and Device Management

## 360° Environment Theme

**Theme:** Device Control Center / Hardware Hub

The scene shows a central CPU surrounded by various I/O devices, each connected via interrupt lines and data buses. The environment resembles a futuristic control room where all hardware components are visible and their interactions can be observed.

## Color Scheme

- **CPU:** Cyan (#00ffff) central processor
- **Memory:** Green (#00ff88) RAM module
- **Disk Device:** Orange (#ff8844) storage
- **Keyboard:** Blue (#4488ff) input device
- **Network Card:** Purple (#aa44ff) networking
- **Display:** Yellow (#ffdd00) output device
- **Interrupt Line:** Red (#ff4444) when active
- **Data Bus:** White (#ffffff) data flow
- **DMA Path:** Gold (#ffaa00) direct transfer
- **Background:** Dark tech (#0a0a1a)

## Camera Behavior

- **Initial Position:** Above and angled to see CPU and devices
- **Orbit Controls:** Full 360° around the control center
- **Zoom Range:** 5 units (single device) to 40 units (full system)
- **Focus Mode:** Click device to center view
- **Follow Mode:** Track data flow through system

## Interaction Model

- **Click Device:** Show device details and status
- **Trigger Interrupt:** Button to simulate device interrupt
- **Toggle Mode:** Switch between polling and interrupt mode
- **DMA Transfer:** Initiate DMA demonstration
- **Speed Control:** Adjust animation speed
- **Device Enable/Disable:** Toggle device activity

## Visual Element Mapping

| OS Concept | Visual Representation |
|------------|----------------------|
| CPU | Central glowing processor cube |
| Device Controller | Small box attached to device |
| Interrupt Line | Colored wire from device to CPU |
| Interrupt Signal | Pulse traveling along wire |
| Data Bus | Wide glowing pathway |
| DMA Controller | Bridge between device and memory |
| Device Driver | Software layer (translucent shell) |
| Buffer | Small container near device |
| I/O Request | Packet traveling on bus |

## In-Scene Text Overlays

1. **Near CPU:** "The CPU handles all device communication."
2. **Near Interrupt Line:** "Interrupts let devices signal the CPU when ready."
3. **Near DMA:** "DMA transfers data directly to memory without CPU involvement."
4. **Near Buffer:** "Buffers hold data temporarily during transfer."
5. **During Polling:** "Polling: CPU repeatedly checks if device is ready."
6. **During Interrupt:** "Interrupt: Device signals CPU when it needs attention."

## Animation Sequences

### Interrupt-Driven I/O
1. Device completes operation
2. Device controller raises interrupt (line glows red)
3. Interrupt signal travels to CPU
4. CPU saves state (brief pause animation)
5. CPU jumps to interrupt handler
6. Handler processes request
7. CPU resumes previous work

### Polling I/O
1. CPU sends check to device (pulse outward)
2. Device responds "not ready"
3. CPU waits, sends another check
4. Repeat until device ready
5. CPU processes data
6. Show wasted CPU cycles

### DMA Transfer
1. CPU initiates DMA request
2. DMA controller takes over bus
3. Data flows directly: Device → Memory
4. CPU continues other work (parallel animation)
5. DMA signals completion
6. CPU receives interrupt
