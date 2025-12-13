"""
02_processes_and_threads - Python Examples

This module demonstrates process and thread concepts including
process states, context switching, and thread management.
"""

from dataclasses import dataclass, field
from enum import Enum
from typing import Optional, Callable
import json
import time
from threading import Thread, Lock
from queue import Queue


class ProcessState(Enum):
    """Process lifecycle states"""
    NEW = "new"
    READY = "ready"
    RUNNING = "running"
    WAITING = "waiting"
    TERMINATED = "terminated"


@dataclass
class ProcessControlBlock:
    """
    Process Control Block (PCB) - The kernel's data structure for a process.
    
    Contains all information needed to manage a process.
    """
    pid: int
    name: str
    state: ProcessState = ProcessState.NEW
    priority: int = 5
    program_counter: int = 0
    registers: dict = field(default_factory=dict)
    memory_base: int = 0
    memory_limit: int = 0
    open_files: list = field(default_factory=list)
    parent_pid: Optional[int] = None
    children_pids: list = field(default_factory=list)
    
    def to_dict(self) -> dict:
        return {
            "pid": self.pid,
            "name": self.name,
            "state": self.state.value,
            "priority": self.priority,
            "program_counter": self.program_counter,
            "memory_base": self.memory_base,
            "memory_limit": self.memory_limit,
        }


@dataclass
class ThreadControlBlock:
    """
    Thread Control Block (TCB) - Data structure for a thread.
    
    Threads share process resources but have their own execution context.
    """
    tid: int
    parent_pid: int
    state: ProcessState = ProcessState.READY
    program_counter: int = 0
    stack_pointer: int = 0
    registers: dict = field(default_factory=dict)
    
    def to_dict(self) -> dict:
        return {
            "tid": self.tid,
            "parent_pid": self.parent_pid,
            "state": self.state.value,
            "program_counter": self.program_counter,
            "stack_pointer": self.stack_pointer,
        }


@dataclass
class VisualizationFrame:
    """A frame for the 3D visualization"""
    step: int
    description: str
    processes: list[dict]
    active_pid: Optional[int]
    event_type: str
    
    def to_dict(self) -> dict:
        return {
            "step": self.step,
            "description": self.description,
            "processes": self.processes,
            "active_pid": self.active_pid,
            "event_type": self.event_type,
        }


class ProcessSimulator:
    """
    Simulates process lifecycle and state transitions.
    
    Generates visualization frames for each state change.
    """
    
    def __init__(self):
        self.processes: dict[int, ProcessControlBlock] = {}
        self.next_pid = 1
        self.frames: list[VisualizationFrame] = []
        self.step_counter = 0
    
    def create_process(self, name: str, parent_pid: Optional[int] = None) -> ProcessControlBlock:
        """Create a new process and add it to the system."""
        pcb = ProcessControlBlock(
            pid=self.next_pid,
            name=name,
            state=ProcessState.NEW,
            parent_pid=parent_pid,
            memory_base=self.next_pid * 1000,
            memory_limit=1000,
        )
        self.processes[pcb.pid] = pcb
        self.next_pid += 1
        
        self._add_frame(
            f"Process '{name}' created with PID {pcb.pid}",
            pcb.pid,
            "create"
        )
        
        # Transition to READY
        self._transition_state(pcb, ProcessState.READY)
        
        return pcb
    
    def _transition_state(self, pcb: ProcessControlBlock, new_state: ProcessState) -> None:
        """Transition a process to a new state."""
        old_state = pcb.state
        pcb.state = new_state
        
        self._add_frame(
            f"Process {pcb.pid} ({pcb.name}): {old_state.value} -> {new_state.value}",
            pcb.pid,
            "state_change"
        )
    
    def schedule_process(self, pid: int) -> None:
        """Move a process from READY to RUNNING."""
        if pid not in self.processes:
            return
        
        pcb = self.processes[pid]
        if pcb.state != ProcessState.READY:
            return
        
        # First, preempt any currently running process
        for p in self.processes.values():
            if p.state == ProcessState.RUNNING:
                self._transition_state(p, ProcessState.READY)
        
        self._transition_state(pcb, ProcessState.RUNNING)
    
    def block_process(self, pid: int) -> None:
        """Move a process from RUNNING to WAITING (e.g., for I/O)."""
        if pid not in self.processes:
            return
        
        pcb = self.processes[pid]
        if pcb.state == ProcessState.RUNNING:
            self._transition_state(pcb, ProcessState.WAITING)
    
    def unblock_process(self, pid: int) -> None:
        """Move a process from WAITING to READY."""
        if pid not in self.processes:
            return
        
        pcb = self.processes[pid]
        if pcb.state == ProcessState.WAITING:
            self._transition_state(pcb, ProcessState.READY)
    
    def terminate_process(self, pid: int) -> None:
        """Terminate a process."""
        if pid not in self.processes:
            return
        
        pcb = self.processes[pid]
        self._transition_state(pcb, ProcessState.TERMINATED)
    
    def fork_process(self, parent_pid: int) -> Optional[ProcessControlBlock]:
        """Fork a process, creating a child copy."""
        if parent_pid not in self.processes:
            return None
        
        parent = self.processes[parent_pid]
        child = self.create_process(f"{parent.name}_child", parent_pid)
        parent.children_pids.append(child.pid)
        
        self._add_frame(
            f"Process {parent_pid} forked, child PID: {child.pid}",
            child.pid,
            "fork"
        )
        
        return child
    
    def _add_frame(self, description: str, active_pid: Optional[int], event_type: str) -> None:
        """Add a visualization frame."""
        self.step_counter += 1
        
        frame = VisualizationFrame(
            step=self.step_counter,
            description=description,
            processes=[p.to_dict() for p in self.processes.values()],
            active_pid=active_pid,
            event_type=event_type,
        )
        self.frames.append(frame)
        
        print(f"Step {self.step_counter}: {description}")
    
    def get_visualization_data(self) -> dict:
        """Get all frames as visualization data."""
        return {
            "module": "02_processes_and_threads",
            "title": "Process Lifecycle Simulation",
            "frames": [f.to_dict() for f in self.frames],
        }


