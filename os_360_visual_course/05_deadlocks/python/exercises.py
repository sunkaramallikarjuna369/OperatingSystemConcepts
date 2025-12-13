"""
05_deadlocks - Exercises

Complete these exercises to master deadlock concepts.
"""

from typing import Optional


# =============================================================================
# Exercise 1: Check Deadlock Conditions
# =============================================================================

def check_deadlock_conditions(
    mutual_exclusion: bool,
    hold_and_wait: bool,
    no_preemption: bool,
    circular_wait: bool
) -> bool:
    """
    Check if all four necessary conditions for deadlock are present.
    
    Deadlock can only occur if ALL four conditions hold simultaneously:
    1. Mutual Exclusion: Resources cannot be shared
    2. Hold and Wait: Processes hold resources while waiting for others
    3. No Preemption: Resources cannot be forcibly taken
    4. Circular Wait: Circular chain of processes waiting
    
    Args:
        mutual_exclusion: True if resources are non-sharable
        hold_and_wait: True if processes hold while waiting
        no_preemption: True if resources cannot be preempted
        circular_wait: True if circular wait exists
        
    Returns:
        True if deadlock is possible, False otherwise
        
    Examples:
        >>> check_deadlock_conditions(True, True, True, True)
        True
        >>> check_deadlock_conditions(True, True, True, False)
        False
    """
    # TODO: Implement this function
    pass


# =============================================================================
# Exercise 2: Detect Cycle in Wait-For Graph
# =============================================================================

def detect_cycle(wait_for: dict[str, list[str]]) -> Optional[list[str]]:
    """
    Detect a cycle in a wait-for graph.
    
    The wait-for graph shows which process is waiting for which other process.
    A cycle indicates deadlock.
    
    Args:
        wait_for: Dictionary mapping process to list of processes it waits for
        
    Returns:
        List of processes in the cycle if found, None otherwise
        
    Examples:
        >>> detect_cycle({"P1": ["P2"], "P2": ["P1"]})
        ["P1", "P2"]  # or ["P2", "P1"]
        
        >>> detect_cycle({"P1": ["P2"], "P2": ["P3"], "P3": []})
        None
    """
    # TODO: Implement cycle detection using DFS
    # Hint: Track visited nodes and nodes in current recursion stack
    pass


# =============================================================================
# Exercise 3: Banker's Algorithm Safety Check
# =============================================================================

def is_safe_state(
    available: dict[str, int],
    max_need: dict[str, dict[str, int]],
    allocated: dict[str, dict[str, int]]
) -> tuple[bool, list[str]]:
    """
    Implement the safety algorithm from Banker's Algorithm.
    
    Args:
        available: Currently available resources {resource: count}
        max_need: Maximum need per process {process: {resource: count}}
        allocated: Currently allocated per process {process: {resource: count}}
        
    Returns:
        Tuple of (is_safe, safe_sequence)
        - is_safe: True if state is safe
        - safe_sequence: Order in which processes can complete (empty if unsafe)
        
    Example:
        >>> available = {"A": 3, "B": 3}
        >>> max_need = {"P1": {"A": 4, "B": 2}, "P2": {"A": 2, "B": 2}}
        >>> allocated = {"P1": {"A": 1, "B": 1}, "P2": {"A": 2, "B": 1}}
        >>> is_safe_state(available, max_need, allocated)
        (True, ["P2", "P1"])  # P2 can finish first, then P1
    """
    # TODO: Implement the safety algorithm
    # Hint: Simulate processes finishing and releasing resources
    pass


# =============================================================================
# Exercise 4: Resource Request Validation
# =============================================================================

def can_grant_request(
    process: str,
    request: dict[str, int],
    available: dict[str, int],
    max_need: dict[str, dict[str, int]],
    allocated: dict[str, dict[str, int]]
) -> bool:
    """
    Determine if a resource request can be safely granted.
    
    A request can be granted if:
    1. Request does not exceed process's remaining need
    2. Request does not exceed available resources
    3. Granting the request would leave system in safe state
    
    Args:
        process: Process making the request
        request: Resources requested {resource: count}
        available: Currently available resources
        max_need: Maximum need per process
        allocated: Currently allocated per process
        
    Returns:
        True if request can be safely granted, False otherwise
    """
    # TODO: Implement request validation
    pass


# =============================================================================
# Exercise 5: Deadlock Recovery - Victim Selection
# =============================================================================

