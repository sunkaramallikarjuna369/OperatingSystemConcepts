"""
03_cpu_scheduling - Python Examples

This module implements various CPU scheduling algorithms and generates
visualization data showing how processes are scheduled over time.
"""

from dataclasses import dataclass, field
from typing import Optional
import json
from collections import deque


@dataclass
class Process:
    """Represents a process in the scheduling simulation."""
    pid: int
    name: str
    arrival_time: int
    burst_time: int
    priority: int = 5
    remaining_time: int = field(init=False)
    start_time: Optional[int] = None
    completion_time: Optional[int] = None
    waiting_time: int = 0
    turnaround_time: int = 0
    
    def __post_init__(self):
        self.remaining_time = self.burst_time
    
    def to_dict(self) -> dict:
        return {
            "pid": self.pid,
            "name": self.name,
            "arrival_time": self.arrival_time,
            "burst_time": self.burst_time,
            "priority": self.priority,
            "remaining_time": self.remaining_time,
            "waiting_time": self.waiting_time,
            "turnaround_time": self.turnaround_time,
        }


@dataclass
class SchedulingFrame:
    """A single frame for visualization."""
    time: int
    running_pid: Optional[int]
    ready_queue: list[int]
    description: str
    event: str
    
    def to_dict(self) -> dict:
        return {
            "time": self.time,
            "running_pid": self.running_pid,
            "ready_queue": self.ready_queue,
            "description": self.description,
            "event": self.event,
        }


class SchedulingMetrics:
    """Calculate and display scheduling metrics."""
    
    @staticmethod
    def calculate(processes: list[Process]) -> dict:
        completed = [p for p in processes if p.completion_time is not None]
        if not completed:
            return {"avg_waiting": 0, "avg_turnaround": 0, "throughput": 0}
        
        total_waiting = sum(p.waiting_time for p in completed)
        total_turnaround = sum(p.turnaround_time for p in completed)
        max_completion = max(p.completion_time for p in completed)
        
        return {
            "avg_waiting": total_waiting / len(completed),
            "avg_turnaround": total_turnaround / len(completed),
            "throughput": len(completed) / max_completion if max_completion > 0 else 0,
        }
    
    @staticmethod
    def print_metrics(processes: list[Process], algorithm: str) -> None:
        metrics = SchedulingMetrics.calculate(processes)
        print(f"\n{'='*50}")
        print(f"{algorithm} Scheduling Results")
        print(f"{'='*50}")
        print(f"{'Process':<10} {'Arrival':<10} {'Burst':<10} {'Wait':<10} {'Turnaround':<10}")
        print("-" * 50)
        for p in processes:
            print(f"{p.name:<10} {p.arrival_time:<10} {p.burst_time:<10} {p.waiting_time:<10} {p.turnaround_time:<10}")
        print("-" * 50)
        print(f"Average Waiting Time: {metrics['avg_waiting']:.2f}")
        print(f"Average Turnaround Time: {metrics['avg_turnaround']:.2f}")
        print(f"Throughput: {metrics['throughput']:.4f} processes/unit time")


class FCFSScheduler:
    """First-Come, First-Served Scheduling Algorithm."""
    
    def __init__(self, processes: list[Process]):
        self.processes = sorted(processes, key=lambda p: p.arrival_time)
        self.frames: list[SchedulingFrame] = []
        self.current_time = 0
    
    def schedule(self) -> list[SchedulingFrame]:
        """Execute FCFS scheduling and generate visualization frames."""
        print("\nRunning FCFS Scheduling...")
        
        for process in self.processes:
            # Wait for process to arrive
            if self.current_time < process.arrival_time:
                self._add_frame(None, [], f"CPU idle, waiting for {process.name}", "idle")
                self.current_time = process.arrival_time
            
            # Process starts
            process.start_time = self.current_time
            process.waiting_time = self.current_time - process.arrival_time
            
            self._add_frame(
                process.pid,
                [p.pid for p in self.processes if p.arrival_time <= self.current_time and p.start_time is None],
                f"{process.name} starts execution",
                "start"
            )
            
            # Process runs to completion
            self.current_time += process.burst_time
            process.completion_time = self.current_time
            process.turnaround_time = process.completion_time - process.arrival_time
            process.remaining_time = 0
            
            self._add_frame(
                None,
                [],
                f"{process.name} completes (TAT={process.turnaround_time})",
                "complete"
            )
        
        return self.frames
    
    def _add_frame(self, running: Optional[int], ready: list[int], desc: str, event: str) -> None:
        frame = SchedulingFrame(self.current_time, running, ready, desc, event)
        self.frames.append(frame)
        print(f"  t={self.current_time}: {desc}")


