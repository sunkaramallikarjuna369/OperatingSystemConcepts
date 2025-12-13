"""
12_distributed_systems_and_networking - Exercises

Complete these exercises to master distributed systems concepts.
"""

from typing import Optional
from dataclasses import dataclass


# =============================================================================
# Exercise 1: Lamport Clock Implementation
# =============================================================================

class LamportClock:
    """
    Implement a Lamport logical clock.
    
    Rules:
    - Local event: increment clock
    - Send: increment clock, attach timestamp
    - Receive: clock = max(local, received) + 1
    """
    
    def __init__(self):
        self.time = 0
    
    def local_event(self) -> int:
        """
        Process a local event.
        
        Returns:
            New clock value
            
        Example:
            >>> clock = LamportClock()
            >>> clock.local_event()
            1
            >>> clock.local_event()
            2
        """
        # TODO: Implement local event
        pass
    
    def send_event(self) -> int:
        """
        Process a send event.
        
        Returns:
            Timestamp to attach to message
        """
        # TODO: Implement send event
        pass
    
    def receive_event(self, msg_timestamp: int) -> int:
        """
        Process a receive event.
        
        Args:
            msg_timestamp: Timestamp from received message
            
        Returns:
            New clock value
            
        Example:
            >>> clock = LamportClock()
            >>> clock.receive_event(5)
            6
        """
        # TODO: Implement receive event
        pass


# =============================================================================
# Exercise 2: Vector Clock Implementation
# =============================================================================

class VectorClock:
    """
    Implement a vector clock for N processes.
    
    Vector clocks can detect causality between events.
    """
    
    def __init__(self, process_id: int, num_processes: int):
        """
        Initialize vector clock.
        
        Args:
            process_id: ID of this process (0 to num_processes-1)
            num_processes: Total number of processes
        """
        self.process_id = process_id
        self.clock = [0] * num_processes
    
    def local_event(self) -> list[int]:
        """
        Process a local event.
        
        Returns:
            Current vector clock
        """
        # TODO: Implement local event
        pass
    
    def send_event(self) -> list[int]:
        """
        Process a send event.
        
        Returns:
            Vector clock to attach to message
        """
        # TODO: Implement send event
        pass
    
    def receive_event(self, msg_clock: list[int]) -> list[int]:
        """
        Process a receive event.
        
        Args:
            msg_clock: Vector clock from received message
            
        Returns:
            Updated vector clock
        """
        # TODO: Implement receive event
        pass
    
    def happened_before(self, other: list[int]) -> bool:
        """
        Check if this clock happened before another.
        
        Args:
            other: Another vector clock
            
        Returns:
            True if self happened before other
        """
        # TODO: Implement happened-before check
        pass


# =============================================================================
# Exercise 3: Leader Election (Bully Algorithm)
# =============================================================================

def bully_election(
    nodes: list[int],
    failed_nodes: set[int],
    initiator: int
) -> Optional[int]:
    """
    Simulate the bully election algorithm.
    
    Rules:
    - Node with highest ID wins
    - Only online nodes participate
    - Initiator starts by sending to higher-ID nodes
    
    Args:
        nodes: List of all node IDs
        failed_nodes: Set of failed node IDs
        initiator: Node ID that starts election
        
    Returns:
        ID of elected leader, or None if no nodes available
        
    Example:
        >>> bully_election([1, 2, 3, 4, 5], {5}, 2)
        4  # Node 5 is down, so 4 wins
    """
    # TODO: Implement bully election
    pass


# =============================================================================
# Exercise 4: Consistent Hashing
# =============================================================================

def consistent_hash(key: str, num_buckets: int) -> int:
    """
    Implement consistent hashing for distributed storage.
    
    Args:
        key: Key to hash
        num_buckets: Number of buckets/nodes
        
    Returns:
        Bucket number (0 to num_buckets-1)
        
    Example:
        >>> consistent_hash("user123", 5)
        2  # Some bucket between 0-4
    """
    # TODO: Implement consistent hashing
    pass


def get_replicas(key: str, num_buckets: int, replication_factor: int) -> list[int]:
    """
    Get replica locations for a key.
    
    Args:
        key: Key to replicate
        num_buckets: Number of buckets/nodes
        replication_factor: Number of replicas
        
    Returns:
        List of bucket numbers for replicas
        
    Example:
        >>> get_replicas("user123", 5, 3)
        [2, 3, 4]  # Primary + 2 replicas
    """
    # TODO: Implement replica selection
    pass