class ThreadDemo:
    """
    Demonstrates multi-threading concepts.
    
    Shows how threads share memory but have separate execution.
    """
    
    def __init__(self):
        self.shared_counter = 0
        self.lock = Lock()
        self.results: list[str] = []
    
    def worker_without_lock(self, thread_id: int, iterations: int) -> None:
        """Worker that increments counter without synchronization."""
        for _ in range(iterations):
            # Race condition: read-modify-write is not atomic
            temp = self.shared_counter
            temp += 1
            self.shared_counter = temp
    
    def worker_with_lock(self, thread_id: int, iterations: int) -> None:
        """Worker that safely increments counter with a lock."""
        for _ in range(iterations):
            with self.lock:
                self.shared_counter += 1
    
    def demonstrate_race_condition(self, num_threads: int = 4, iterations: int = 1000) -> None:
        """Show how race conditions cause incorrect results."""
        print("=" * 60)
        print("Race Condition Demonstration")
        print("=" * 60)
        
        self.shared_counter = 0
        threads = []
        
        for i in range(num_threads):
            t = Thread(target=self.worker_without_lock, args=(i, iterations))
            threads.append(t)
        
        for t in threads:
            t.start()
        
        for t in threads:
            t.join()
        
        expected = num_threads * iterations
        actual = self.shared_counter
        
        print(f"\nWithout synchronization:")
        print(f"  Expected counter value: {expected}")
        print(f"  Actual counter value: {actual}")
        print(f"  Lost updates: {expected - actual}")
        print("\n  Threads share memory but need synchronization!")
    
    def demonstrate_proper_sync(self, num_threads: int = 4, iterations: int = 1000) -> None:
        """Show correct behavior with proper synchronization."""
        print("\n" + "=" * 60)
        print("Proper Synchronization Demonstration")
        print("=" * 60)
        
        self.shared_counter = 0
        threads = []
        
        for i in range(num_threads):
            t = Thread(target=self.worker_with_lock, args=(i, iterations))
            threads.append(t)
        
        for t in threads:
            t.start()
        
        for t in threads:
            t.join()
        
        expected = num_threads * iterations
        actual = self.shared_counter
        
        print(f"\nWith lock synchronization:")
        print(f"  Expected counter value: {expected}")
        print(f"  Actual counter value: {actual}")
        print(f"  Lost updates: {expected - actual}")
        print("\n  Locks ensure mutual exclusion!")


def simulate_process_lifecycle() -> dict:
    """
    Run a complete process lifecycle simulation.
    
    Returns visualization data for the 3D scene.
    """
    print("=" * 60)
    print("Process Lifecycle Simulation")
    print("=" * 60)
    
    sim = ProcessSimulator()
    
    # Create some processes
    browser = sim.create_process("Browser")
    editor = sim.create_process("Editor")
    terminal = sim.create_process("Terminal")
    
    # Schedule browser to run
    sim.schedule_process(browser.pid)
    
    # Browser does I/O, gets blocked
    sim.block_process(browser.pid)
    
    # Editor gets to run
    sim.schedule_process(editor.pid)
    
    # Browser I/O completes
    sim.unblock_process(browser.pid)
    
    # Context switch back to browser
    sim.schedule_process(browser.pid)
    
    # Fork the browser
    child = sim.fork_process(browser.pid)
    
    # Terminate the child
    if child:
        sim.terminate_process(child.pid)
    
    print("\n" + "=" * 60)
    
    return sim.get_visualization_data()


def main() -> None:
    """Main entry point."""
    # Process lifecycle simulation
    viz_data = simulate_process_lifecycle()
    
    print("\n")
    
    # Thread demonstrations
    thread_demo = ThreadDemo()
    thread_demo.demonstrate_race_condition()
    thread_demo.demonstrate_proper_sync()
    
    # Output visualization JSON
    print("\n" + "=" * 60)
    print("Visualization JSON Output")
    print("=" * 60)
    print(json.dumps(viz_data, indent=2))


if __name__ == "__main__":
    main()
