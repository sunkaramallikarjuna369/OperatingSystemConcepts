"""
04_process_sync_and_semaphores - Python Examples

This module demonstrates process synchronization concepts including
semaphores, mutexes, and classic synchronization problems.
"""

from dataclasses import dataclass
from typing import Optional
import threading
import time
import json
from queue import Queue
from threading import Semaphore, Lock


@dataclass
class VisualizationFrame:
    """A frame for the 3D visualization."""
    time: float
    event: str
    process_id: int
    semaphore_id: str
    semaphore_count: int
    description: str
    
    def to_dict(self) -> dict:
        return {
            "time": self.time,
            "event": self.event,
            "process_id": self.process_id,
            "semaphore_id": self.semaphore_id,
            "semaphore_count": self.semaphore_count,
            "description": self.description,
        }


class SemaphoreSimulator:
    """
    Simulates semaphore operations for visualization.
    
    This is a single-threaded simulation that generates frames
    showing how semaphores control access to resources.
    """
    
    def __init__(self):
        self.frames: list[VisualizationFrame] = []
        self.time = 0.0
        self.semaphores: dict[str, int] = {}
    
    def create_semaphore(self, sem_id: str, initial_count: int) -> None:
        """Create a semaphore with initial count."""
        self.semaphores[sem_id] = initial_count
        self._add_frame("create", 0, sem_id, f"Semaphore {sem_id} created with count {initial_count}")
    
    def wait(self, process_id: int, sem_id: str) -> bool:
        """
        Simulate wait (P) operation.
        
        Returns True if acquired, False if would block.
        """
        if self.semaphores[sem_id] > 0:
            self.semaphores[sem_id] -= 1
            self._add_frame("wait_success", process_id, sem_id, 
                          f"Process {process_id} acquired {sem_id}")
            return True
        else:
            self._add_frame("wait_blocked", process_id, sem_id,
                          f"Process {process_id} blocked on {sem_id}")
            return False
    
    def signal(self, process_id: int, sem_id: str) -> None:
        """Simulate signal (V) operation."""
        self.semaphores[sem_id] += 1
        self._add_frame("signal", process_id, sem_id,
                       f"Process {process_id} released {sem_id}")
    
    def _add_frame(self, event: str, process_id: int, sem_id: str, desc: str) -> None:
        frame = VisualizationFrame(
            time=self.time,
            event=event,
            process_id=process_id,
            semaphore_id=sem_id,
            semaphore_count=self.semaphores.get(sem_id, 0),
            description=desc,
        )
        self.frames.append(frame)
        self.time += 0.5
        print(f"  t={self.time:.1f}: {desc} (count={self.semaphores.get(sem_id, 0)})")
    
    def get_frames(self) -> list[dict]:
        return [f.to_dict() for f in self.frames]


def demonstrate_basic_semaphore() -> dict:
    """Demonstrate basic semaphore operations."""
    print("=" * 60)
    print("Basic Semaphore Demonstration")
    print("=" * 60)
    
    sim = SemaphoreSimulator()
    sim.create_semaphore("mutex", 1)
    
    # Process 1 acquires
    sim.wait(1, "mutex")
    
    # Process 2 tries to acquire (blocked)
    sim.wait(2, "mutex")
    
    # Process 1 releases
    sim.signal(1, "mutex")
    
    # Process 2 can now acquire
    sim.wait(2, "mutex")
    
    # Process 2 releases
    sim.signal(2, "mutex")
    
    return {"name": "basic_semaphore", "frames": sim.get_frames()}


def demonstrate_counting_semaphore() -> dict:
    """Demonstrate counting semaphore with multiple permits."""
    print("\n" + "=" * 60)
    print("Counting Semaphore Demonstration")
    print("=" * 60)
    
    sim = SemaphoreSimulator()
    sim.create_semaphore("pool", 3)  # 3 permits available
    
    # Multiple processes acquire
    for i in range(1, 5):
        acquired = sim.wait(i, "pool")
        if not acquired:
            print(f"  Process {i} must wait...")
    
    # Release some permits
    for i in range(1, 3):
        sim.signal(i, "pool")
    
    return {"name": "counting_semaphore", "frames": sim.get_frames()}


