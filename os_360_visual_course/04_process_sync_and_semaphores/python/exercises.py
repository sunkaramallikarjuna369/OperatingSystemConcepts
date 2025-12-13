"""
04_process_sync_and_semaphores - Exercises

Complete these exercises to master synchronization concepts.
"""

from threading import Semaphore, Lock
from typing import Optional


# =============================================================================
# Exercise 1: Implement a Counting Semaphore
# =============================================================================

class CountingSemaphore:
    """
    Implement a counting semaphore from scratch using only a lock.
    
    A counting semaphore maintains a count and supports:
    - wait(): Decrement count, block if count would go negative
    - signal(): Increment count, wake up a waiting thread if any
    
    For this exercise, implement a simplified version that doesn't
    actually block (just returns False if would block).
    """
    
    def __init__(self, initial_count: int):
        """Initialize semaphore with given count."""
        self.count = initial_count
        self.lock = Lock()
    
    def wait(self) -> bool:
        """
        Try to acquire the semaphore.
        
        Returns:
            True if acquired (count was > 0)
            False if would block (count was 0)
        """
        # TODO: Implement this
        pass
    
    def signal(self) -> None:
        """Release the semaphore (increment count)."""
        # TODO: Implement this
        pass
    
    def get_count(self) -> int:
        """Return current count (for testing)."""
        # TODO: Implement this
        pass


# =============================================================================
# Exercise 2: Bounded Buffer
# =============================================================================

class BoundedBuffer:
    """
    Implement a thread-safe bounded buffer.
    
    The buffer has a fixed capacity. Producers add items,
    consumers remove items. Operations should block appropriately:
    - put() blocks when buffer is full
    - get() blocks when buffer is empty
    
    For this exercise, return False instead of blocking.
    """
    
    def __init__(self, capacity: int):
        """Initialize buffer with given capacity."""
        self.capacity = capacity
        self.buffer: list = []
        self.lock = Lock()
    
    def put(self, item) -> bool:
        """
        Add item to buffer.
        
        Returns:
            True if item was added
            False if buffer is full
        """
        # TODO: Implement this
        pass
    
    def get(self) -> Optional[any]:
        """
        Remove and return item from buffer.
        
        Returns:
            The item if buffer was not empty
            None if buffer is empty
        """
        # TODO: Implement this
        pass
    
    def size(self) -> int:
        """Return current number of items in buffer."""
        # TODO: Implement this
        pass


# =============================================================================
# Exercise 3: Reader-Writer Lock
# =============================================================================

class ReadWriteLock:
    """
    Implement a reader-writer lock.
    
    Multiple readers can hold the lock simultaneously.
    Writers need exclusive access (no readers or other writers).
    
    For simplicity, return False instead of blocking.
    """
    
    def __init__(self):
        self.readers = 0
        self.writer_active = False
        self.lock = Lock()
    
    def acquire_read(self) -> bool:
        """
        Acquire read lock.
        
        Returns:
            True if acquired (no writer active)
            False if a writer is active
        """
        # TODO: Implement this
        pass
    
    def release_read(self) -> None:
        """Release read lock."""
        # TODO: Implement this
        pass
    
    def acquire_write(self) -> bool:
        """
        Acquire write lock.
        
        Returns:
            True if acquired (no readers or writers)
            False if readers or another writer active
        """
        # TODO: Implement this
        pass
    
    def release_write(self) -> None:
        """Release write lock."""
        # TODO: Implement this
        pass


# =============================================================================
# Exercise 4: Detect Race Condition
# =============================================================================

def has_race_condition(operations: list[tuple[str, int]]) -> bool:
    """
    Detect if a sequence of operations would cause a race condition.
    
    Operations are tuples of (operation_type, process_id):
    - ("read", pid): Process reads shared variable
    - ("write", pid): Process writes shared variable
    
    A race condition occurs when:
    - Two operations from different processes access the same variable
    - At least one is a write
    - They are not separated by synchronization
    
    For simplicity, assume consecutive operations from different
    processes with at least one write is a race condition.
    
    Args:
        operations: List of (operation_type, process_id) tuples
        
    Returns:
        True if race condition detected, False otherwise
        
    Examples:
        >>> has_race_condition([("read", 1), ("read", 2)])
        False  # Both reads, no race
        
        >>> has_race_condition([("write", 1), ("read", 2)])
        True  # Write followed by read from different process
        
        >>> has_race_condition([("write", 1), ("write", 1)])
        False  # Same process, no race
    """
    # TODO: Implement this
    pass


