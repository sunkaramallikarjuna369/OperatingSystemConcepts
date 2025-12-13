"""
10_disk_scheduling_and_storage - Python Examples

This module demonstrates disk scheduling algorithms including
FCFS, SSTF, SCAN, C-SCAN, and LOOK.
"""

from dataclasses import dataclass
from typing import Callable
import json


@dataclass
class SchedulingResult:
    """Result of running a disk scheduling algorithm."""
    algorithm: str
    request_queue: list[int]
    initial_position: int
    service_order: list[int]
    total_seek: int
    seek_sequence: list[int]


class DiskScheduler:
    """
    Simulates disk scheduling algorithms.
    
    Demonstrates how different algorithms service disk I/O requests.
    """
    
    def __init__(self, max_cylinder: int = 200):
        self.max_cylinder = max_cylinder
    
    def fcfs(self, queue: list[int], initial: int) -> SchedulingResult:
        """
        First-Come-First-Served scheduling.
        
        Services requests in the order they arrive.
        """
        print(f"\nFCFS Scheduling (start={initial})")
        print(f"Queue: {queue}")
        print("-" * 40)
        
        current = initial
        total_seek = 0
        service_order = []
        seek_sequence = [current]
        
        for request in queue:
            seek = abs(request - current)
            total_seek += seek
            print(f"  Move {current} -> {request} (seek: {seek})")
            current = request
            service_order.append(request)
            seek_sequence.append(current)
        
        print(f"Total seek distance: {total_seek}")
        
        return SchedulingResult(
            algorithm="FCFS",
            request_queue=queue.copy(),
            initial_position=initial,
            service_order=service_order,
            total_seek=total_seek,
            seek_sequence=seek_sequence,
        )
    
    def sstf(self, queue: list[int], initial: int) -> SchedulingResult:
        """
        Shortest Seek Time First scheduling.
        
        Always services the nearest request.
        """
        print(f"\nSSTF Scheduling (start={initial})")
        print(f"Queue: {queue}")
        print("-" * 40)
        
        current = initial
        total_seek = 0
        service_order = []
        seek_sequence = [current]
        pending = queue.copy()
        
        while pending:
            # Find nearest request
            nearest = min(pending, key=lambda r: abs(r - current))
            seek = abs(nearest - current)
            total_seek += seek
            print(f"  Move {current} -> {nearest} (seek: {seek})")
            current = nearest
            service_order.append(nearest)
            seek_sequence.append(current)
            pending.remove(nearest)
        
        print(f"Total seek distance: {total_seek}")
        
        return SchedulingResult(
            algorithm="SSTF",
            request_queue=queue.copy(),
            initial_position=initial,
            service_order=service_order,
            total_seek=total_seek,
            seek_sequence=seek_sequence,
        )
    
    def scan(self, queue: list[int], initial: int, direction: int = 1) -> SchedulingResult:
        """
        SCAN (Elevator) scheduling.
        
        Moves in one direction servicing requests, then reverses.
        """
        print(f"\nSCAN Scheduling (start={initial}, direction={'up' if direction > 0 else 'down'})")
        print(f"Queue: {queue}")
        print("-" * 40)
        
        current = initial
        total_seek = 0
        service_order = []
        seek_sequence = [current]
        pending = sorted(queue.copy())
        
        # Split into two groups
        if direction > 0:
            # Going up first
            upper = [r for r in pending if r >= current]
            lower = [r for r in pending if r < current]
            order = upper + [self.max_cylinder] + lower[::-1]
        else:
            # Going down first
            lower = [r for r in pending if r <= current]
            upper = [r for r in pending if r > current]
            order = lower[::-1] + [0] + upper
        
        for request in order:
            if request in pending or request in [0, self.max_cylinder]:
                seek = abs(request - current)
                total_seek += seek
                if request in pending:
                    print(f"  Move {current} -> {request} (seek: {seek})")
                    service_order.append(request)
                else:
                    print(f"  Move {current} -> {request} (boundary)")
                current = request
                seek_sequence.append(current)
        
        print(f"Total seek distance: {total_seek}")
        
        return SchedulingResult(
            algorithm="SCAN",
            request_queue=queue.copy(),
            initial_position=initial,
            service_order=service_order,
            total_seek=total_seek,
            seek_sequence=seek_sequence,
        )
    
    def cscan(self, queue: list[int], initial: int) -> SchedulingResult:
        """
        C-SCAN (Circular SCAN) scheduling.
        
        Only services requests in one direction, then jumps back.
        """
        print(f"\nC-SCAN Scheduling (start={initial})")
        print(f"Queue: {queue}")
        print("-" * 40)
        
        current = initial
        total_seek = 0
        service_order = []
        seek_sequence = [current]
        pending = sorted(queue.copy())
        
        # Service upper requests, go to end, jump to start, service lower
        upper = [r for r in pending if r >= current]
        lower = [r for r in pending if r < current]
        
        for request in upper:
            seek = abs(request - current)
            total_seek += seek
            print(f"  Move {current} -> {request} (seek: {seek})")
            current = request
            service_order.append(request)
            seek_sequence.append(current)
        
        if lower:
            # Go to end and jump to start
            seek = self.max_cylinder - current
            total_seek += seek
            print(f"  Move {current} -> {self.max_cylinder} (boundary)")
            current = 0
            seek_sequence.append(self.max_cylinder)
            seek_sequence.append(0)
            print(f"  Jump to 0")
            
            for request in lower:
                seek = abs(request - current)
                total_seek += seek
                print(f"  Move {current} -> {request} (seek: {seek})")
                current = request
                service_order.append(request)
                seek_sequence.append(current)
        
        print(f"Total seek distance: {total_seek}")
        
        return SchedulingResult(
            algorithm="C-SCAN",
            request_queue=queue.copy(),
            initial_position=initial,
            service_order=service_order,
            total_seek=total_seek,
            seek_sequence=seek_sequence,
        )
    
    def look(self, queue: list[int], initial: int, direction: int = 1) -> SchedulingResult:
        """
        LOOK scheduling.
        
        Like SCAN but only goes as far as the last request in each direction.
        """
        print(f"\nLOOK Scheduling (start={initial})")
        print(f"Queue: {queue}")
        print("-" * 40)
        
        current = initial
        total_seek = 0
        service_order = []
        seek_sequence = [current]
        pending = sorted(queue.copy())
        
        if direction > 0:
            upper = [r for r in pending if r >= current]
            lower = [r for r in pending if r < current]
            order = upper + lower[::-1]
        else:
            lower = [r for r in pending if r <= current]
            upper = [r for r in pending if r > current]
            order = lower[::-1] + upper
        
        for request in order:
            seek = abs(request - current)
            total_seek += seek
            print(f"  Move {current} -> {request} (seek: {seek})")
            current = request
            service_order.append(request)
            seek_sequence.append(current)
        
        print(f"Total seek distance: {total_seek}")
        
        return SchedulingResult(
            algorithm="LOOK",
            request_queue=queue.copy(),
            initial_position=initial,
            service_order=service_order,
            total_seek=total_seek,
            seek_sequence=seek_sequence,
        )


