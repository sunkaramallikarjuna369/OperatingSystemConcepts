# Visual Design: Memory Management - Paging and Segmentation

## 360° Environment Theme

**Theme:** Memory Architecture Hall / Data Center Floor

The scene shows two parallel walls: one representing logical address space (process view) and one representing physical memory (frames). Connection lines between them show the page table mappings. The environment has a clean, technical aesthetic with glowing data paths.

## Color Scheme

- **Page/Frame Tiles:** Color-coded by process (P1=blue, P2=green, P3=orange)
- **Free Frames:** Gray (#666666) with subtle pattern
- **Page Table:** Cyan (#00ffff) floating panel
- **Address Translation Path:** Yellow (#ffdd00) animated line
- **Segment Boundaries:** Purple (#aa44ff) dividers
- **Code Segment:** Blue (#4488ff)
- **Data Segment:** Green (#00ff88)
- **Stack Segment:** Orange (#ff8844)
- **Background:** Dark tech (#0a0a1a) with circuit patterns

## Camera Behavior

- **Initial Position:** Side view showing both memory walls
- **Orbit Controls:** Full 360° to see logical, physical, and mapping views
- **Zoom Range:** 5 units (close to single frame) to 40 units (full memory)
- **Focus Mode:** Click on page/frame to zoom and highlight mapping
- **Split View:** Toggle between paging and segmentation views

## Interaction Model

- **Address Input:** Enter logical address to see translation
- **Click Page:** Highlight corresponding frame and page table entry
- **Click Frame:** Show which page(s) map to it
- **Process Selector:** Show/hide pages for specific processes
- **Allocation Button:** Allocate new page and show mapping
- **Mode Toggle:** Switch between paging and segmentation views
- **Animation Speed:** Control translation animation speed

## Visual Element Mapping

| OS Concept | Visual Representation |
|------------|----------------------|
| Logical Address Space | Left wall of colored page tiles |
| Physical Memory | Right wall of frame tiles |
| Page | Colored tile with page number |
| Frame | Slot in physical memory wall |
| Page Table | Floating panel with entries |
| Page Table Entry | Row showing page→frame mapping |
| Address Translation | Animated path from logical to physical |
| Free Frame | Gray empty slot |
| Internal Fragmentation | Partially filled frame (striped) |
| Segment | Variable-sized colored region |

## In-Scene Text Overlays

1. **Near Logical Space:** "Logical addresses are what the program sees."
2. **Near Physical Memory:** "Physical memory is the actual RAM."
3. **Near Page Table:** "The page table maps pages to frames."
4. **During Translation:** "Page number finds the frame, offset stays the same."
5. **Near Free Frames:** "Free frames can be allocated to any process."
6. **Segmentation View:** "Segments group related data like code or stack."

## Animation Sequences

### Address Translation
1. Logical address appears at input
2. Address splits into page number and offset
3. Page number highlights in page table
4. Arrow follows to frame number
5. Frame highlights in physical memory
6. Offset added to get physical address
7. Final physical address displayed

### Page Allocation
1. Process requests new page
2. Free frame search animation
3. Free frame found and highlighted
4. Page table entry created (animated write)
5. Connection line drawn between page and frame
6. Page tile appears in logical space

### Page Fault (Preview for next module)
1. Access to unmapped page
2. Page table shows invalid entry
3. "Page Fault" indicator flashes
4. (Leads to virtual memory module)

### Segmentation View
1. Logical space reorganizes into segments
2. Code, data, stack segments separate
3. Each segment shows base and limit
4. Mapping lines connect to physical locations
5. Protection bits displayed per segment