class SJFScheduler:
    """Shortest Job First (Non-preemptive) Scheduling Algorithm."""
    
    def __init__(self, processes: list[Process]):
        self.processes = [Process(p.pid, p.name, p.arrival_time, p.burst_time, p.priority) 
                         for p in processes]
        self.frames: list[SchedulingFrame] = []
        self.current_time = 0
        self.completed = 0
    
    def schedule(self) -> list[SchedulingFrame]:
        """Execute SJF scheduling and generate visualization frames."""
        print("\nRunning SJF Scheduling...")
        
        n = len(self.processes)
        completed_processes: set[int] = set()
        
        while self.completed < n:
            # Get available processes
            available = [p for p in self.processes 
                        if p.arrival_time <= self.current_time and p.pid not in completed_processes]
            
            if not available:
                self.current_time += 1
                continue
            
            # Select shortest job
            shortest = min(available, key=lambda p: p.burst_time)
            
            # Process starts
            shortest.start_time = self.current_time
            shortest.waiting_time = self.current_time - shortest.arrival_time
            
            ready_pids = [p.pid for p in available if p.pid != shortest.pid]
            self._add_frame(shortest.pid, ready_pids, 
                          f"{shortest.name} selected (burst={shortest.burst_time})", "start")
            
            # Process runs to completion
            self.current_time += shortest.burst_time
            shortest.completion_time = self.current_time
            shortest.turnaround_time = shortest.completion_time - shortest.arrival_time
            shortest.remaining_time = 0
            completed_processes.add(shortest.pid)
            self.completed += 1
            
            self._add_frame(None, [], f"{shortest.name} completes", "complete")
        
        return self.frames
    
    def _add_frame(self, running: Optional[int], ready: list[int], desc: str, event: str) -> None:
        frame = SchedulingFrame(self.current_time, running, ready, desc, event)
        self.frames.append(frame)
        print(f"  t={self.current_time}: {desc}")


class PriorityScheduler:
    """Priority Scheduling Algorithm (Non-preemptive, lower number = higher priority)."""
    
    def __init__(self, processes: list[Process]):
        self.processes = [Process(p.pid, p.name, p.arrival_time, p.burst_time, p.priority) 
                         for p in processes]
        self.frames: list[SchedulingFrame] = []
        self.current_time = 0
        self.completed = 0
    
    def schedule(self) -> list[SchedulingFrame]:
        """Execute Priority scheduling and generate visualization frames."""
        print("\nRunning Priority Scheduling...")
        
        n = len(self.processes)
        completed_processes: set[int] = set()
        
        while self.completed < n:
            available = [p for p in self.processes 
                        if p.arrival_time <= self.current_time and p.pid not in completed_processes]
            
            if not available:
                self.current_time += 1
                continue
            
            # Select highest priority (lowest number)
            highest = min(available, key=lambda p: p.priority)
            
            highest.start_time = self.current_time
            highest.waiting_time = self.current_time - highest.arrival_time
            
            ready_pids = [p.pid for p in available if p.pid != highest.pid]
            self._add_frame(highest.pid, ready_pids,
                          f"{highest.name} selected (priority={highest.priority})", "start")
            
            self.current_time += highest.burst_time
            highest.completion_time = self.current_time
            highest.turnaround_time = highest.completion_time - highest.arrival_time
            highest.remaining_time = 0
            completed_processes.add(highest.pid)
            self.completed += 1
            
            self._add_frame(None, [], f"{highest.name} completes", "complete")
        
        return self.frames
    
    def _add_frame(self, running: Optional[int], ready: list[int], desc: str, event: str) -> None:
        frame = SchedulingFrame(self.current_time, running, ready, desc, event)
        self.frames.append(frame)
        print(f"  t={self.current_time}: {desc}")


