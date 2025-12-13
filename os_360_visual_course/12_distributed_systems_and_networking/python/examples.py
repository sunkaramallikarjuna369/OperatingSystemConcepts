"""
12_distributed_systems_and_networking - Python Examples

This module demonstrates distributed systems concepts including
message passing, logical clocks, and leader election.
"""

from dataclasses import dataclass, field
from typing import Optional, Callable
from enum import Enum
import json
import random


class NodeStatus(Enum):
    ONLINE = "online"
    OFFLINE = "offline"
    ELECTING = "electing"


@dataclass
class Message:
    """Represents a network message."""
    sender: str
    receiver: str
    content: str
    timestamp: int


@dataclass
class Node:
    """Represents a node in a distributed system."""
    node_id: str
    name: str
    status: NodeStatus = NodeStatus.ONLINE
    logical_clock: int = 0
    is_leader: bool = False
    neighbors: list[str] = field(default_factory=list)


class LamportClock:
    """
    Implements Lamport logical clocks.
    
    Logical clocks provide a way to order events in a distributed
    system without synchronized physical clocks.
    """
    
    def __init__(self):
        self.time = 0
    
    def tick(self) -> int:
        """Increment clock for local event."""
        self.time += 1
        return self.time
    
    def send(self) -> int:
        """Get timestamp for sending a message."""
        self.time += 1
        return self.time
    
    def receive(self, msg_timestamp: int) -> int:
        """Update clock on receiving a message."""
        self.time = max(self.time, msg_timestamp) + 1
        return self.time


class DistributedSystem:
    """
    Simulates a distributed system with multiple nodes.
    """
    
    def __init__(self):
        self.nodes: dict[str, Node] = {}
        self.clocks: dict[str, LamportClock] = {}
        self.message_log: list[Message] = []
        self.log: list[str] = []
    
    def add_node(self, node_id: str, name: str, neighbors: list[str]) -> None:
        """Add a node to the system."""
        self.nodes[node_id] = Node(node_id, name, neighbors=neighbors)
        self.clocks[node_id] = LamportClock()
        self._log(f"Added node: {name} ({node_id})")
    
    def send_message(self, sender_id: str, receiver_id: str, content: str) -> Optional[Message]:
        """Send a message between nodes."""
        sender = self.nodes.get(sender_id)
        receiver = self.nodes.get(receiver_id)
        
        if not sender or not receiver:
            self._log(f"Error: Invalid sender or receiver")
            return None
        
        if sender.status != NodeStatus.ONLINE:
            self._log(f"Error: Sender {sender.name} is offline")
            return None
        
        # Get send timestamp
        timestamp = self.clocks[sender_id].send()
        sender.logical_clock = timestamp
        
        msg = Message(sender_id, receiver_id, content, timestamp)
        self.message_log.append(msg)
        
        self._log(f"SEND: {sender.name} -> {receiver.name}: '{content}' (t={timestamp})")
        
        # Simulate receive
        if receiver.status == NodeStatus.ONLINE:
            recv_time = self.clocks[receiver_id].receive(timestamp)
            receiver.logical_clock = recv_time
            self._log(f"RECV: {receiver.name} received message (t={recv_time})")
        else:
            self._log(f"DROPPED: {receiver.name} is offline")
        
        return msg
    
    def fail_node(self, node_id: str) -> None:
        """Simulate node failure."""
        node = self.nodes.get(node_id)
        if node:
            node.status = NodeStatus.OFFLINE
            self._log(f"FAILURE: {node.name} went offline")
            
            if node.is_leader:
                node.is_leader = False
                self._log("Leader failed! Election needed.")
    
    def recover_node(self, node_id: str) -> None:
        """Recover a failed node."""
        node = self.nodes.get(node_id)
        if node:
            node.status = NodeStatus.ONLINE
            self._log(f"RECOVERY: {node.name} is back online")
    
    def elect_leader(self) -> Optional[str]:
        """
        Simple leader election (bully algorithm simplified).
        
        The node with the highest ID becomes leader.
        """
        self._log("\n--- Starting Leader Election ---")
        
        candidates = [
            node for node in self.nodes.values()
            if node.status == NodeStatus.ONLINE
        ]
        
        if not candidates:
            self._log("No candidates available!")
            return None
        
        # Highest ID wins
        winner = max(candidates, key=lambda n: n.node_id)
        winner.is_leader = True
        
        self._log(f"ELECTED: {winner.name} is the new leader")
        
        # Announce to all nodes
        for node in candidates:
            if node.node_id != winner.node_id:
                self.send_message(winner.node_id, node.node_id, f"I am the leader")
        
        return winner.node_id
    
    def _log(self, message: str) -> None:
        self.log.append(message)
        print(f"  {message}")


