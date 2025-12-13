"""
02_processes_and_threads - Exercises

Complete these exercises to understand process and thread concepts.
"""

from dataclasses import dataclass
from enum import Enum
from typing import Optional


class ProcessState(Enum):
    NEW = "new"
    READY = "ready"
    RUNNING = "running"
    WAITING = "waiting"
    TERMINATED = "terminated"


@dataclass
class Process:
    pid: int
    name: str
    state: ProcessState
    priority: int = 5


# =============================================================================
# Exercise 1: Valid State Transitions
# =============================================================================

def is_valid_transition(current_state: ProcessState, next_state: ProcessState) -> bool:
    """
    Check if a process state transition is valid.
    
    Valid transitions:
    - NEW -> READY (process admitted to ready queue)
    - READY -> RUNNING (scheduler dispatches process)
    - RUNNING -> READY (preemption or yield)
    - RUNNING -> WAITING (process blocks for I/O)
    - RUNNING -> TERMINATED (process exits)
    - WAITING -> READY (I/O completes)
    
    Args:
        current_state: The current process state
        next_state: The proposed next state
        
    Returns:
        True if the transition is valid, False otherwise
        
    Examples:
        >>> is_valid_transition(ProcessState.NEW, ProcessState.READY)
        True
        >>> is_valid_transition(ProcessState.READY, ProcessState.TERMINATED)
        False
    """
    # TODO: Implement this function
    # Hint: Create a dictionary mapping each state to its valid next states
    pass


# =============================================================================
# Exercise 2: Process Scheduler (Round Robin)
# =============================================================================

def round_robin_schedule(
    processes: list[Process],
    time_quantum: int,
    burst_times: dict[int, int]
) -> list[tuple[int, int, int]]:
    """
    Simulate Round Robin scheduling.
    
    Args:
        processes: List of processes to schedule
        time_quantum: Time slice for each process
        burst_times: Dictionary mapping PID to CPU burst time needed
        
    Returns:
        List of (pid, start_time, end_time) tuples showing execution order
        
    Example:
        >>> p1 = Process(1, "P1", ProcessState.READY)
        >>> p2 = Process(2, "P2", ProcessState.READY)
        >>> bursts = {1: 5, 2: 3}
        >>> round_robin_schedule([p1, p2], 2, bursts)
        [(1, 0, 2), (2, 2, 4), (1, 4, 6), (2, 6, 7), (1, 7, 8)]
    """
    # TODO: Implement Round Robin scheduling
    # Hint: Use a queue, give each process up to time_quantum units
    # Continue until all processes complete their burst times
    pass


# =============================================================================
# Exercise 3: Fork Simulation
# =============================================================================

class ProcessTree:
    """A tree structure representing parent-child process relationships."""
    
    def __init__(self):
        self.processes: dict[int, Process] = {}
        self.parent_map: dict[int, Optional[int]] = {}
        self.next_pid = 1
    
    def create_initial_process(self, name: str) -> int:
        """Create the initial process (like init/systemd)."""
        pid = self.next_pid
        self.next_pid += 1
        self.processes[pid] = Process(pid, name, ProcessState.RUNNING)
        self.parent_map[pid] = None
        return pid
    
    def fork(self, parent_pid: int) -> Optional[int]:
        """
        Fork a process, creating a child.
        
        Args:
            parent_pid: PID of the parent process
            
        Returns:
            PID of the child process, or None if parent doesn't exist
            
        The child should:
        - Get a new unique PID
        - Have the same name as parent with "_child" suffix
        - Start in READY state
        - Be recorded in parent_map with parent_pid as its parent
        """
        # TODO: Implement fork
        pass
    
    def get_children(self, pid: int) -> list[int]:
        """
        Get all direct children of a process.
        
        Args:
            pid: The parent process ID
            
        Returns:
            List of child PIDs
        """
        # TODO: Implement this
        pass
    
    def get_ancestors(self, pid: int) -> list[int]:
        """
        Get all ancestors of a process (parent, grandparent, etc.).
        
        Args:
            pid: The process ID
            
        Returns:
            List of ancestor PIDs, starting with immediate parent
        """
        # TODO: Implement this
        pass


# =============================================================================
# Exercise 4: Context Switch Counter
# =============================================================================