class RoundRobinScheduler:
    """Round Robin Scheduling Algorithm."""
    
    def __init__(self, processes: list[Process], time_quantum: int = 2):
        self.processes = [Process(p.pid, p.name, p.arrival_time, p.burst_time, p.priority) 
                         for p in processes]
        self.time_quantum = time_quantum
        self.frames: list[SchedulingFrame] = []
        self.current_time = 0
    
    def schedule(self) -> list[SchedulingFrame]:
        """Execute Round Robin scheduling and generate visualization frames."""
        print(f"\nRunning Round Robin Scheduling (quantum={self.time_quantum})...")
        
        ready_queue: deque[Process] = deque()
        remaining = {p.pid: p.burst_time for p in self.processes}
        arrived = set()
        completed = 0
        n = len(self.processes)
        
        # Add initially arrived processes
        for p in sorted(self.processes, key=lambda x: x.arrival_time):
            if p.arrival_time <= self.current_time:
                ready_queue.append(p)
                arrived.add(p.pid)
        
        while completed < n:
            if not ready_queue:
                self.current_time += 1
                # Check for new arrivals
                for p in self.processes:
                    if p.arrival_time <= self.current_time and p.pid not in arrived:
                        ready_queue.append(p)
                        arrived.add(p.pid)
                continue
            
            current = ready_queue.popleft()
            
            if current.start_time is None:
                current.start_time = self.current_time
            
            # Execute for quantum or remaining time
            exec_time = min(self.time_quantum, remaining[current.pid])
            
            ready_pids = [p.pid for p in ready_queue]
            self._add_frame(current.pid, ready_pids,
                          f"{current.name} runs for {exec_time} units", "running")
            
            self.current_time += exec_time
            remaining[current.pid] -= exec_time
            
            # Check for new arrivals during execution
            for p in self.processes:
                if p.arrival_time <= self.current_time and p.pid not in arrived:
                    ready_queue.append(p)
                    arrived.add(p.pid)
            
            if remaining[current.pid] == 0:
                current.completion_time = self.current_time
                current.turnaround_time = current.completion_time - current.arrival_time
                current.waiting_time = current.turnaround_time - current.burst_time
                current.remaining_time = 0
                completed += 1
                self._add_frame(None, [p.pid for p in ready_queue],
                              f"{current.name} completes", "complete")
            else:
                ready_queue.append(current)
                self._add_frame(None, [p.pid for p in ready_queue],
                              f"{current.name} preempted, back to queue", "preempt")
        
        return self.frames
    
    def _add_frame(self, running: Optional[int], ready: list[int], desc: str, event: str) -> None:
        frame = SchedulingFrame(self.current_time, running, ready, desc, event)
        self.frames.append(frame)
        print(f"  t={self.current_time}: {desc}")


def create_sample_processes() -> list[Process]:
    """Create a sample set of processes for demonstration."""
    return [
        Process(1, "P1", arrival_time=0, burst_time=6, priority=2),
        Process(2, "P2", arrival_time=1, burst_time=3, priority=1),
        Process(3, "P3", arrival_time=2, burst_time=8, priority=3),
        Process(4, "P4", arrival_time=3, burst_time=2, priority=2),
        Process(5, "P5", arrival_time=4, burst_time=4, priority=1),
    ]


def run_all_algorithms() -> dict:
    """Run all scheduling algorithms and return visualization data."""
    results = {}
    
    # FCFS
    processes = create_sample_processes()
    fcfs = FCFSScheduler(processes)
    fcfs_frames = fcfs.schedule()
    SchedulingMetrics.print_metrics(fcfs.processes, "FCFS")
    results["fcfs"] = {
        "frames": [f.to_dict() for f in fcfs_frames],
        "processes": [p.to_dict() for p in fcfs.processes],
        "metrics": SchedulingMetrics.calculate(fcfs.processes),
    }
    
    # SJF
    processes = create_sample_processes()
    sjf = SJFScheduler(processes)
    sjf_frames = sjf.schedule()
    SchedulingMetrics.print_metrics(sjf.processes, "SJF")
    results["sjf"] = {
        "frames": [f.to_dict() for f in sjf_frames],
        "processes": [p.to_dict() for p in sjf.processes],
        "metrics": SchedulingMetrics.calculate(sjf.processes),
    }
    
    # Priority
    processes = create_sample_processes()
    priority = PriorityScheduler(processes)
    priority_frames = priority.schedule()
    SchedulingMetrics.print_metrics(priority.processes, "Priority")
    results["priority"] = {
        "frames": [f.to_dict() for f in priority_frames],
        "processes": [p.to_dict() for p in priority.processes],
        "metrics": SchedulingMetrics.calculate(priority.processes),
    }
    
    # Round Robin
    processes = create_sample_processes()
    rr = RoundRobinScheduler(processes, time_quantum=2)
    rr_frames = rr.schedule()
    SchedulingMetrics.print_metrics(rr.processes, "Round Robin")
    results["round_robin"] = {
        "frames": [f.to_dict() for f in rr_frames],
        "processes": [p.to_dict() for p in rr.processes],
        "metrics": SchedulingMetrics.calculate(rr.processes),
    }
    
    return results


def main() -> None:
    """Main entry point."""
    print("=" * 60)
    print("CPU Scheduling Algorithms Demonstration")
    print("=" * 60)
    
    results = run_all_algorithms()
    
    print("\n" + "=" * 60)
    print("Visualization JSON Output")
    print("=" * 60)
    
    viz_data = {
        "module": "03_cpu_scheduling",
        "title": "CPU Scheduling Algorithms",
        "algorithms": results,
    }
    
    print(json.dumps(viz_data, indent=2))


if __name__ == "__main__":
    main()