# =============================================================================
# Exercise 5: Dining Philosophers (Deadlock Detection)
# =============================================================================

def can_deadlock(num_philosophers: int, pickup_order: list[list[int]]) -> bool:
    """
    Determine if a dining philosophers configuration can deadlock.
    
    Each philosopher needs two forks (left and right) to eat.
    Forks are numbered 0 to num_philosophers-1.
    Philosopher i's left fork is i, right fork is (i+1) % num_philosophers.
    
    pickup_order[i] specifies which fork philosopher i picks up first:
    - [i, (i+1) % n] means left first, then right
    - [(i+1) % n, i] means right first, then left
    
    Deadlock can occur if there's a circular wait.
    
    Args:
        num_philosophers: Number of philosophers (and forks)
        pickup_order: For each philosopher, order of fork pickup
        
    Returns:
        True if configuration can deadlock, False otherwise
        
    Example:
        >>> # All pick up left first - classic deadlock scenario
        >>> can_deadlock(5, [[0,1], [1,2], [2,3], [3,4], [4,0]])
        True
        
        >>> # One picks up right first - breaks the cycle
        >>> can_deadlock(5, [[0,1], [1,2], [2,3], [3,4], [0,4]])
        False
    """
    # TODO: Implement this
    # Hint: Build a "waits-for" graph and check for cycles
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
    print("\nExercise 1: CountingSemaphore")
    try:
        sem = CountingSemaphore(2)
        assert sem.get_count() == 2
        assert sem.wait() is True
        assert sem.get_count() == 1
        assert sem.wait() is True
        assert sem.get_count() == 0
        assert sem.wait() is False  # Would block
        sem.signal()
        assert sem.get_count() == 1
        print("  PASSED")
    except (AssertionError, TypeError, AttributeError):
        print("  FAILED - Check your implementation")
    
    # Test Exercise 2
    print("\nExercise 2: BoundedBuffer")
    try:
        buf = BoundedBuffer(2)
        assert buf.size() == 0
        assert buf.put("a") is True
        assert buf.put("b") is True
        assert buf.put("c") is False  # Full
        assert buf.size() == 2
        assert buf.get() == "a"
        assert buf.get() == "b"
        assert buf.get() is None  # Empty
        print("  PASSED")
    except (AssertionError, TypeError, AttributeError):
        print("  FAILED - Check your implementation")
    
    # Test Exercise 3
    print("\nExercise 3: ReadWriteLock")
    try:
        rwlock = ReadWriteLock()
        assert rwlock.acquire_read() is True
        assert rwlock.acquire_read() is True  # Multiple readers OK
        assert rwlock.acquire_write() is False  # Writer blocked by readers
        rwlock.release_read()
        rwlock.release_read()
        assert rwlock.acquire_write() is True
        assert rwlock.acquire_read() is False  # Reader blocked by writer
        rwlock.release_write()
        assert rwlock.acquire_read() is True
        print("  PASSED")
    except (AssertionError, TypeError, AttributeError):
        print("  FAILED - Check your implementation")
    
    # Test Exercise 4
    print("\nExercise 4: has_race_condition")
    try:
        assert has_race_condition([("read", 1), ("read", 2)]) is False
        assert has_race_condition([("write", 1), ("read", 2)]) is True
        assert has_race_condition([("write", 1), ("write", 1)]) is False
        assert has_race_condition([("read", 1), ("write", 2)]) is True
        print("  PASSED")
    except (AssertionError, TypeError):
        print("  FAILED - Check your implementation")
    
    # Test Exercise 5
    print("\nExercise 5: can_deadlock")
    try:
        # All left first - deadlock
        assert can_deadlock(5, [[0,1], [1,2], [2,3], [3,4], [4,0]]) is True
        # One breaks cycle - no deadlock
        assert can_deadlock(5, [[0,1], [1,2], [2,3], [3,4], [0,4]]) is False
        print("  PASSED")
    except (AssertionError, TypeError):
        print("  FAILED - Check your implementation")
    
    print("\n" + "=" * 60)
    print("Test run complete!")
    print("=" * 60)


if __name__ == "__main__":
    run_tests()