def compare_algorithms(queue: list[int], initial: int) -> dict:
    """Compare all disk scheduling algorithms."""
    print("=" * 60)
    print("Disk Scheduling Algorithm Comparison")
    print("=" * 60)
    
    scheduler = DiskScheduler()
    
    results = {
        "FCFS": scheduler.fcfs(queue, initial),
        "SSTF": scheduler.sstf(queue, initial),
        "SCAN": scheduler.scan(queue, initial),
        "C-SCAN": scheduler.cscan(queue, initial),
        "LOOK": scheduler.look(queue, initial),
    }
    
    print("\n" + "=" * 60)
    print("Summary:")
    print("-" * 40)
    for name, result in results.items():
        print(f"  {name:10} - Total seek: {result.total_seek:4} cylinders")
    
    best = min(results.items(), key=lambda x: x[1].total_seek)
    print(f"\nBest algorithm: {best[0]} ({best[1].total_seek} cylinders)")
    
    return {name: result.total_seek for name, result in results.items()}


def main() -> None:
    """Main entry point."""
    queue = [98, 183, 37, 122, 14, 124, 65, 67]
    initial = 53
    
    comparison = compare_algorithms(queue, initial)
    
    print("\n" + "=" * 60)
    print("Visualization JSON Output")
    print("=" * 60)
    
    viz_data = {
        "module": "10_disk_scheduling_and_storage",
        "title": "Disk Scheduling",
        "request_queue": queue,
        "initial_position": initial,
        "comparison": comparison,
    }
    
    print(json.dumps(viz_data, indent=2))


if __name__ == "__main__":
    main()