def select_victim(
    processes: list[str],
    allocated: dict[str, dict[str, int]],
    priorities: dict[str, int]
) -> str:
    """
    Select a victim process for deadlock recovery.
    
    Selection criteria (in order of importance):
    1. Lower priority processes are preferred victims
    2. Among equal priority, select process holding most resources
    
    Args:
        processes: List of processes in deadlock
        allocated: Resources allocated to each process
        priorities: Priority of each process (higher = more important)
        
    Returns:
        Process ID of selected victim
        
    Example:
        >>> processes = ["P1", "P2", "P3"]
        >>> allocated = {"P1": {"A": 2}, "P2": {"A": 3}, "P3": {"A": 1}}
        >>> priorities = {"P1": 5, "P2": 3, "P3": 3}
        >>> select_victim(processes, allocated, priorities)
        "P2"  # P2 and P3 have same priority, P2 holds more resources
    """
    # TODO: Implement victim selection
    pass


# =============================================================================
# Exercise 6: Resource Ordering for Prevention
# =============================================================================

def is_valid_resource_order(
    requests: list[tuple[str, list[str]]],
    resource_order: dict[str, int]
) -> bool:
    """
    Check if resource requests follow a total ordering (prevents circular wait).
    
    To prevent circular wait, processes must request resources in
    increasing order of their assigned numbers.
    
    Args:
        requests: List of (process, [resources requested in order])
        resource_order: Assigned order number for each resource
        
    Returns:
        True if all requests follow the ordering, False otherwise
        
    Example:
        >>> requests = [("P1", ["R1", "R2"]), ("P2", ["R1", "R3"])]
        >>> resource_order = {"R1": 1, "R2": 2, "R3": 3}
        >>> is_valid_resource_order(requests, resource_order)
        True  # All requests are in increasing order
        
        >>> requests = [("P1", ["R2", "R1"])]  # R2 before R1 violates order
        >>> is_valid_resource_order(requests, resource_order)
        False
    """
    # TODO: Implement ordering validation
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
    print("\nExercise 1: check_deadlock_conditions")
    try:
        assert check_deadlock_conditions(True, True, True, True) is True
        assert check_deadlock_conditions(True, True, True, False) is False
        assert check_deadlock_conditions(False, True, True, True) is False
        print("  PASSED")
    except (AssertionError, TypeError):
        print("  FAILED - Check your implementation")
    
    # Test Exercise 2
    print("\nExercise 2: detect_cycle")
    try:
        cycle = detect_cycle({"P1": ["P2"], "P2": ["P1"]})
        assert cycle is not None
        assert len(cycle) == 2
        
        no_cycle = detect_cycle({"P1": ["P2"], "P2": ["P3"], "P3": []})
        assert no_cycle is None
        print("  PASSED")
    except (AssertionError, TypeError):
        print("  FAILED - Check your implementation")
    
    # Test Exercise 3
    print("\nExercise 3: is_safe_state")
    try:
        available = {"A": 3, "B": 3}
        max_need = {"P1": {"A": 4, "B": 2}, "P2": {"A": 2, "B": 2}}
        allocated = {"P1": {"A": 1, "B": 1}, "P2": {"A": 2, "B": 1}}
        is_safe, sequence = is_safe_state(available, max_need, allocated)
        assert is_safe is True
        assert len(sequence) == 2
        print("  PASSED")
    except (AssertionError, TypeError):
        print("  FAILED - Check your implementation")
    
    # Test Exercise 4
    print("\nExercise 4: can_grant_request")
    try:
        available = {"A": 2}
        max_need = {"P1": {"A": 3}}
        allocated = {"P1": {"A": 1}}
        
        # Request within limits
        assert can_grant_request("P1", {"A": 1}, available, max_need, allocated) is True
        
        # Request exceeds available
        assert can_grant_request("P1", {"A": 3}, available, max_need, allocated) is False
        print("  PASSED")
    except (AssertionError, TypeError):
        print("  FAILED - Check your implementation")
    
    # Test Exercise 5
    print("\nExercise 5: select_victim")
    try:
        processes = ["P1", "P2", "P3"]
        allocated = {"P1": {"A": 2}, "P2": {"A": 3}, "P3": {"A": 1}}
        priorities = {"P1": 5, "P2": 3, "P3": 3}
        victim = select_victim(processes, allocated, priorities)
        assert victim == "P2"  # Lower priority, more resources
        print("  PASSED")
    except (AssertionError, TypeError):
        print("  FAILED - Check your implementation")
    
    # Test Exercise 6
    print("\nExercise 6: is_valid_resource_order")
    try:
        resource_order = {"R1": 1, "R2": 2, "R3": 3}
        
        valid = [("P1", ["R1", "R2"]), ("P2", ["R1", "R3"])]
        assert is_valid_resource_order(valid, resource_order) is True
        
        invalid = [("P1", ["R2", "R1"])]
        assert is_valid_resource_order(invalid, resource_order) is False
        print("  PASSED")
    except (AssertionError, TypeError):
        print("  FAILED - Check your implementation")
    
    print("\n" + "=" * 60)
    print("Test run complete!")
    print("=" * 60)


if __name__ == "__main__":
    run_tests()
