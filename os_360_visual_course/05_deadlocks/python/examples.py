"""
05_deadlocks - Python Examples

This module demonstrates deadlock concepts including detection,
prevention, and the Banker's Algorithm for avoidance.
"""

from dataclasses import dataclass, field
from typing import Optional
import json


@dataclass
class Process:
    """Represents a process in the system."""
    pid: str
    max_resources: dict[str, int] = field(default_factory=dict)
    allocated: dict[str, int] = field(default_factory=dict)
    
    def need(self, resource: str) -> int:
        """Calculate remaining need for a resource."""
        return self.max_resources.get(resource, 0) - self.allocated.get(resource, 0)


@dataclass
class ResourceAllocationGraph:
    """
    Resource Allocation Graph for deadlock detection.
    
    Nodes are processes and resources.
    Edges are requests (process -> resource) or assignments (resource -> process).
    """
    
    processes: list[str] = field(default_factory=list)
    resources: list[str] = field(default_factory=list)
    request_edges: list[tuple[str, str]] = field(default_factory=list)  # (process, resource)
    assignment_edges: list[tuple[str, str]] = field(default_factory=list)  # (resource, process)
    
    def add_request(self, process: str, resource: str) -> None:
        """Add a request edge: process requests resource."""
        if process not in self.processes:
            self.processes.append(process)
        if resource not in self.resources:
            self.resources.append(resource)
        self.request_edges.append((process, resource))
        print(f"  {process} requests {resource}")
    
    def add_assignment(self, resource: str, process: str) -> None:
        """Add an assignment edge: resource assigned to process."""
        if process not in self.processes:
            self.processes.append(process)
        if resource not in self.resources:
            self.resources.append(resource)
        self.assignment_edges.append((resource, process))
        print(f"  {resource} assigned to {process}")
    
    def detect_deadlock(self) -> Optional[list[str]]:
        """
        Detect deadlock using cycle detection in wait-for graph.
        
        Returns the cycle if deadlock found, None otherwise.
        """
        # Build wait-for graph
        # Process P1 waits for P2 if P1 requests a resource held by P2
        wait_for: dict[str, list[str]] = {p: [] for p in self.processes}
        
        for proc, res in self.request_edges:
            # Find who holds this resource
            for r, holder in self.assignment_edges:
                if r == res and holder != proc:
                    wait_for[proc].append(holder)
        
        # DFS to find cycle
        visited = set()
        rec_stack = set()
        path = []
        
        def dfs(node: str) -> Optional[list[str]]:
            visited.add(node)
            rec_stack.add(node)
            path.append(node)
            
            for neighbor in wait_for.get(node, []):
                if neighbor not in visited:
                    result = dfs(neighbor)
                    if result:
                        return result
                elif neighbor in rec_stack:
                    # Found cycle
                    cycle_start = path.index(neighbor)
                    return path[cycle_start:]
            
            path.pop()
            rec_stack.remove(node)
            return None
        
        for process in self.processes:
            if process not in visited:
                cycle = dfs(process)
                if cycle:
                    return cycle
        
        return None


class BankersAlgorithm:
    """
    Banker's Algorithm for deadlock avoidance.
    
    Determines if a resource allocation request can be safely granted.
    """
    
    def __init__(self, resources: dict[str, int]):
        """
        Initialize with total available resources.
        
        Args:
            resources: Dictionary mapping resource name to total instances
        """
        self.total = resources.copy()
        self.available = resources.copy()
        self.processes: dict[str, Process] = {}
    
    def add_process(self, pid: str, max_resources: dict[str, int]) -> None:
        """Add a process with its maximum resource requirements."""
        self.processes[pid] = Process(pid, max_resources, {r: 0 for r in self.total})
        print(f"  Added process {pid} with max: {max_resources}")
    
    def allocate(self, pid: str, resources: dict[str, int]) -> bool:
        """
        Attempt to allocate resources to a process.
        
        Returns True if allocation is safe, False otherwise.
        """
        process = self.processes.get(pid)
        if not process:
            return False
        
        # Check if request exceeds need
        for res, amount in resources.items():
            if amount > process.need(res):
                print(f"  Error: {pid} requested more than declared maximum")
                return False
            if amount > self.available.get(res, 0):
                print(f"  Error: Not enough {res} available")
                return False
        
        # Tentatively allocate
        for res, amount in resources.items():
            self.available[res] -= amount
            process.allocated[res] = process.allocated.get(res, 0) + amount
        
        # Check if resulting state is safe
        if self.is_safe_state():
            print(f"  Allocated {resources} to {pid} - SAFE")
            return True
        else:
            # Rollback
            for res, amount in resources.items():
                self.available[res] += amount
                process.allocated[res] -= amount
            print(f"  Cannot allocate {resources} to {pid} - would be UNSAFE")
            return False
    
    def is_safe_state(self) -> bool:
        """
        Check if current state is safe using safety algorithm.
        
        Returns True if there exists a safe sequence.
        """
        work = self.available.copy()
        finish = {pid: False for pid in self.processes}
        safe_sequence = []
        
        changed = True
        while changed:
            changed = False
            for pid, process in self.processes.items():
                if finish[pid]:
                    continue
                
                # Check if process can finish with current work
                can_finish = all(
                    process.need(res) <= work.get(res, 0)
                    for res in self.total
                )
                
                if can_finish:
                    # Process can finish, release its resources
                    for res in self.total:
                        work[res] = work.get(res, 0) + process.allocated.get(res, 0)
                    finish[pid] = True
                    safe_sequence.append(pid)
                    changed = True
        
        is_safe = all(finish.values())
        if is_safe:
            print(f"  Safe sequence: {' -> '.join(safe_sequence)}")
        return is_safe
    
    def release(self, pid: str, resources: dict[str, int]) -> None:
        """Release resources from a process."""
        process = self.processes.get(pid)
        if not process:
            return
        
        for res, amount in resources.items():
            process.allocated[res] = max(0, process.allocated.get(res, 0) - amount)
            self.available[res] = self.available.get(res, 0) + amount
        
        print(f"  {pid} released {resources}")


