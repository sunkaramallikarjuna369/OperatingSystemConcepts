# Visual Design: Process Synchronization and Semaphores

## 360° Environment Theme

**Theme:** Automated Factory Floor with Controlled Access Zones

The scene depicts a futuristic factory with multiple workstations (critical sections). Robot workers (processes) navigate the floor, accessing shared machines. Gates with semaphore counters control access to each zone. The factory has a clean, industrial aesthetic with glowing access indicators.

## Color Scheme

- **Critical Section Zones:** Orange (#ff8844) boundary glow
- **Semaphore Counters:** Cyan (#00ffff) digital displays
- **Available Permit:** Green (#00ff88) indicator
- **No Permit (Blocked):** Red (#ff4444) indicator
- **Worker Robots:** Blue (#4488ff) with unique ID markers
- **Waiting Queue:** Yellow (#ffdd00) floor markers
- **Mutex Lock:** Purple (#aa44ff) single-access gate
- **Background:** Dark industrial (#0f1520) with ambient lighting

## Camera Behavior

- **Initial Position:** 40° above, looking at central factory area
- **Orbit Controls:** Full 360° horizontal, 10° to 70° vertical
- **Zoom Range:** 10 units (close to gate) to 40 units (full factory view)
- **Focus Mode:** Click on a semaphore to zoom and track its activity
- **Split View:** Option to show multiple critical sections side by side

## Interaction Model

- **Click on Semaphore:** Shows current count, waiting queue, history
- **Click on Robot:** Shows which resources it holds, what it's waiting for
- **Scenario Selector:** Choose classic problems (producer-consumer, etc.)
- **Speed Control:** Adjust simulation speed
- **Step Mode:** Execute one operation at a time
- **Inject Deadlock:** Button to demonstrate deadlock scenario
- **Reset:** Clear all locks and restart simulation

## Visual Element Mapping

| OS Concept | Visual Representation |
|------------|----------------------|
| Critical Section | Enclosed workstation with glowing boundary |
| Semaphore | Gate with digital counter display |
| Mutex | Single-permit gate (binary semaphore) |
| Process/Thread | Robot worker with ID badge |
| Wait (P) Operation | Robot approaches gate, counter decrements |
| Signal (V) Operation | Robot exits, counter increments |
| Blocked Process | Robot in waiting queue, pulsing red |
| Race Condition | Two robots colliding (error animation) |
| Deadlock | Robots frozen in circular wait pattern |

## In-Scene Text Overlays

1. **Near Semaphore Gate:** "Semaphores control how many can enter at once."
2. **Near Waiting Robot:** "This process is blocked, waiting for a permit."
3. **Inside Critical Section:** "Only permitted processes can access shared resources here."
4. **During Signal:** "Releasing the permit allows a waiting process to proceed."
5. **Near Mutex:** "A mutex is a binary semaphore: only one can enter."

## Animation Sequences

### Wait (P) Operation - Permit Available
1. Robot approaches gate
2. Counter decrements (3 → 2)
3. Gate opens with green flash
4. Robot enters critical section
5. Gate closes behind

### Wait (P) Operation - No Permit
1. Robot approaches gate
2. Counter shows 0, gate stays closed (red)
3. Robot moves to waiting queue
4. Robot pulses slowly while waiting

### Signal (V) Operation
1. Robot finishes work in critical section
2. Robot exits through gate
3. Counter increments (0 → 1)
4. First waiting robot receives permit
5. Waiting robot proceeds through gate

### Race Condition Demonstration
1. Two robots approach unprotected resource
2. Both try to modify simultaneously
3. Collision effect with error sparks
4. Data corruption indicator appears
5. Reset with "This is why we need synchronization" message

### Producer-Consumer Animation
1. Producer robot creates item, places in buffer
2. Buffer slot lights up
3. Consumer robot takes item from buffer
4. Empty slot indicator
5. Show blocking when buffer full/empty