# =============================================================================
# Exercise 5: Two-Phase Commit
# =============================================================================

@dataclass
class Participant:
    node_id: str
    vote: Optional[bool] = None
    committed: bool = False


def two_phase_commit(participants: list[Participant]) -> bool:
    """
    Simulate two-phase commit protocol.
    
    Phase 1 (Prepare):
    - Coordinator asks all participants to vote
    - Participants vote YES or NO
    
    Phase 2 (Commit/Abort):
    - If all vote YES: commit
    - If any vote NO: abort
    
    Args:
        participants: List of participants with their votes set
        
    Returns:
        True if transaction committed, False if aborted
        
    Example:
        >>> p1 = Participant("node1", vote=True)
        >>> p2 = Participant("node2", vote=True)
        >>> two_phase_commit([p1, p2])
        True
        
        >>> p1 = Participant("node1", vote=True)
        >>> p2 = Participant("node2", vote=False)
        >>> two_phase_commit([p1, p2])
        False
    """
    # TODO: Implement two-phase commit
    pass


# =============================================================================
# Exercise 6: CAP Theorem Analysis
# =============================================================================

def analyze_cap(
    consistency: bool,
    availability: bool,
    partition_tolerance: bool
) -> str:
    """
    Analyze a system's CAP properties.
    
    CAP Theorem: A distributed system can only guarantee 2 of 3:
    - Consistency: All nodes see same data
    - Availability: Every request gets a response
    - Partition tolerance: System works despite network partitions
    
    Args:
        consistency: System guarantees consistency
        availability: System guarantees availability
        partition_tolerance: System tolerates partitions
        
    Returns:
        System type: "CP", "AP", "CA", or "Invalid"
        
    Example:
        >>> analyze_cap(True, False, True)
        "CP"  # Consistent + Partition tolerant
        
        >>> analyze_cap(True, True, True)
        "Invalid"  # Can't have all three
    """
    # TODO: Implement CAP analysis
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
    print("\nExercise 1: LamportClock")
    try:
        clock = LamportClock()
        assert clock.local_event() == 1
        assert clock.local_event() == 2
        assert clock.send_event() == 3
        assert clock.receive_event(10) == 11
        print("  PASSED")
    except (AssertionError, TypeError):
        print("  FAILED - Check your implementation")
    
    # Test Exercise 2
    print("\nExercise 2: VectorClock")
    try:
        vc = VectorClock(0, 3)
        vc.local_event()
        assert vc.clock[0] == 1
        vc.receive_event([0, 5, 0])
        assert vc.clock[1] == 5
        print("  PASSED")
    except (AssertionError, TypeError):
        print("  FAILED - Check your implementation")
    
    # Test Exercise 3
    print("\nExercise 3: bully_election")
    try:
        result = bully_election([1, 2, 3, 4, 5], {5}, 2)
        assert result == 4
        result = bully_election([1, 2, 3], set(), 1)
        assert result == 3
        print("  PASSED")
    except (AssertionError, TypeError):
        print("  FAILED - Check your implementation")
    
    # Test Exercise 4
    print("\nExercise 4: consistent_hash")
    try:
        bucket = consistent_hash("test_key", 5)
        assert 0 <= bucket < 5
        replicas = get_replicas("test_key", 5, 3)
        assert len(replicas) == 3
        print("  PASSED")
    except (AssertionError, TypeError):
        print("  FAILED - Check your implementation")
    
    # Test Exercise 5
    print("\nExercise 5: two_phase_commit")
    try:
        p1 = Participant("node1", vote=True)
        p2 = Participant("node2", vote=True)
        assert two_phase_commit([p1, p2]) is True
        
        p1 = Participant("node1", vote=True)
        p2 = Participant("node2", vote=False)
        assert two_phase_commit([p1, p2]) is False
        print("  PASSED")
    except (AssertionError, TypeError):
        print("  FAILED - Check your implementation")
    
    # Test Exercise 6
    print("\nExercise 6: analyze_cap")
    try:
        assert analyze_cap(True, False, True) == "CP"
        assert analyze_cap(False, True, True) == "AP"
        assert analyze_cap(True, True, False) == "CA"
        assert analyze_cap(True, True, True) == "Invalid"
        print("  PASSED")
    except (AssertionError, TypeError):
        print("  FAILED - Check your implementation")
    
    print("\n" + "=" * 60)
    print("Test run complete!")
    print("=" * 60)


if __name__ == "__main__":
    run_tests()