def demonstrate_message_passing() -> dict:
    """Demonstrate message passing in distributed systems."""
    print("=" * 60)
    print("Message Passing Demonstration")
    print("=" * 60)
    
    ds = DistributedSystem()
    
    # Create nodes
    ds.add_node("node-1", "Server-1", ["node-2", "node-3"])
    ds.add_node("node-2", "Server-2", ["node-1", "node-3"])
    ds.add_node("node-3", "Server-3", ["node-1", "node-2"])
    
    # Set initial leader
    ds.nodes["node-1"].is_leader = True
    
    print("\nMessage exchange:")
    ds.send_message("node-1", "node-2", "Hello from leader")
    ds.send_message("node-2", "node-3", "Forwarding message")
    ds.send_message("node-3", "node-1", "Acknowledgment")
    
    return {
        "name": "message_passing",
        "messages": len(ds.message_log),
        "final_clocks": {nid: n.logical_clock for nid, n in ds.nodes.items()},
    }


def demonstrate_leader_election() -> dict:
    """Demonstrate leader election."""
    print("\n" + "=" * 60)
    print("Leader Election Demonstration")
    print("=" * 60)
    
    ds = DistributedSystem()
    
    # Create nodes
    ds.add_node("node-1", "Server-1", ["node-2", "node-3"])
    ds.add_node("node-2", "Server-2", ["node-1", "node-3"])
    ds.add_node("node-3", "Server-3", ["node-1", "node-2"])
    
    # Initial leader
    ds.nodes["node-3"].is_leader = True
    print("\nInitial leader: Server-3")
    
    # Leader fails
    print("\nSimulating leader failure...")
    ds.fail_node("node-3")
    
    # Election
    new_leader = ds.elect_leader()
    
    return {
        "name": "leader_election",
        "new_leader": new_leader,
    }


def demonstrate_logical_clocks() -> dict:
    """Demonstrate Lamport logical clocks."""
    print("\n" + "=" * 60)
    print("Lamport Logical Clocks Demonstration")
    print("=" * 60)
    
    clock_a = LamportClock()
    clock_b = LamportClock()
    
    events = []
    
    # Process A does local work
    t = clock_a.tick()
    events.append(("A", "local event", t))
    print(f"  A: local event (t={t})")
    
    # A sends to B
    t = clock_a.send()
    events.append(("A", "send to B", t))
    print(f"  A: send to B (t={t})")
    
    # B receives
    t = clock_b.receive(t)
    events.append(("B", "receive from A", t))
    print(f"  B: receive from A (t={t})")
    
    # B does local work
    t = clock_b.tick()
    events.append(("B", "local event", t))
    print(f"  B: local event (t={t})")
    
    # B sends to A
    t = clock_b.send()
    events.append(("B", "send to A", t))
    print(f"  B: send to A (t={t})")
    
    # A receives
    t = clock_a.receive(t)
    events.append(("A", "receive from B", t))
    print(f"  A: receive from B (t={t})")
    
    return {
        "name": "logical_clocks",
        "events": events,
        "final_clock_a": clock_a.time,
        "final_clock_b": clock_b.time,
    }


def main() -> None:
    """Main entry point."""
    results = {}
    
    results["message_passing"] = demonstrate_message_passing()
    results["leader_election"] = demonstrate_leader_election()
    results["logical_clocks"] = demonstrate_logical_clocks()
    
    print("\n" + "=" * 60)
    print("Visualization JSON Output")
    print("=" * 60)
    
    viz_data = {
        "module": "12_distributed_systems_and_networking",
        "title": "Distributed Systems",
        "demonstrations": results,
    }
    
    print(json.dumps(viz_data, indent=2, default=str))


if __name__ == "__main__":
    main()
