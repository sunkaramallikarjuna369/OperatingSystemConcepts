# Visual Design: Processes and Threads

## 360° Environment Theme

**Theme:** Futuristic City of Processes

The scene depicts a glowing cyberpunk city at night. Each process is a building of varying heights (representing resource usage). The city is built on a circular platform that the camera can orbit around. Streets between buildings represent communication channels. A central tower represents the CPU, with beams of light connecting to active processes.

## Color Scheme

- **Running Process:** Bright green (#00ff88) glow
- **Ready Process:** Yellow (#ffdd00) glow
- **Waiting Process:** Orange (#ff8844) glow
- **Terminated Process:** Gray (#666666) with fade effect
- **New Process:** Blue (#4488ff) with spawn animation
- **Threads:** White (#ffffff) moving lights inside buildings
- **CPU Tower:** Cyan (#00ffff) pulsing core
- **Memory Bus:** Purple (#aa44ff) data streams
- **Background:** Dark city sky (#0a0a1a) with distant stars

## Camera Behavior

- **Initial Position:** 45° angle, looking at city center from distance of 20 units
- **Orbit Controls:** Full 360° horizontal, 10° to 80° vertical
- **Zoom Range:** 10 units (street level) to 40 units (bird's eye)
- **Click Focus:** Clicking a building smoothly zooms to that process
- **Auto-rotate:** Slow rotation when idle to showcase the city

## Interaction Model

- **Click on Building (Process):** Expands to show internal threads, displays PCB info
- **Click on Thread Light:** Shows thread state and stack information
- **Hover on Building:** Shows process name, PID, and current state
- **Timeline Slider:** Scrub through process lifecycle events
- **State Filter Buttons:** Show only processes in selected states
- **Fork Button:** Demonstrates process creation with animation
- **Speed Control:** Adjust simulation speed

## Visual Element Mapping

| OS Concept | Visual Representation |
|------------|----------------------|
| Process | Building with glowing windows |
| Thread | Moving light inside building |
| Process State | Colored halo around building |
| PCB | Holographic info panel when selected |
| CPU | Central glowing tower |
| Ready Queue | Lit path leading to CPU tower |
| Context Switch | Light beam transferring between buildings |
| Fork | Building splitting into two |
| Memory Space | Building's internal volume |
| Shared Memory | Bridge between buildings |

## In-Scene Text Overlays

1. **Near CPU Tower:** "The CPU runs one process at a time. Others wait in the ready queue."
2. **Near Process Building:** "A process is a running program with its own memory."
3. **Inside Expanded Building:** "Threads share memory but have separate execution paths."
4. **During State Change:** "Processes move between states as they wait for resources."
5. **During Fork:** "Fork creates a copy of the process. Parent and child continue separately."

## Animation Sequences

### Process State Transitions
1. NEW → READY: Building rises from ground with blue glow, transitions to yellow
2. READY → RUNNING: Yellow beam connects to CPU, halo turns green
3. RUNNING → WAITING: Green fades to orange, beam disconnects
4. WAITING → READY: Orange transitions to yellow, rejoins ready queue
5. RUNNING → TERMINATED: Building fades to gray and slowly sinks

### Thread Visualization (Inside Building)
- Threads appear as vertical light trails moving up and down
- Active thread glows brighter
- Blocked threads pulse slowly
- Thread creation shows light splitting

### Context Switch Animation
1. Current process beam dims
2. CPU tower pulses
3. New beam connects to next process
4. Previous process halo changes from green to yellow

### Fork Animation
1. Parent building pulses
2. Building stretches and splits into two
3. Child building appears adjacent with same structure
4. Both buildings continue independently
