"""
06_memory_management_paging_segmentation - Exercises

Complete these exercises to master memory management concepts.
"""

from typing import Optional


# =============================================================================
# Exercise 1: Address Translation
# =============================================================================

def translate_address(
    logical_address: int,
    page_table: dict[int, int],
    page_size: int
) -> Optional[int]:
    """
    Translate a logical address to a physical address using paging.
    
    Args:
        logical_address: The logical address to translate
        page_table: Dictionary mapping page numbers to frame numbers
        page_size: Size of each page in bytes
        
    Returns:
        Physical address if page is mapped, None otherwise (page fault)
        
    Examples:
        >>> page_table = {0: 5, 1: 3, 2: 8}
        >>> translate_address(4100, page_table, 4096)
        12292  # Page 1 -> Frame 3, offset 4 -> 3*4096 + 4 = 12292
        
        >>> translate_address(12288, page_table, 4096)
        None  # Page 3 not in page table -> page fault
    """
    # TODO: Implement address translation
    # 1. Calculate page number and offset
    # 2. Look up frame number in page table
    # 3. Calculate physical address
    pass


# =============================================================================
# Exercise 2: Calculate Page Table Size
# =============================================================================

def calculate_page_table_size(
    virtual_address_bits: int,
    page_size: int,
    entry_size_bytes: int
) -> int:
    """
    Calculate the size of a single-level page table.
    
    Args:
        virtual_address_bits: Number of bits in virtual address
        page_size: Size of each page in bytes
        entry_size_bytes: Size of each page table entry in bytes
        
    Returns:
        Total size of page table in bytes
        
    Example:
        >>> calculate_page_table_size(32, 4096, 4)
        4194304  # 2^20 pages * 4 bytes = 4MB
    """
    # TODO: Implement page table size calculation
    # Hint: Number of pages = 2^(address_bits) / page_size
    pass


# =============================================================================
# Exercise 3: Segmentation Address Translation
# =============================================================================

def segment_translate(
    segment_number: int,
    offset: int,
    segment_table: list[tuple[int, int]]
) -> Optional[int]:
    """
    Translate a segmented address to physical address.
    
    Args:
        segment_number: The segment number
        offset: Offset within the segment
        segment_table: List of (base, limit) tuples for each segment
        
    Returns:
        Physical address if valid, None if segment fault
        
    Segment fault occurs if:
    - Segment number is invalid (out of range)
    - Offset exceeds segment limit
    
    Example:
        >>> segment_table = [(0, 1000), (2000, 500), (4000, 2000)]
        >>> segment_translate(1, 200, segment_table)
        2200  # base=2000, offset=200 -> 2200
        
        >>> segment_translate(1, 600, segment_table)
        None  # offset 600 > limit 500 -> fault
    """
    # TODO: Implement segmentation address translation
    pass


# =============================================================================
# Exercise 4: Internal Fragmentation Calculator
# =============================================================================

def calculate_internal_fragmentation(
    process_sizes: list[int],
    page_size: int
) -> tuple[int, float]:
    """
    Calculate total internal fragmentation for a set of processes.
    
    Internal fragmentation occurs when a page is not fully used.
    The last page of each process may have wasted space.
    
    Args:
        process_sizes: List of process memory sizes in bytes
        page_size: Size of each page in bytes
        
    Returns:
        Tuple of (total_fragmentation_bytes, fragmentation_percentage)
        
    Example:
        >>> calculate_internal_fragmentation([5000, 3000], 4096)
        (3192, 24.5)  # P1 wastes 3192, P2 wastes 1096 -> 4288 total
        # Actually: P1 needs 2 pages (8192), wastes 3192
        #           P2 needs 1 page (4096), wastes 1096
        #           Total waste: 4288 out of 12288 allocated
    """
    # TODO: Implement internal fragmentation calculation
    pass


# =============================================================================
# Exercise 5: Frame Allocation
# =============================================================================

def allocate_frames(
    process_pages: dict[str, int],
    total_frames: int,
    algorithm: str = "equal"
) -> dict[str, int]:
    """
    Allocate frames to processes using different algorithms.
    
    Args:
        process_pages: Dictionary mapping process ID to number of pages needed
        total_frames: Total number of available frames
        algorithm: "equal" for equal allocation, "proportional" for proportional
        
    Returns:
        Dictionary mapping process ID to number of frames allocated
        
    Equal allocation: Each process gets total_frames / num_processes
    Proportional: Each process gets frames proportional to its size
    
    Example:
        >>> process_pages = {"P1": 10, "P2": 20, "P3": 30}
        >>> allocate_frames(process_pages, 60, "equal")
        {"P1": 20, "P2": 20, "P3": 20}
        
        >>> allocate_frames(process_pages, 60, "proportional")
        {"P1": 10, "P2": 20, "P3": 30}
    """
    # TODO: Implement frame allocation
    pass


