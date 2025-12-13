# Visual Design: CPU Scheduling

## 360° Environment Theme

**Theme:** Industrial Processing Facility / Assembly Line

The scene depicts a futuristic factory floor with a circular conveyor belt system. The CPU is a glowing central processing station where work gets done. Processes queue up on the conveyor belt, waiting their turn. Different scheduling algorithms change how processes move through the system.

## Color Scheme

- **CPU Station:** Bright cyan (#00ffff) with energy pulses
- **Ready Queue (Conveyor):** Metallic silver (#aaaacc) with blue accent lights
- **Process Orbs:** Color-coded by priority (high=red, medium=yellow, low=green)
- **Currently Running:** Bright white (#ffffff) glow
- **Completed:** Faded blue (#4466aa) moving to exit
- **Waiting Time Indicator:** Orange (#ff8844) growing ring
- **Background:** Dark industrial (#0f0f1a) with ambient particles

## Camera Behavior

- **Initial Position:** 30° above, looking at CPU station from distance of 18 units
- **Orbit Controls:** Full 360° horizontal, 5° to 75° vertical
- **Zoom Range:** 8 units (close to CPU) to 35 units (see entire facility)
- **Follow Mode:** Option to follow a specific process through the system
- **Timeline View:** Camera shifts to side view when timeline is expanded

## Interaction Model

- **Algorithm Selector:** Dropdown to switch between FCFS, SJF, Priority, Round Robin
- **Time Quantum Slider:** Adjusts RR time slice (visible only for Round Robin)
- **Speed Control:** Adjust simulation speed from 0.5x to 4x
- **Click on Process:** Shows burst time, arrival time, priority, waiting time
- **Play/Pause/Step:** Control simulation flow
- **Add Process Button:** Dynamically add new processes to the queue
- **Timeline Scrubber:** Jump to any point in the scheduling sequence

## Visual Element Mapping

| OS Concept | Visual Representation |
|------------|----------------------|
| Ready Queue | Circular conveyor belt with process orbs |
| CPU | Central glowing processing station |
| Running Process | Orb inside CPU station, bright glow |
| Burst Time | Size of the process orb |
| Priority | Color intensity (brighter = higher priority) |
| Waiting Time | Growing orange ring around waiting orbs |
| Context Switch | Brief flash and orb swap animation |
| Time Quantum | Pulsing timer ring around CPU (for RR) |
| Completed Process | Orb exits to completion area |
| Gantt Chart | Timeline bar at bottom of screen |

## In-Scene Text Overlays

1. **Near CPU Station:** "The CPU can run only one process at a time."
2. **Near Ready Queue:** "Processes wait here until the scheduler picks them."
3. **During FCFS:** "First-Come, First-Served: Simple but can cause convoy effect."
4. **During SJF:** "Shortest Job First: Optimal average wait time, but needs burst prediction."
5. **During Round Robin:** "Round Robin: Fair time sharing with time quantum."
6. **Near Metrics Panel:** "Lower waiting time means better responsiveness."

## Animation Sequences

### Process Arrival
1. New orb materializes at queue entrance with spawn effect
2. Orb joins the conveyor belt at appropriate position
3. Label appears showing process ID and burst time

### FCFS Scheduling
1. First orb in queue moves to CPU station
2. Orb stays in CPU for its full burst time
3. Completed orb exits, next orb enters

### SJF Scheduling
1. Queue reorders by burst time (smallest first)
2. Smallest orb moves to CPU
3. Visual comparison shows size ordering

### Round Robin Scheduling
1. Timer ring appears around CPU
2. Process runs until quantum expires or completes
3. If not done, orb returns to end of queue
4. Next orb enters CPU

### Context Switch
1. Current orb dims and moves out
2. Brief CPU idle flash (context switch overhead)
3. New orb moves in and brightens

### Metrics Update
1. Gantt chart bar extends as process runs
2. Waiting time counters increment for queued processes
3. Completion triggers metric recalculation with animation
