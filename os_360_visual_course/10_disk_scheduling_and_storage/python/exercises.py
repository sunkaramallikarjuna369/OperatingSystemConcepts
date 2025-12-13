"""
10_disk_scheduling_and_storage - Exercises

Complete these exercises to master disk scheduling concepts.
"""

from typing import Optional


# =============================================================================
# Exercise 1: FCFS Disk Scheduling
# =============================================================================

def fcfs_scheduling(queue: list[int], initial: int) -> tuple[list[int], int]:
    """
    Implement FCFS disk scheduling.
    
    Args:
        queue: List of cylinder requests
        initial: Initial head position
        
    Returns:
        Tuple of (service_order, total_seek_distance)
        
    Example:
        >>> fcfs_scheduling([98, 183, 37], 53)
        ([98, 183, 37], 45 + 85 + 146)  # = 276
    """
    # TODO: Implement FCFS scheduling
    pass


# =============================================================================
# Exercise 2: SSTF Disk Scheduling
# =============================================================================

def sstf_scheduling(queue: list[int], initial: int) -> tuple[list[int], int]:
    """
    Implement SSTF (Shortest Seek Time First) disk scheduling.
    
    Args:
        queue: List of cylinder requests
        initial: Initial head position
        
    Returns:
        Tuple of (service_order, total_seek_distance)
        
    Example:
        >>> sstf_scheduling([98, 183, 37], 53)
        ([37, 98, 183], 16 + 61 + 85)  # = 162
    """
    # TODO: Implement SSTF scheduling
    pass


# =============================================================================
# Exercise 3: SCAN Disk Scheduling
# =============================================================================

def scan_scheduling(
    queue: list[int],
    initial: int,
    max_cylinder: int,
    direction: int = 1
) -> tuple[list[int], int]:
    """
    Implement SCAN (Elevator) disk scheduling.
    
    Args:
        queue: List of cylinder requests
        initial: Initial head position
        max_cylinder: Maximum cylinder number
        direction: 1 for up, -1 for down
        
    Returns:
        Tuple of (service_order, total_seek_distance)
        
    Example:
        >>> scan_scheduling([98, 183, 37], 53, 200, 1)
        # Goes up to 183, then to 200, then down to 37
    """
    # TODO: Implement SCAN scheduling
    pass


# =============================================================================
# Exercise 4: Calculate Disk Access Time
# =============================================================================

def calculate_access_time(
    seek_distance: int,
    seek_rate: float,
    rpm: int,
    sector_size: int,
    transfer_rate: int
) -> float:
    """
    Calculate total disk access time.
    
    Access time = seek time + rotational latency + transfer time
    
    Args:
        seek_distance: Number of cylinders to seek
        seek_rate: Milliseconds per cylinder
        rpm: Disk rotations per minute
        sector_size: Size of sector in bytes
        transfer_rate: Transfer rate in bytes per second
        
    Returns:
        Total access time in milliseconds
        
    Example:
        >>> calculate_access_time(50, 0.1, 7200, 512, 100_000_000)
        # seek_time = 50 * 0.1 = 5ms
        # avg_rotational_latency = (60/7200)/2 * 1000 = 4.17ms
        # transfer_time = 512 / 100_000_000 * 1000 = 0.00512ms
        # total = ~9.18ms
    """
    # TODO: Implement access time calculation
    pass


# =============================================================================
# Exercise 5: LOOK Disk Scheduling
# =============================================================================

def look_scheduling(
    queue: list[int],
    initial: int,
    direction: int = 1
) -> tuple[list[int], int]:
    """
    Implement LOOK disk scheduling.
    
    Like SCAN but only goes as far as the last request in each direction.
    
    Args:
        queue: List of cylinder requests
        initial: Initial head position
        direction: 1 for up, -1 for down
        
    Returns:
        Tuple of (service_order, total_seek_distance)
    """
    # TODO: Implement LOOK scheduling
    pass


# =============================================================================
# Exercise 6: Compare Algorithms
# =============================================================================