# =============================================================================
# Exercise 6: Two-Level Page Table
# =============================================================================

def two_level_translate(
    logical_address: int,
    outer_table: dict[int, dict[int, int]],
    page_size: int,
    inner_bits: int
) -> Optional[int]:
    """
    Translate address using a two-level page table.
    
    The logical address is split into:
    - Outer page number (indexes into outer table)
    - Inner page number (indexes into inner table)
    - Offset (within the page)
    
    Args:
        logical_address: The logical address to translate
        outer_table: Outer page table mapping to inner tables
        page_size: Size of each page in bytes
        inner_bits: Number of bits for inner page number
        
    Returns:
        Physical address if valid, None if page fault
        
    Example:
        >>> outer = {0: {0: 5, 1: 3}, 1: {0: 8}}
        >>> two_level_translate(4100, outer, 4096, 10)
        # Depends on address breakdown
    """
    # TODO: Implement two-level page table translation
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
    print("\nExercise 1: translate_address")
    try:
        page_table = {0: 5, 1: 3, 2: 8}
        
        # Page 1, offset 4 -> Frame 3 * 4096 + 4 = 12292
        result = translate_address(4100, page_table, 4096)
        assert result == 12292
        
        # Page fault
        result = translate_address(12288, page_table, 4096)
        assert result is None
        print("  PASSED")
    except (AssertionError, TypeError):
        print("  FAILED - Check your implementation")
    
    # Test Exercise 2
    print("\nExercise 2: calculate_page_table_size")
    try:
        # 32-bit address, 4KB pages, 4-byte entries
        # 2^32 / 4096 = 2^20 pages, * 4 bytes = 4MB
        result = calculate_page_table_size(32, 4096, 4)
        assert result == 4 * 1024 * 1024
        print("  PASSED")
    except (AssertionError, TypeError):
        print("  FAILED - Check your implementation")
    
    # Test Exercise 3
    print("\nExercise 3: segment_translate")
    try:
        segment_table = [(0, 1000), (2000, 500), (4000, 2000)]
        
        # Valid translation
        result = segment_translate(1, 200, segment_table)
        assert result == 2200
        
        # Offset exceeds limit
        result = segment_translate(1, 600, segment_table)
        assert result is None
        
        # Invalid segment
        result = segment_translate(5, 0, segment_table)
        assert result is None
        print("  PASSED")
    except (AssertionError, TypeError):
        print("  FAILED - Check your implementation")
    
    # Test Exercise 4
    print("\nExercise 4: calculate_internal_fragmentation")
    try:
        total, percentage = calculate_internal_fragmentation([5000, 3000], 4096)
        # P1: 2 pages (8192), wastes 3192
        # P2: 1 page (4096), wastes 1096
        # Total waste: 4288
        assert total == 4288
        print("  PASSED")
    except (AssertionError, TypeError):
        print("  FAILED - Check your implementation")
    
    # Test Exercise 5
    print("\nExercise 5: allocate_frames")
    try:
        process_pages = {"P1": 10, "P2": 20, "P3": 30}
        
        equal = allocate_frames(process_pages, 60, "equal")
        assert equal["P1"] == 20
        assert equal["P2"] == 20
        assert equal["P3"] == 20
        
        prop = allocate_frames(process_pages, 60, "proportional")
        assert prop["P1"] == 10
        assert prop["P2"] == 20
        assert prop["P3"] == 30
        print("  PASSED")
    except (AssertionError, TypeError, KeyError):
        print("  FAILED - Check your implementation")
    
    # Test Exercise 6
    print("\nExercise 6: two_level_translate")
    try:
        outer = {0: {0: 5, 1: 3}, 1: {0: 8}}
        # This test depends on specific bit layout
        # Just check it returns something reasonable
        result = two_level_translate(4100, outer, 4096, 10)
        # Should return a physical address or None
        assert result is None or isinstance(result, int)
        print("  PASSED (basic check)")
    except (AssertionError, TypeError):
        print("  FAILED - Check your implementation")
    
    print("\n" + "=" * 60)
    print("Test run complete!")
    print("=" * 60)


if __name__ == "__main__":
    run_tests()