class ProducerConsumer:
    """
    Producer-Consumer problem implementation.
    
    Uses semaphores to coordinate producers and consumers
    accessing a bounded buffer.
    """
    
    def __init__(self, buffer_size: int = 5):
        self.buffer_size = buffer_size
        self.buffer: list[int] = []
        self.mutex = Lock()
        self.empty = Semaphore(buffer_size)  # Empty slots
        self.full = Semaphore(0)  # Full slots
        self.item_count = 0
        self.log: list[str] = []
    
    def produce(self, producer_id: int, item: int) -> None:
        """Producer adds item to buffer."""
        self.empty.acquire()  # Wait for empty slot
        with self.mutex:
            self.buffer.append(item)
            msg = f"Producer {producer_id} produced item {item}. Buffer: {self.buffer}"
            self.log.append(msg)
            print(f"  {msg}")
        self.full.release()  # Signal full slot
    
    def consume(self, consumer_id: int) -> Optional[int]:
        """Consumer removes item from buffer."""
        self.full.acquire()  # Wait for full slot
        with self.mutex:
            item = self.buffer.pop(0)
            msg = f"Consumer {consumer_id} consumed item {item}. Buffer: {self.buffer}"
            self.log.append(msg)
            print(f"  {msg}")
        self.empty.release()  # Signal empty slot
        return item


def demonstrate_producer_consumer() -> dict:
    """Demonstrate producer-consumer problem."""
    print("\n" + "=" * 60)
    print("Producer-Consumer Problem")
    print("=" * 60)
    
    pc = ProducerConsumer(buffer_size=3)
    
    def producer(pid: int, items: list[int]):
        for item in items:
            pc.produce(pid, item)
            time.sleep(0.1)
    
    def consumer(cid: int, count: int):
        for _ in range(count):
            pc.consume(cid)
            time.sleep(0.15)
    
    # Create threads
    threads = [
        threading.Thread(target=producer, args=(1, [1, 2, 3])),
        threading.Thread(target=producer, args=(2, [4, 5, 6])),
        threading.Thread(target=consumer, args=(1, 3)),
        threading.Thread(target=consumer, args=(2, 3)),
    ]
    
    for t in threads:
        t.start()
    
    for t in threads:
        t.join()
    
    return {"name": "producer_consumer", "log": pc.log}


class ReadersWriters:
    """
    Readers-Writers problem implementation.
    
    Multiple readers can read simultaneously, but writers need
    exclusive access.
    """
    
    def __init__(self):
        self.read_count = 0
        self.mutex = Lock()  # Protects read_count
        self.write_lock = Lock()  # Exclusive write access
        self.log: list[str] = []
    
    def start_read(self, reader_id: int) -> None:
        """Reader starts reading."""
        with self.mutex:
            self.read_count += 1
            if self.read_count == 1:
                self.write_lock.acquire()  # First reader blocks writers
        msg = f"Reader {reader_id} started reading (readers={self.read_count})"
        self.log.append(msg)
        print(f"  {msg}")
    
    def end_read(self, reader_id: int) -> None:
        """Reader finishes reading."""
        with self.mutex:
            self.read_count -= 1
            if self.read_count == 0:
                self.write_lock.release()  # Last reader unblocks writers
        msg = f"Reader {reader_id} finished reading (readers={self.read_count})"
        self.log.append(msg)
        print(f"  {msg}")
    
    def start_write(self, writer_id: int) -> None:
        """Writer starts writing."""
        self.write_lock.acquire()
        msg = f"Writer {writer_id} started writing"
        self.log.append(msg)
        print(f"  {msg}")
    
    def end_write(self, writer_id: int) -> None:
        """Writer finishes writing."""
        msg = f"Writer {writer_id} finished writing"
        self.log.append(msg)
        print(f"  {msg}")
        self.write_lock.release()


def demonstrate_readers_writers() -> dict:
    """Demonstrate readers-writers problem."""
    print("\n" + "=" * 60)
    print("Readers-Writers Problem")
    print("=" * 60)
    
    rw = ReadersWriters()
    
    def reader(rid: int):
        rw.start_read(rid)
        time.sleep(0.1)  # Reading
        rw.end_read(rid)
    
    def writer(wid: int):
        rw.start_write(wid)
        time.sleep(0.15)  # Writing
        rw.end_write(wid)
    
    threads = [
        threading.Thread(target=reader, args=(1,)),
        threading.Thread(target=reader, args=(2,)),
        threading.Thread(target=writer, args=(1,)),
        threading.Thread(target=reader, args=(3,)),
    ]
    
    for t in threads:
        t.start()
        time.sleep(0.02)
    
    for t in threads:
        t.join()
    
    return {"name": "readers_writers", "log": rw.log}


def main() -> None:
    """Main entry point."""
    results = {}
    
    results["basic"] = demonstrate_basic_semaphore()
    results["counting"] = demonstrate_counting_semaphore()
    results["producer_consumer"] = demonstrate_producer_consumer()
    results["readers_writers"] = demonstrate_readers_writers()
    
    print("\n" + "=" * 60)
    print("Visualization JSON Output")
    print("=" * 60)
    
    viz_data = {
        "module": "04_process_sync_and_semaphores",
        "title": "Process Synchronization and Semaphores",
        "demonstrations": results,
    }
    
    print(json.dumps(viz_data, indent=2, default=str))


if __name__ == "__main__":
    main()
