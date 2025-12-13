"""
08_file_systems - Exercises

Complete these exercises to master file system concepts.
"""

from typing import Optional
from dataclasses import dataclass


# =============================================================================
# Exercise 1: Parse File Path
# =============================================================================

def parse_path(path: str) -> list[str]:
    """
    Parse a file path into its components.
    
    Args:
        path: Absolute path string (e.g., "/home/user/file.txt")
        
    Returns:
        List of path components (excluding empty strings)
        
    Examples:
        >>> parse_path("/home/user/file.txt")
        ["home", "user", "file.txt"]
        
        >>> parse_path("/")
        []
        
        >>> parse_path("/home//user/")
        ["home", "user"]
    """
    # TODO: Implement path parsing
    pass


# =============================================================================
# Exercise 2: Calculate Blocks Needed
# =============================================================================

def blocks_needed(file_size: int, block_size: int) -> int:
    """
    Calculate the number of blocks needed to store a file.
    
    Args:
        file_size: Size of the file in bytes
        block_size: Size of each block in bytes
        
    Returns:
        Number of blocks needed (always at least 1 for non-empty files)
        
    Examples:
        >>> blocks_needed(4096, 4096)
        1
        
        >>> blocks_needed(4097, 4096)
        2
        
        >>> blocks_needed(0, 4096)
        0
    """
    # TODO: Implement block calculation
    pass


# =============================================================================
# Exercise 3: Contiguous Allocation Check
# =============================================================================

def can_allocate_contiguous(
    free_blocks: list[tuple[int, int]],
    size_needed: int
) -> Optional[int]:
    """
    Check if a file can be allocated contiguously.
    
    Args:
        free_blocks: List of (start, length) tuples representing free regions
        size_needed: Number of contiguous blocks needed
        
    Returns:
        Starting block number if allocation possible, None otherwise
        
    Example:
        >>> free_blocks = [(0, 5), (10, 3), (20, 10)]
        >>> can_allocate_contiguous(free_blocks, 4)
        0  # First region has 5 blocks, can fit 4
        
        >>> can_allocate_contiguous(free_blocks, 8)
        20  # Only third region is large enough
        
        >>> can_allocate_contiguous(free_blocks, 15)
        None  # No region large enough
    """
    # TODO: Implement contiguous allocation check
    pass


# =============================================================================
# Exercise 4: Directory Entry Lookup
# =============================================================================

@dataclass
class DirEntry:
    name: str
    inode: int
    is_directory: bool


def lookup_path(
    root_entries: list[DirEntry],
    get_entries: callable,  # (inode) -> list[DirEntry]
    path: str
) -> Optional[int]:
    """
    Look up a path and return its inode number.
    
    Args:
        root_entries: Entries in the root directory
        get_entries: Function that returns entries for a directory inode
        path: Path to look up (e.g., "/home/user/file.txt")
        
    Returns:
        Inode number if found, None otherwise
        
    Example:
        >>> root = [DirEntry("home", 2, True), DirEntry("etc", 3, True)]
        >>> def get_entries(inode):
        ...     if inode == 2:
        ...         return [DirEntry("user", 4, True)]
        ...     if inode == 4:
        ...         return [DirEntry("file.txt", 5, False)]
        ...     return []
        >>> lookup_path(root, get_entries, "/home/user/file.txt")
        5
    """
    # TODO: Implement path lookup
    pass


# =============================================================================
# Exercise 5: Calculate Internal Fragmentation
# =============================================================================

def internal_fragmentation(file_sizes: list[int], block_size: int) -> int:
    """
    Calculate total internal fragmentation for a set of files.
    
    Internal fragmentation is the wasted space in the last block of each file.
    
    Args:
        file_sizes: List of file sizes in bytes
        block_size: Size of each block in bytes
        
    Returns:
        Total wasted space in bytes
        
    Example:
        >>> internal_fragmentation([5000, 3000], 4096)
        3192  # File 1: 4096-904=3192 wasted, File 2: 4096-3000=1096 wasted
        # Wait, let me recalculate:
        # File 1 (5000 bytes): needs 2 blocks (8192), wastes 8192-5000=3192
        # File 2 (3000 bytes): needs 1 block (4096), wastes 4096-3000=1096
        # Total: 4288
    """
    # TODO: Implement internal fragmentation calculation
    pass


# =============================================================================
# Exercise 6: FAT (File Allocation Table) Traversal
# =============================================================================

def get_file_blocks_fat(fat: list[int], start_block: int) -> list[int]:
    """
    Get all blocks of a file using FAT (File Allocation Table).
    
    In FAT, each entry points to the next block. -1 indicates end of file.
    
    Args:
        fat: File Allocation Table (index = block number, value = next block)
        start_block: First block of the file
        
    Returns:
        List of all block numbers in order
        
    Example:
        >>> fat = [-1, 4, -1, 1, 3, -1]  # Block 0 and 2 are standalone
        >>> get_file_blocks_fat(fat, 5)
        [5]  # Single block file
        
        >>> get_file_blocks_fat(fat, 0)
        [0]  # Single block file
        
        >>> # File starting at block 4: 4 -> 3 -> 1 -> -1
        >>> get_file_blocks_fat(fat, 4)
        [4, 3, 1]
    """
    # TODO: Implement FAT traversal
    pass