def count_context_switches(execution_log: list[int]) -> int:
    """
    Count the number of context switches in an execution log.
    
    A context switch occurs when the CPU switches from one process to another.
    
    Args:
        execution_log: List of PIDs showing which process ran at each time unit
        
    Returns:
        Number of context switches
        
    Examples:
        >>> count_context_switches([1, 1, 1, 2, 2, 1, 1])
        2  # Switch from 1->2, then 2->1
        
        >>> count_context_switches([1, 2, 3, 1, 2, 3])
        5  # Every transition is a switch
    """
    # TODO: Implement this function
    pass


# =============================================================================
# Exercise 5: Thread vs Process Memory
# =============================================================================

@dataclass
class MemoryRegion:
    name: str
    shared: bool  # True if shared between threads, False if per-thread


def classify_memory_regions() -> dict[str, bool]:
    """
    Classify memory regions as shared or per-thread.
    
    In a multi-threaded process:
    - Some memory is shared between all threads
    - Some memory is private to each thread
    
    Returns:
        Dictionary mapping region name to whether it's shared
        
    Regions to classify:
    - "code" (text segment)
    - "global_variables" (data segment)
    - "heap"
    - "stack"
    - "registers"
    - "program_counter"
    
    Example:
        >>> regions = classify_memory_regions()
        >>> regions["heap"]
        True  # Heap is shared
        >>> regions["stack"]
        False  # Each thread has its own stack
    """
    # TODO: Return a dictionary with correct classifications
    # Hint: Think about what threads share vs what they need separately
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
    print("\nExercise 1: is_valid_transition")
    try:
        assert is_valid_transition(ProcessState.NEW, ProcessState.READY) is True
        assert is_valid_transition(ProcessState.READY, ProcessState.RUNNING) is True
        assert is_valid_transition(ProcessState.RUNNING, ProcessState.WAITING) is True
        assert is_valid_transition(ProcessState.WAITING, ProcessState.READY) is True
        assert is_valid_transition(ProcessState.RUNNING, ProcessState.TERMINATED) is True
        assert is_valid_transition(ProcessState.READY, ProcessState.TERMINATED) is False
        assert is_valid_transition(ProcessState.NEW, ProcessState.RUNNING) is False
        print("  PASSED")
    except (AssertionError, TypeError):
        print("  FAILED - Check your implementation")
    
    # Test Exercise 2
    print("\nExercise 2: round_robin_schedule")
    try:
        p1 = Process(1, "P1", ProcessState.READY)
        p2 = Process(2, "P2", ProcessState.READY)
        result = round_robin_schedule([p1, p2], 2, {1: 4, 2: 3})
        assert len(result) > 0
        assert result[0][0] == 1  # P1 runs first
        print("  PASSED")
    except (AssertionError, TypeError):
        print("  FAILED - Check your implementation")
    
    # Test Exercise 3
    print("\nExercise 3: ProcessTree fork")
    try:
        tree = ProcessTree()
        init_pid = tree.create_initial_process("init")
        child_pid = tree.fork(init_pid)
        assert child_pid is not None
        assert child_pid != init_pid
        assert tree.parent_map[child_pid] == init_pid
        
        children = tree.get_children(init_pid)
        assert child_pid in children
        
        ancestors = tree.get_ancestors(child_pid)
        assert init_pid in ancestors
        print("  PASSED")
    except (AssertionError, TypeError):
        print("  FAILED - Check your implementation")
    
    # Test Exercise 4
    print("\nExercise 4: count_context_switches")
    try:
        assert count_context_switches([1, 1, 1, 2, 2, 1, 1]) == 2
        assert count_context_switches([1, 2, 3, 1, 2, 3]) == 5
        assert count_context_switches([1, 1, 1, 1]) == 0
        assert count_context_switches([]) == 0
        print("  PASSED")
    except (AssertionError, TypeError):
        print("  FAILED - Check your implementation")
    
    # Test Exercise 5
    print("\nExercise 5: classify_memory_regions")
    try:
        regions = classify_memory_regions()
        assert regions["code"] is True  # Code is shared
        assert regions["heap"] is True  # Heap is shared
        assert regions["global_variables"] is True  # Globals are shared
        assert regions["stack"] is False  # Stack is per-thread
        assert regions["registers"] is False  # Registers are per-thread
        assert regions["program_counter"] is False  # PC is per-thread
        print("  PASSED")
    except (AssertionError, TypeError, KeyError):
        print("  FAILED - Check your implementation")
    
    print("\n" + "=" * 60)
    print("Test run complete!")
    print("=" * 60)


if __name__ == "__main__":
    run_tests()
