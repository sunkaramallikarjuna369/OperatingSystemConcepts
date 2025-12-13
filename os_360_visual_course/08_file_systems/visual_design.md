# Visual Design: File Systems

## 360° Environment Theme

**Theme:** Floating Directory Tree / Digital Forest

The scene shows a 3D tree structure representing the file system hierarchy. Directories are nodes that branch into subdirectories and files. Below the tree, a disk representation shows how files map to physical blocks.

## Color Scheme

- **Root Directory:** Gold (#ffdd00) glowing node
- **Subdirectories:** Blue (#4488ff) folder icons
- **Regular Files:** Green (#00ff88) document icons
- **Executable Files:** Orange (#ff8844) gear icons
- **Symbolic Links:** Purple (#aa44ff) with dashed connections
- **Disk Blocks:** Gray (#666688) tiles
- **Allocated Blocks:** Colored to match file
- **Free Blocks:** Dark gray (#333344)
- **Background:** Dark blue (#0a0a20) with subtle grid

## Camera Behavior

- **Initial Position:** Angled view showing tree depth
- **Orbit Controls:** Full 360° around the tree
- **Zoom Range:** 3 units (single file) to 50 units (full tree)
- **Focus Mode:** Click node to center and zoom
- **Expand/Collapse:** Click directories to show/hide contents

## Interaction Model

- **Click Directory:** Expand/collapse contents
- **Click File:** Show inode information
- **Hover:** Highlight path from root
- **Create File Button:** Add new file to selected directory
- **Delete Button:** Remove selected file/directory
- **Show Blocks:** Toggle disk block visualization
- **Path Display:** Show current path in breadcrumb format

## Visual Element Mapping

| OS Concept | Visual Representation |
|------------|----------------------|
| Root Directory | Gold sphere at top of tree |
| Subdirectory | Blue folder-shaped node |
| Regular File | Green document-shaped node |
| Directory Entry | Connection line with name label |
| Inode | Info panel showing metadata |
| Disk Block | Tile on disk surface below |
| Block Pointer | Line from file to disk block |
| Free Space | Dark empty blocks on disk |
| Hard Link | Multiple lines to same inode |
| Symbolic Link | Dashed purple line to target |

## In-Scene Text Overlays

1. **Near Root:** "The root directory is the starting point of the file system."
2. **Near Directory:** "Directories contain files and other directories."
3. **Near File:** "Files store data in disk blocks."
4. **Near Inode Panel:** "The inode stores file metadata like size and permissions."
5. **Near Disk:** "Files are stored in blocks on the disk."
6. **Near Free Space:** "Free blocks can be allocated to new files."

## Animation Sequences

### File Creation
1. User selects parent directory
2. New file node appears (small, growing)
3. Directory entry created (line extends)
4. Inode allocated (info panel flashes)
5. Disk blocks allocated (blocks light up)
6. Connection lines drawn to blocks

### File Read
1. File node selected
2. Inode accessed (panel highlights)
3. Block pointers followed (lines pulse)
4. Disk blocks accessed (blocks glow in sequence)
5. Data "flows" up connection lines

### File Delete
1. File node selected
2. Directory entry removed (line fades)
3. Inode reference count decremented
4. If count = 0: blocks freed (blocks dim)
5. File node fades and disappears

### Directory Traversal
1. Path entered or clicked
2. Each component highlights in sequence
3. Camera follows path through tree
4. Final destination zooms into view
