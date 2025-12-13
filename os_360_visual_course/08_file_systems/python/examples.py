"""
08_file_systems - Python Examples

This module demonstrates file system concepts including directory
structures, inodes, and file allocation methods.
"""

from dataclasses import dataclass, field
from typing import Optional
import json
from datetime import datetime


@dataclass
class Inode:
    """Represents an inode (index node) in the file system."""
    inode_number: int
    file_type: str  # 'file', 'directory', 'symlink'
    permissions: str
    owner: str
    group: str
    size: int
    block_count: int
    blocks: list[int]
    link_count: int
    created: str
    modified: str
    accessed: str


@dataclass
class DirectoryEntry:
    """Represents an entry in a directory."""
    name: str
    inode_number: int


@dataclass
class FileSystemNode:
    """Represents a node in the file system tree."""
    name: str
    inode: Inode
    children: list['FileSystemNode'] = field(default_factory=list)
    parent: Optional['FileSystemNode'] = None
    
    def get_path(self) -> str:
        """Get the full path to this node."""
        if self.parent is None:
            return '/'
        
        path_parts = [self.name]
        current = self.parent
        while current and current.parent:
            path_parts.append(current.name)
            current = current.parent
        
        return '/' + '/'.join(reversed(path_parts))


class SimpleFileSystem:
    """
    A simple in-memory file system simulation.
    
    Demonstrates file system concepts including:
    - Directory hierarchy
    - Inodes and metadata
    - Block allocation
    """
    
    def __init__(self, total_blocks: int = 1024, block_size: int = 4096):
        self.total_blocks = total_blocks
        self.block_size = block_size
        self.free_blocks: list[int] = list(range(total_blocks))
        self.inodes: dict[int, Inode] = {}
        self.next_inode = 1
        
        # Create root directory
        self.root = self._create_directory('/', None)
        
        self.log: list[str] = []
    
    def _allocate_blocks(self, count: int) -> list[int]:
        """Allocate blocks for a file."""
        if len(self.free_blocks) < count:
            raise RuntimeError("Not enough free blocks")
        
        allocated = self.free_blocks[:count]
        self.free_blocks = self.free_blocks[count:]
        return allocated
    
    def _free_blocks(self, blocks: list[int]) -> None:
        """Free blocks back to the pool."""
        self.free_blocks.extend(blocks)
        self.free_blocks.sort()
    
    def _create_inode(self, file_type: str, size: int = 0) -> Inode:
        """Create a new inode."""
        inode_num = self.next_inode
        self.next_inode += 1
        
        block_count = (size + self.block_size - 1) // self.block_size if size > 0 else 0
        blocks = self._allocate_blocks(block_count) if block_count > 0 else []
        
        now = datetime.now().isoformat()
        
        inode = Inode(
            inode_number=inode_num,
            file_type=file_type,
            permissions='drwxr-xr-x' if file_type == 'directory' else '-rw-r--r--',
            owner='root',
            group='root',
            size=size if file_type != 'directory' else 4096,
            block_count=block_count,
            blocks=blocks,
            link_count=1,
            created=now,
            modified=now,
            accessed=now,
        )
        
        self.inodes[inode_num] = inode
        return inode
    
    def _create_directory(self, name: str, parent: Optional[FileSystemNode]) -> FileSystemNode:
        """Create a directory node."""
        inode = self._create_inode('directory')
        node = FileSystemNode(name=name, inode=inode, parent=parent)
        
        if parent:
            parent.children.append(node)
            self._log(f"Created directory: {node.get_path()}")
        
        return node
    
    def _log(self, message: str) -> None:
        self.log.append(message)
        print(f"  {message}")
    
    def mkdir(self, path: str) -> FileSystemNode:
        """Create a directory at the given path."""
        parts = [p for p in path.split('/') if p]
        current = self.root
        
        for part in parts[:-1]:
            found = None
            for child in current.children:
                if child.name == part:
                    found = child
                    break
            if not found:
                raise FileNotFoundError(f"Parent directory not found: {part}")
            current = found
        
        return self._create_directory(parts[-1], current)
    
    def create_file(self, path: str, size: int) -> FileSystemNode:
        """Create a file at the given path."""
        parts = [p for p in path.split('/') if p]
        current = self.root
        
        for part in parts[:-1]:
            found = None
            for child in current.children:
                if child.name == part:
                    found = child
                    break
            if not found:
                raise FileNotFoundError(f"Parent directory not found: {part}")
            current = found
        
        inode = self._create_inode('file', size)
        node = FileSystemNode(name=parts[-1], inode=inode, parent=current)
        current.children.append(node)
        
        self._log(f"Created file: {node.get_path()} (size={size}, blocks={inode.blocks})")
        return node
    
    def delete(self, path: str) -> None:
        """Delete a file or empty directory."""
        parts = [p for p in path.split('/') if p]
        current = self.root
        
        for part in parts[:-1]:
            found = None
            for child in current.children:
                if child.name == part:
                    found = child
                    break
            if not found:
                raise FileNotFoundError(f"Path not found: {part}")
            current = found
        
        target = None
        for child in current.children:
            if child.name == parts[-1]:
                target = child
                break
        
        if not target:
            raise FileNotFoundError(f"File not found: {parts[-1]}")
        
        if target.children:
            raise RuntimeError("Cannot delete non-empty directory")
        
        # Free blocks
        self._free_blocks(target.inode.blocks)
        
        # Remove from parent
        current.children.remove(target)
        
        # Remove inode
        del self.inodes[target.inode.inode_number]
        
        self._log(f"Deleted: {path}")
    
    def ls(self, path: str = '/') -> list[DirectoryEntry]:
        """List directory contents."""
        parts = [p for p in path.split('/') if p]
        current = self.root
        
        for part in parts:
            found = None
            for child in current.children:
                if child.name == part:
                    found = child
                    break
            if not found:
                raise FileNotFoundError(f"Directory not found: {part}")
            current = found
        
        return [
            DirectoryEntry(name=child.name, inode_number=child.inode.inode_number)
            for child in current.children
        ]
    
    def stat(self, path: str) -> Inode:
        """Get file/directory metadata."""
        parts = [p for p in path.split('/') if p]
        current = self.root
        
        if not parts:
            return current.inode
        
        for part in parts:
            found = None
            for child in current.children:
                if child.name == part:
                    found = child
                    break
            if not found:
                raise FileNotFoundError(f"Not found: {part}")
            current = found
        
        return current.inode
    
    def get_tree(self, node: Optional[FileSystemNode] = None, depth: int = 0) -> str:
        """Get a text representation of the file system tree."""
        if node is None:
            node = self.root
        
        result = "  " * depth + f"{'📁' if node.inode.file_type == 'directory' else '📄'} {node.name}\n"
        
        for child in node.children:
            result += self.get_tree(child, depth + 1)
        
        return result


