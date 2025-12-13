# Visual Design: Virtual Memory and Page Replacement

## 360° Environment Theme

**Theme:** Memory Orbit / Dual-Ring Space Station

The scene shows two concentric rings: an inner bright ring (RAM) and an outer dim ring (disk). Pages orbit on these rings, moving between them during page faults. The camera can orbit to see the flow of pages between fast and slow storage.

## Color Scheme

- **RAM Ring:** Bright cyan (#00ffff) glowing ring
- **Disk Ring:** Dim purple (#663399) outer ring
- **Active Page:** Green (#00ff88) with glow
- **Victim Page:** Red (#ff4444) when being evicted
- **Page Fault Flash:** Yellow (#ffdd00) burst
- **Recently Used:** Bright intensity
- **Not Recently Used:** Dim intensity
- **Background:** Deep space (#050515) with stars

## Camera Behavior

- **Initial Position:** Above and angled to see both rings
- **Orbit Controls:** Full 360° around the rings
- **Zoom Range:** 5 units (close to pages) to 40 units (full system)
- **Follow Mode:** Camera can follow a specific page
- **Top-Down View:** Toggle for algorithm comparison

## Interaction Model

- **Reference String Input:** Enter page access sequence
- **Algorithm Selector:** Choose FIFO, LRU, Optimal, Clock
- **Step Button:** Execute one page access at a time
- **Play/Pause:** Auto-run through reference string
- **Speed Slider:** Control animation speed
- **Frame Counter:** Show current frame in sequence
- **Fault Counter:** Display total page faults

## Visual Element Mapping

| OS Concept | Visual Representation |
|------------|----------------------|
| RAM | Inner bright ring with frame slots |
| Disk | Outer dim ring (infinite capacity) |
| Page in RAM | Tile on inner ring |
| Page on Disk | Tile on outer ring |
| Page Fault | Yellow flash, page moves inward |
| Page Eviction | Red glow, page moves outward |
| Page Access | Green pulse on accessed page |
| LRU Order | Brightness gradient (recent = bright) |
| FIFO Queue | Position order on ring |

## In-Scene Text Overlays

1. **Near RAM Ring:** "RAM is fast but limited in size."
2. **Near Disk Ring:** "Disk is slow but has more space."
3. **During Page Fault:** "Page fault: Loading page from disk."
4. **During Eviction:** "Evicting page to make room."
5. **Algorithm Label:** "Current algorithm: [name]"
6. **Stats Display:** "Page faults: X / Y accesses"

## Animation Sequences

### Page Fault (Page Not in RAM)
1. Access request appears
2. Search RAM ring (scanning animation)
3. Page not found - "PAGE FAULT" flash
4. If RAM full: select victim (red highlight)
5. Victim moves to outer ring
6. Requested page moves from outer to inner ring
7. Page settles into RAM slot

### Page Hit (Page in RAM)
1. Access request appears
2. Page found in RAM - green pulse
3. For LRU: page brightness increases
4. For Clock: reference bit set (indicator lights up)
5. "HIT" indicator briefly shown

### FIFO Animation
1. Pages arranged in queue order on ring
2. New page enters at "back" of queue
3. Victim always at "front" (oldest)
4. Queue position indicators shown

### LRU Animation
1. Pages have brightness based on recency
2. Accessed page becomes brightest
3. Others dim slightly
4. Victim is dimmest page

### Optimal Animation
1. Future accesses shown as faint timeline
2. Each page shows "next use" distance
3. Victim is page with farthest next use
4. Timeline highlights selection logic
