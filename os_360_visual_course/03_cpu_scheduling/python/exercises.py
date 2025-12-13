"""
03_cpu_scheduling - Exercises

Complete these exercises to master CPU scheduling algorithms.
"""

from dataclasses import dataclass
from typing import Optional


@dataclass
class Process:
    pid: int
    name: str
    arrival_time: int
    burst_time: int
    priority: int = 5
    remaining_time: int = 0
    
    def __post_init__(self):
        self.remaining_time = self.burst_time


# =============================================================================
# Exercise 1: Calculate Waiting Time
# =============================================================================

def calculate_waiting_time(
    processes: list[Process],
    completion_times: dict[int, int]
) -> dict[int, int]:
    """
    Calculate waiting time for each process.
    
    Waiting Time = Turnaround Time - Burst Time
    Turnaround Time = Completion Time - Arrival Time
    
    Args:
        processes: List of processes
        completion_times: Dictionary mapping PID to completion time
        
    Returns:
        Dictionary mapping PID to waiting time
        
    Example:
        >>> p1 = Process(1, "P1", arrival_time=0, burst_time=5)
        >>> p2 = Process(2, "P2", arrival_time=2, burst_time=3)
        >>> completions = {1: 5, 2: 8}
        >>> calculate_waiting_time([p1, p2], completions)
        {1: 0, 2: 3}  # P1: (5-0)-5=0, P2: (8-2)-3=3
    """
    # TODO: Implement this function
    pass


# =============================================================================
# Exercise 2: FCFS Scheduling
# =============================================================================

def fcfs_schedule(processes: list[Process]) -> list[tuple[int, int, int]]:
    """
    Implement First-Come, First-Served scheduling.
    
    Args:
        processes: List of processes (may not be sorted by arrival)
        
    Returns:
        List of (pid, start_time, end_time) tuples in execution order
        
    Example:
        >>> p1 = Process(1, "P1", arrival_time=0, burst_time=4)
        >>> p2 = Process(2, "P2", arrival_time=1, burst_time=3)
        >>> p3 = Process(3, "P3", arrival_time=2, burst_time=2)
        >>> fcfs_schedule([p1, p2, p3])
        [(1, 0, 4), (2, 4, 7), (3, 7, 9)]
    """
    # TODO: Implement FCFS scheduling
    # Hint: Sort by arrival time, then execute in order
    pass


# =============================================================================
# Exercise 3: SJF Scheduling (Non-preemptive)
# =============================================================================

def sjf_schedule(processes: list[Process]) -> list[tuple[int, int, int]]:
    """
    Implement Shortest Job First (non-preemptive) scheduling.
    
    At each scheduling decision point, select the process with
    the shortest burst time among those that have arrived.
    
    Args:
        processes: List of processes
        
    Returns:
        List of (pid, start_time, end_time) tuples in execution order
        
    Example:
        >>> p1 = Process(1, "P1", arrival_time=0, burst_time=6)
        >>> p2 = Process(2, "P2", arrival_time=1, burst_time=2)
        >>> p3 = Process(3, "P3", arrival_time=2, burst_time=4)
        >>> sjf_schedule([p1, p2, p3])
        [(1, 0, 6), (2, 6, 8), (3, 8, 12)]
        # P1 starts first (only one available at t=0)
        # At t=6, P2 and P3 available, P2 is shorter
    """
    # TODO: Implement SJF scheduling
    pass


# =============================================================================
# Exercise 4: Round Robin Scheduling
# =============================================================================

def round_robin_schedule(
    processes: list[Process],
    time_quantum: int
) -> list[tuple[int, int, int]]:
    """
    Implement Round Robin scheduling.
    
    Each process runs for at most time_quantum units before being
    preempted and moved to the back of the ready queue.
    
    Args:
        processes: List of processes
        time_quantum: Maximum time slice per process
        
    Returns:
        List of (pid, start_time, end_time) tuples showing each execution slice
        
    Example:
        >>> p1 = Process(1, "P1", arrival_time=0, burst_time=5)
        >>> p2 = Process(2, "P2", arrival_time=0, burst_time=3)
        >>> round_robin_schedule([p1, p2], time_quantum=2)
        [(1, 0, 2), (2, 2, 4), (1, 4, 6), (2, 6, 7), (1, 7, 8)]
    """
    # TODO: Implement Round Robin scheduling
    # Hint: Use a queue (collections.deque), track remaining time
    pass


# =============================================================================
# Exercise 5: Calculate Average Metrics
# =============================================================================

def calculate_average_metrics(
    processes: list[Process],
    schedule: list[tuple[int, int, int]]
) -> dict[str, float]:
    """
    Calculate average waiting time and turnaround time from a schedule.
    
    Args:
        processes: Original list of processes
        schedule: List of (pid, start_time, end_time) tuples
        
    Returns:
        Dictionary with 'avg_waiting_time' and 'avg_turnaround_time'
        
    Notes:
        - For Round Robin, a process may appear multiple times in schedule
        - Completion time is the end_time of the last occurrence
        - Turnaround = Completion - Arrival
        - Waiting = Turnaround - Burst
    """
    # TODO: Implement metric calculation
    pass


# =============================================================================
# Exercise 6: Compare Algorithms
# =============================================================================

