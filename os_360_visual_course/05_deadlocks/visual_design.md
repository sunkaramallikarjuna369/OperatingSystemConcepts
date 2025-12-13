# Visual Design: Deadlocks

## 360° Environment Theme

**Theme:** Network Graph in Space / Constellation of Dependencies

The scene shows processes and resources as nodes floating in a dark space environment. Edges between them form a web of dependencies. The camera can orbit freely to examine the graph structure from any angle. When deadlock occurs, the cycle glows ominously red.

## Color Scheme

- **Process Nodes:** Blue (#4488ff) spheres
- **Resource Nodes:** Orange (#ff8844) cubes
- **Request Edge:** Yellow (#ffdd00) dashed line with arrow
- **Assignment Edge:** Green (#00ff88) solid line with arrow
- **Deadlock Cycle:** Red (#ff4444) pulsing glow
- **Safe State:** Green (#00ff88) background tint
- **Unsafe State:** Orange (#ff8844) warning tint
- **Background:** Deep space (#050510) with stars

## Camera Behavior

- **Initial Position:** 30° above, looking at graph center
- **Orbit Controls:** Full 360° horizontal and vertical
- **Zoom Range:** 5 units (close to nodes) to 30 units (full graph)
- **Auto-Rotate:** Slow rotation when idle to show 3D structure
- **Focus Mode:** Click node to center camera on it

## Interaction Model

- **Click Process:** Show resources held and requested
- **Click Resource:** Show which process holds it, who's waiting
- **Add Request Button:** Create new resource request edge
- **Release Resource:** Remove assignment edge
- **Run Banker's:** Check if current state is safe
- **Detect Deadlock:** Highlight any cycles in graph
- **Reset:** Clear all allocations and requests

## Visual Element Mapping

| OS Concept | Visual Representation |
|------------|----------------------|
| Process | Blue glowing sphere with ID label |
| Resource | Orange cube with instance count |
| Request Edge | Yellow dashed arrow (process → resource) |
| Assignment Edge | Green solid arrow (resource → process) |
| Deadlock Cycle | Red pulsing loop connecting nodes |
| Safe State | Green ambient glow around graph |
| Unsafe State | Orange warning pulse |
| Available Resources | Floating count near resource |

## In-Scene Text Overlays

1. **Near Process Node:** "Processes request and hold resources."
2. **Near Resource Node:** "Resources can be held by only one process at a time."
3. **On Request Edge:** "This process is waiting for this resource."
4. **On Assignment Edge:** "This process currently holds this resource."
5. **During Deadlock:** "Deadlock: Processes wait forever in a cycle."
6. **During Banker's:** "Banker's Algorithm checks if allocation is safe."

## Animation Sequences

### Resource Request
1. Process node pulses
2. Yellow dashed line extends toward resource
3. Arrow head appears at resource
4. If granted: line turns green, arrow reverses
5. If denied: line stays yellow, "waiting" label appears

### Deadlock Detection
1. Algorithm traverses graph
2. Visited edges glow briefly
3. If cycle found: edges in cycle turn red
4. Cycle pulses with warning effect
5. "DEADLOCK DETECTED" message appears

### Banker's Algorithm
1. Available resources highlight
2. Each process checked for safe execution
3. Safe processes glow green, release resources
4. Process repeats until all safe or stuck
5. Final verdict: "SAFE" or "UNSAFE" state

### Deadlock Recovery
1. Victim process selected (flashes)
2. Assignment edges from victim dissolve
3. Resources return to available pool
4. Waiting processes can now proceed
5. Graph restructures smoothly