def demonstrate_file_system() -> dict:
    """Demonstrate basic file system operations."""
    print("=" * 60)
    print("File System Demonstration")
    print("=" * 60)
    
    fs = SimpleFileSystem(total_blocks=256)
    
    print("\nCreating directory structure:")
    fs.mkdir('/home')
    fs.mkdir('/home/user')
    fs.mkdir('/etc')
    fs.mkdir('/var')
    fs.mkdir('/var/log')
    
    print("\nCreating files:")
    fs.create_file('/home/user/document.txt', 8192)
    fs.create_file('/home/user/photo.jpg', 102400)
    fs.create_file('/etc/passwd', 2048)
    fs.create_file('/var/log/system.log', 16384)
    
    print("\nFile system tree:")
    print(fs.get_tree())
    
    print("\nListing /home/user:")
    for entry in fs.ls('/home/user'):
        print(f"  {entry.name} (inode: {entry.inode_number})")
    
    print("\nFile metadata for /home/user/photo.jpg:")
    inode = fs.stat('/home/user/photo.jpg')
    print(f"  Size: {inode.size} bytes")
    print(f"  Blocks: {inode.blocks}")
    print(f"  Permissions: {inode.permissions}")
    
    return {
        "name": "file_system_demo",
        "tree": fs.get_tree(),
        "log": fs.log,
    }


def demonstrate_allocation_methods() -> dict:
    """Demonstrate different file allocation methods."""
    print("\n" + "=" * 60)
    print("File Allocation Methods")
    print("=" * 60)
    
    # Contiguous allocation
    print("\n1. Contiguous Allocation:")
    print("   File A: blocks 0-4 (5 blocks)")
    print("   File B: blocks 5-7 (3 blocks)")
    print("   Pros: Fast sequential access, simple")
    print("   Cons: External fragmentation, file growth difficult")
    
    # Linked allocation
    print("\n2. Linked Allocation:")
    print("   File A: 0 -> 5 -> 2 -> 8 -> 3 (linked list)")
    print("   Pros: No external fragmentation, easy growth")
    print("   Cons: Slow random access, pointer overhead")
    
    # Indexed allocation
    print("\n3. Indexed Allocation:")
    print("   File A index block: [0, 5, 2, 8, 3]")
    print("   Pros: Fast random access, no external fragmentation")
    print("   Cons: Index block overhead")
    
    return {
        "name": "allocation_methods",
        "methods": ["contiguous", "linked", "indexed"],
    }


def main() -> None:
    """Main entry point."""
    results = {}
    
    results["demo"] = demonstrate_file_system()
    results["allocation"] = demonstrate_allocation_methods()
    
    print("\n" + "=" * 60)
    print("Visualization JSON Output")
    print("=" * 60)
    
    viz_data = {
        "module": "08_file_systems",
        "title": "File Systems",
        "demonstrations": results,
    }
    
    print(json.dumps(viz_data, indent=2, default=str))


if __name__ == "__main__":
    main()
