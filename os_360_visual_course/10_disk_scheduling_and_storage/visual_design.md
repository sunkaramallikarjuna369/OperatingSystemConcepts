# Visual Design: Disk Scheduling and Storage

## 360° Environment Theme

**Theme:** Disk Platter Observatory / Storage Facility

The scene shows a large disk platter with visible tracks and a moving head arm. The environment is a clean, technical space where the disk mechanics are clearly visible from all angles.

## Color Scheme

- **Disk Platter:** Silver/gray (#aabbcc) metallic surface
- **Tracks:** Concentric rings with subtle glow
- **Current Track:** Cyan (#00ffff) highlight
- **Head Arm:** Orange (#ff8844) mechanical arm
- **Request Queue:** Yellow (#ffdd00) pending requests
- **Completed:** Green (#00ff88) serviced requests
- **Path Line:** Purple (#aa44ff) head movement trail
- **Background:** Dark blue (#0a0a20)

## Camera Behavior

- **Initial Position:** Above and angled to see platter and arm
- **Orbit Controls:** Full 360° around the disk
- **Zoom Range:** 5 units (track detail) to 30 units (full disk)
- **Top-Down View:** Toggle for algorithm comparison
- **Side View:** See head arm movement clearly

## Interaction Model

- **Request Input:** Enter cylinder numbers to queue
- **Algorithm Selector:** Choose FCFS, SSTF, SCAN, C-SCAN, LOOK
- **Start Position:** Set initial head position
- **Play/Step:** Animate or step through requests
- **Speed Control:** Adjust animation speed
- **Compare Mode:** Run two algorithms side-by-side

## Visual Element Mapping

| OS Concept | Visual Representation |
|------------|----------------------|
| Disk Platter | Circular metallic surface |
| Track/Cylinder | Concentric ring on platter |
| Sector | Arc segment of track |
| Head Arm | Pivoting arm over platter |
| Head Position | Glowing point on arm tip |
| Seek Operation | Arm moving radially |
| Request | Marker on target track |
| Seek Path | Trail showing head movement |
| Queue | List of pending requests |

## In-Scene Text Overlays

1. **Near Disk:** "The disk head moves to read/write data on tracks."
2. **Near Head:** "Seek time depends on how far the head must move."
3. **During FCFS:** "FCFS serves requests in arrival order."
4. **During SSTF:** "SSTF moves to the nearest request first."
5. **During SCAN:** "SCAN moves in one direction, then reverses."
6. **Stats Display:** "Total seek distance: X cylinders"

## Animation Sequences

### FCFS Animation
1. Show request queue in order
2. Head moves to first request
3. Request serviced (turns green)
4. Head moves to next request
5. Repeat until queue empty
6. Show total seek distance

### SSTF Animation
1. Show all requests on disk
2. Calculate distances from current position
3. Highlight nearest request
4. Head moves to nearest
5. Recalculate and repeat
6. Show total seek distance

### SCAN Animation
1. Head starts moving in one direction
2. Services all requests in path
3. Reaches edge of disk
4. Reverses direction
5. Services remaining requests
6. Show elevator-like motion

### Algorithm Comparison
1. Split view showing two algorithms
2. Same request queue for both
3. Animate simultaneously
4. Track seek distances
5. Highlight winner