# =============================================================================
# Exercise 7: Indexed Allocation - Get Block
# =============================================================================

def get_block_indexed(
    index_block: list[int],
    logical_block: int,
    indirect_blocks: Optional[dict[int, list[int]]] = None
) -> Optional[int]:
    """
    Get physical block number using indexed allocation.
    
    For simplicity, assume:
    - First 10 entries are direct pointers
    - Entry 10 is single indirect pointer
    - Entry 11 is double indirect pointer (not implemented here)
    
    Args:
        index_block: The file's index block (inode block pointers)
        logical_block: Logical block number to look up
        indirect_blocks: Dictionary mapping block number to its contents
        
    Returns:
        Physical block number, or None if not allocated
        
    Example:
        >>> index = [100, 101, 102, 103, -1, -1, -1, -1, -1, -1, 200, -1]
        >>> indirect = {200: [104, 105, 106]}
        >>> get_block_indexed(index, 2, indirect)
        102  # Direct pointer
        
        >>> get_block_indexed(index, 11, indirect)
        105  # Through indirect block (11 - 10 = 1, so index 1 in indirect)
    """
    # TODO: Implement indexed allocation lookup
    pass


# =============================================================================
# Test Suite
# =============================================================================

def run_tests() -> None:
    """Run all exercise tests."""
    print("=" * 60)
    print("Running Exercise Tests")
    print("=" * 60)
    
    # Test Exercise 1
    print("\nExercise 1: parse_path")
    try:
        assert parse_path("/home/user/file.txt") == ["home", "user", "file.txt"]
        assert parse_path("/") == []
        assert parse_path("/home//user/") == ["home", "user"]
        print("  PASSED")
    except (AssertionError, TypeError):
        print("  FAILED - Check your implementation")
    
    # Test Exercise 2
    print("\nExercise 2: blocks_needed")
    try:
        assert blocks_needed(4096, 4096) == 1
        assert blocks_needed(4097, 4096) == 2
        assert blocks_needed(0, 4096) == 0
        assert blocks_needed(8192, 4096) == 2
        print("  PASSED")
    except (AssertionError, TypeError):
        print("  FAILED - Check your implementation")
    
    # Test Exercise 3
    print("\nExercise 3: can_allocate_contiguous")
    try:
        free_blocks = [(0, 5), (10, 3), (20, 10)]
        assert can_allocate_contiguous(free_blocks, 4) == 0
        assert can_allocate_contiguous(free_blocks, 8) == 20
        assert can_allocate_contiguous(free_blocks, 15) is None
        print("  PASSED")
    except (AssertionError, TypeError):
        print("  FAILED - Check your implementation")
    
    # Test Exercise 4
    print("\nExercise 4: lookup_path")
    try:
        root = [DirEntry("home", 2, True), DirEntry("etc", 3, True)]
        def get_entries(inode):
            if inode == 2:
                return [DirEntry("user", 4, True)]
            if inode == 4:
                return [DirEntry("file.txt", 5, False)]
            return []
        
        assert lookup_path(root, get_entries, "/home/user/file.txt") == 5
        assert lookup_path(root, get_entries, "/home") == 2
        assert lookup_path(root, get_entries, "/nonexistent") is None
        print("  PASSED")
    except (AssertionError, TypeError):
        print("  FAILED - Check your implementation")
    
    # Test Exercise 5
    print("\nExercise 5: internal_fragmentation")
    try:
        result = internal_fragmentation([5000, 3000], 4096)
        # File 1: 2 blocks, wastes 8192-5000=3192
        # File 2: 1 block, wastes 4096-3000=1096
        # Total: 4288
        assert result == 4288
        print("  PASSED")
    except (AssertionError, TypeError):
        print("  FAILED - Check your implementation")
    
    # Test Exercise 6
    print("\nExercise 6: get_file_blocks_fat")
    try:
        fat = [-1, 4, -1, 1, 3, -1]
        assert get_file_blocks_fat(fat, 5) == [5]
        assert get_file_blocks_fat(fat, 4) == [4, 3, 1]
        print("  PASSED")
    except (AssertionError, TypeError):
        print("  FAILED - Check your implementation")
    
    # Test Exercise 7
    print("\nExercise 7: get_block_indexed")
    try:
        index = [100, 101, 102, 103, -1, -1, -1, -1, -1, -1, 200, -1]
        indirect = {200: [104, 105, 106]}
        assert get_block_indexed(index, 2, indirect) == 102
        assert get_block_indexed(index, 11, indirect) == 105
        assert get_block_indexed(index, 4, indirect) is None  # -1 means not allocated
        print("  PASSED")
    except (AssertionError, TypeError):
        print("  FAILED - Check your implementation")
    
    print("\n" + "=" * 60)
    print("Test run complete!")
    print("=" * 60)


if __name__ == "__main__":
    run_tests()