def best_algorithm(queue: list[int], initial: int) -> str:
    """
    Determine which algorithm has the lowest seek distance.
    
    Args:
        queue: List of cylinder requests
        initial: Initial head position
        
    Returns:
        Name of best algorithm ("FCFS", "SSTF", or "LOOK")
        
    Example:
        >>> best_algorithm([98, 183, 37, 122, 14, 124, 65, 67], 53)
        "SSTF"  # or whichever has lowest seek
    """
    # TODO: Implement algorithm comparison
    pass


# =============================================================================
# Exercise 7: RAID Level Selection
# =============================================================================

def recommend_raid_level(
    priority: str,
    num_disks: int,
    budget_conscious: bool
) -> str:
    """
    Recommend a RAID level based on requirements.
    
    Args:
        priority: "performance", "reliability", or "balanced"
        num_disks: Number of available disks
        budget_conscious: Whether cost is a major factor
        
    Returns:
        Recommended RAID level as string ("RAID 0", "RAID 1", "RAID 5", "RAID 10")
        
    Guidelines:
        - RAID 0: Best performance, no redundancy (need 2+ disks)
        - RAID 1: Best reliability, 50% capacity (need 2+ disks)
        - RAID 5: Good balance, one disk fault tolerance (need 3+ disks)
        - RAID 10: Best of both, expensive (need 4+ disks)
        
    Example:
        >>> recommend_raid_level("performance", 2, True)
        "RAID 0"
        
        >>> recommend_raid_level("reliability", 4, False)
        "RAID 10"
    """
    # TODO: Implement RAID recommendation
    pass


# =============================================================================
# Test Suite
# =============================================================================

def run_tests() -> None:
    """Run all exercise tests."""
    print("=" * 60)
    print("Running Exercise Tests")
    print("=" * 60)
    
    queue = [98, 183, 37, 122, 14, 124, 65, 67]
    initial = 53
    
    # Test Exercise 1
    print("\nExercise 1: fcfs_scheduling")
    try:
        order, seek = fcfs_scheduling(queue, initial)
        assert order == queue
        assert seek == 640  # Known result for this queue
        print("  PASSED")
    except (AssertionError, TypeError):
        print("  FAILED - Check your implementation")
    
    # Test Exercise 2
    print("\nExercise 2: sstf_scheduling")
    try:
        order, seek = sstf_scheduling(queue, initial)
        assert seek < 640  # SSTF should be better than FCFS
        print("  PASSED")
    except (AssertionError, TypeError):
        print("  FAILED - Check your implementation")
    
    # Test Exercise 3
    print("\nExercise 3: scan_scheduling")
    try:
        order, seek = scan_scheduling(queue, initial, 200, 1)
        assert len(order) == len(queue)
        print("  PASSED")
    except (AssertionError, TypeError):
        print("  FAILED - Check your implementation")
    
    # Test Exercise 4
    print("\nExercise 4: calculate_access_time")
    try:
        time = calculate_access_time(50, 0.1, 7200, 512, 100_000_000)
        assert 8 < time < 12  # Should be around 9ms
        print("  PASSED")
    except (AssertionError, TypeError):
        print("  FAILED - Check your implementation")
    
    # Test Exercise 5
    print("\nExercise 5: look_scheduling")
    try:
        order, seek = look_scheduling(queue, initial, 1)
        assert len(order) == len(queue)
        print("  PASSED")
    except (AssertionError, TypeError):
        print("  FAILED - Check your implementation")
    
    # Test Exercise 6
    print("\nExercise 6: best_algorithm")
    try:
        best = best_algorithm(queue, initial)
        assert best in ["FCFS", "SSTF", "LOOK"]
        print("  PASSED")
    except (AssertionError, TypeError):
        print("  FAILED - Check your implementation")
    
    # Test Exercise 7
    print("\nExercise 7: recommend_raid_level")
    try:
        assert recommend_raid_level("performance", 2, True) == "RAID 0"
        assert recommend_raid_level("reliability", 2, False) == "RAID 1"
        assert recommend_raid_level("balanced", 3, True) == "RAID 5"
        print("  PASSED")
    except (AssertionError, TypeError):
        print("  FAILED - Check your implementation")
    
    print("\n" + "=" * 60)
    print("Test run complete!")
    print("=" * 60)


if __name__ == "__main__":
    run_tests()