def compare_algorithms(processes: list[Process]) -> dict[str, dict[str, float]]:
    """
    Run FCFS, SJF, and Round Robin (quantum=2) on the same processes
    and compare their average waiting times.
    
    Args:
        processes: List of processes
        
    Returns:
        Dictionary mapping algorithm name to its metrics
        
    Example output:
        {
            "FCFS": {"avg_waiting_time": 5.0, "avg_turnaround_time": 8.0},
            "SJF": {"avg_waiting_time": 3.5, "avg_turnaround_time": 6.5},
            "RR": {"avg_waiting_time": 4.2, "avg_turnaround_time": 7.2}
        }
    """
    # TODO: Implement algorithm comparison
    # Hint: Use the functions you implemented above
    pass


# =============================================================================
# Exercise 7: Convoy Effect Detection
# =============================================================================

def detect_convoy_effect(
    processes: list[Process],
    schedule: list[tuple[int, int, int]]
) -> bool:
    """
    Detect if a convoy effect occurred in the schedule.
    
    Convoy effect: Short processes wait behind a long process,
    causing high average waiting time.
    
    Heuristic: Convoy effect likely if:
    - A process with burst_time > 2 * average_burst runs first
    - AND average waiting time > average burst time
    
    Args:
        processes: List of processes
        schedule: Execution schedule
        
    Returns:
        True if convoy effect detected, False otherwise
    """
    # TODO: Implement convoy effect detection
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
    print("\nExercise 1: calculate_waiting_time")
    try:
        p1 = Process(1, "P1", arrival_time=0, burst_time=5)
        p2 = Process(2, "P2", arrival_time=2, burst_time=3)
        completions = {1: 5, 2: 8}
        result = calculate_waiting_time([p1, p2], completions)
        assert result[1] == 0  # P1 waits 0
        assert result[2] == 3  # P2 waits 3
        print("  PASSED")
    except (AssertionError, TypeError, KeyError):
        print("  FAILED - Check your implementation")
    
    # Test Exercise 2
    print("\nExercise 2: fcfs_schedule")
    try:
        p1 = Process(1, "P1", arrival_time=0, burst_time=4)
        p2 = Process(2, "P2", arrival_time=1, burst_time=3)
        p3 = Process(3, "P3", arrival_time=2, burst_time=2)
        result = fcfs_schedule([p1, p2, p3])
        assert result[0] == (1, 0, 4)
        assert result[1] == (2, 4, 7)
        assert result[2] == (3, 7, 9)
        print("  PASSED")
    except (AssertionError, TypeError, IndexError):
        print("  FAILED - Check your implementation")
    
    # Test Exercise 3
    print("\nExercise 3: sjf_schedule")
    try:
        p1 = Process(1, "P1", arrival_time=0, burst_time=6)
        p2 = Process(2, "P2", arrival_time=1, burst_time=2)
        p3 = Process(3, "P3", arrival_time=2, burst_time=4)
        result = sjf_schedule([p1, p2, p3])
        # P1 runs first (only available at t=0)
        assert result[0][0] == 1
        # After P1, P2 is shortest
        assert result[1][0] == 2
        print("  PASSED")
    except (AssertionError, TypeError, IndexError):
        print("  FAILED - Check your implementation")
    
    # Test Exercise 4
    print("\nExercise 4: round_robin_schedule")
    try:
        p1 = Process(1, "P1", arrival_time=0, burst_time=5)
        p2 = Process(2, "P2", arrival_time=0, burst_time=3)
        result = round_robin_schedule([p1, p2], time_quantum=2)
        assert len(result) == 5  # P1 runs 3 times, P2 runs 2 times
        assert result[0] == (1, 0, 2)  # P1 first slice
        assert result[1] == (2, 2, 4)  # P2 first slice
        print("  PASSED")
    except (AssertionError, TypeError, IndexError):
        print("  FAILED - Check your implementation")
    
    # Test Exercise 5
    print("\nExercise 5: calculate_average_metrics")
    try:
        p1 = Process(1, "P1", arrival_time=0, burst_time=4)
        p2 = Process(2, "P2", arrival_time=0, burst_time=3)
        schedule = [(1, 0, 4), (2, 4, 7)]
        result = calculate_average_metrics([p1, p2], schedule)
        assert "avg_waiting_time" in result
        assert "avg_turnaround_time" in result
        # P1: TAT=4, Wait=0; P2: TAT=7, Wait=4
        assert result["avg_turnaround_time"] == 5.5
        assert result["avg_waiting_time"] == 2.0
        print("  PASSED")
    except (AssertionError, TypeError, KeyError):
        print("  FAILED - Check your implementation")
    
    # Test Exercise 6
    print("\nExercise 6: compare_algorithms")
    try:
        processes = [
            Process(1, "P1", arrival_time=0, burst_time=6),
            Process(2, "P2", arrival_time=1, burst_time=2),
            Process(3, "P3", arrival_time=2, burst_time=4),
        ]
        result = compare_algorithms(processes)
        assert "FCFS" in result
        assert "SJF" in result
        assert "RR" in result
        print("  PASSED")
    except (AssertionError, TypeError, KeyError):
        print("  FAILED - Check your implementation")
    
    # Test Exercise 7
    print("\nExercise 7: detect_convoy_effect")
    try:
        # Convoy effect scenario: long process first
        p1 = Process(1, "P1", arrival_time=0, burst_time=20)
        p2 = Process(2, "P2", arrival_time=1, burst_time=2)
        p3 = Process(3, "P3", arrival_time=2, burst_time=2)
        schedule = [(1, 0, 20), (2, 20, 22), (3, 22, 24)]
        result = detect_convoy_effect([p1, p2, p3], schedule)
        assert result is True
        print("  PASSED")
    except (AssertionError, TypeError):
        print("  FAILED - Check your implementation")
    
    print("\n" + "=" * 60)
    print("Test run complete!")
    print("=" * 60)


if __name__ == "__main__":
    run_tests()