def demonstrate_deadlock_detection() -> dict:
    """Demonstrate deadlock detection using resource allocation graph."""
    print("=" * 60)
    print("Deadlock Detection Demonstration")
    print("=" * 60)
    
    graph = ResourceAllocationGraph()
    
    # Create a deadlock scenario
    print("\nCreating deadlock scenario:")
    graph.add_assignment("R1", "P1")  # P1 holds R1
    graph.add_assignment("R2", "P2")  # P2 holds R2
    graph.add_request("P1", "R2")     # P1 wants R2
    graph.add_request("P2", "R1")     # P2 wants R1
    
    print("\nDetecting deadlock...")
    cycle = graph.detect_deadlock()
    
    if cycle:
        print(f"  DEADLOCK DETECTED!")
        print(f"  Cycle: {' -> '.join(cycle)} -> {cycle[0]}")
    else:
        print("  No deadlock detected")
    
    return {
        "name": "deadlock_detection",
        "processes": graph.processes,
        "resources": graph.resources,
        "deadlock_cycle": cycle,
    }


def demonstrate_no_deadlock() -> dict:
    """Demonstrate a scenario without deadlock."""
    print("\n" + "=" * 60)
    print("No Deadlock Scenario")
    print("=" * 60)
    
    graph = ResourceAllocationGraph()
    
    print("\nCreating safe scenario:")
    graph.add_assignment("R1", "P1")
    graph.add_assignment("R2", "P2")
    graph.add_request("P1", "R2")
    # P2 doesn't request R1, so no cycle
    
    print("\nDetecting deadlock...")
    cycle = graph.detect_deadlock()
    
    if cycle:
        print(f"  DEADLOCK DETECTED: {cycle}")
    else:
        print("  No deadlock - system is safe")
    
    return {
        "name": "no_deadlock",
        "deadlock_cycle": cycle,
    }


def demonstrate_bankers_algorithm() -> dict:
    """Demonstrate Banker's Algorithm for deadlock avoidance."""
    print("\n" + "=" * 60)
    print("Banker's Algorithm Demonstration")
    print("=" * 60)
    
    # Initialize with available resources
    banker = BankersAlgorithm({"A": 10, "B": 5, "C": 7})
    
    print("\nAdding processes with maximum requirements:")
    banker.add_process("P0", {"A": 7, "B": 5, "C": 3})
    banker.add_process("P1", {"A": 3, "B": 2, "C": 2})
    banker.add_process("P2", {"A": 9, "B": 0, "C": 2})
    banker.add_process("P3", {"A": 2, "B": 2, "C": 2})
    banker.add_process("P4", {"A": 4, "B": 3, "C": 3})
    
    print("\nInitial allocations:")
    banker.allocate("P0", {"A": 0, "B": 1, "C": 0})
    banker.allocate("P1", {"A": 2, "B": 0, "C": 0})
    banker.allocate("P2", {"A": 3, "B": 0, "C": 2})
    banker.allocate("P3", {"A": 2, "B": 1, "C": 1})
    banker.allocate("P4", {"A": 0, "B": 0, "C": 2})
    
    print(f"\nAvailable after initial allocation: {banker.available}")
    
    print("\nChecking if current state is safe:")
    is_safe = banker.is_safe_state()
    
    print("\nTrying additional allocation for P1:")
    banker.allocate("P1", {"A": 1, "B": 0, "C": 2})
    
    return {
        "name": "bankers_algorithm",
        "is_safe": is_safe,
        "available": banker.available,
    }


def main() -> None:
    """Main entry point."""
    results = {}
    
    results["detection"] = demonstrate_deadlock_detection()
    results["no_deadlock"] = demonstrate_no_deadlock()
    results["bankers"] = demonstrate_bankers_algorithm()
    
    print("\n" + "=" * 60)
    print("Visualization JSON Output")
    print("=" * 60)
    
    viz_data = {
        "module": "05_deadlocks",
        "title": "Deadlock Detection and Avoidance",
        "demonstrations": results,
    }
    
    print(json.dumps(viz_data, indent=2, default=str))


if __name__ == "__main__":
    main()
