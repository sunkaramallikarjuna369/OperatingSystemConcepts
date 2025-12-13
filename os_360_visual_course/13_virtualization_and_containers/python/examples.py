"""
13_virtualization_and_containers - Python Examples

This module demonstrates virtualization and container concepts.
"""

from dataclasses import dataclass, field
from typing import Optional
from enum import Enum
import json


class VMState(Enum):
    STOPPED = "stopped"
    RUNNING = "running"
    PAUSED = "paused"


class ContainerState(Enum):
    CREATED = "created"
    RUNNING = "running"
    PAUSED = "paused"
    STOPPED = "stopped"


@dataclass
class VirtualMachine:
    """Represents a virtual machine."""
    vm_id: str
    name: str
    vcpus: int
    memory_mb: int
    disk_gb: int
    guest_os: str
    state: VMState = VMState.STOPPED


@dataclass
class Container:
    """Represents a container."""
    container_id: str
    name: str
    image: str
    cpu_limit: float  # CPU cores
    memory_limit_mb: int
    state: ContainerState = ContainerState.CREATED
    ports: list[tuple[int, int]] = field(default_factory=list)


@dataclass
class PhysicalHost:
    """Represents a physical host machine."""
    host_id: str
    name: str
    total_cpus: int
    total_memory_mb: int
    total_disk_gb: int
    vms: list[VirtualMachine] = field(default_factory=list)
    containers: list[Container] = field(default_factory=list)


class Hypervisor:
    """
    Simulates a Type 2 hypervisor managing VMs.
    """
    
    def __init__(self, host: PhysicalHost):
        self.host = host
        self.log: list[str] = []
    
    def create_vm(self, name: str, vcpus: int, memory_mb: int, disk_gb: int, guest_os: str) -> Optional[VirtualMachine]:
        """Create a new virtual machine."""
        # Check resources
        used_cpus = sum(vm.vcpus for vm in self.host.vms if vm.state == VMState.RUNNING)
        used_memory = sum(vm.memory_mb for vm in self.host.vms if vm.state == VMState.RUNNING)
        
        if used_cpus + vcpus > self.host.total_cpus:
            self._log(f"ERROR: Not enough CPUs for VM {name}")
            return None
        
        if used_memory + memory_mb > self.host.total_memory_mb:
            self._log(f"ERROR: Not enough memory for VM {name}")
            return None
        
        vm = VirtualMachine(
            vm_id=f"vm-{len(self.host.vms) + 1}",
            name=name,
            vcpus=vcpus,
            memory_mb=memory_mb,
            disk_gb=disk_gb,
            guest_os=guest_os,
        )
        
        self.host.vms.append(vm)
        self._log(f"Created VM: {name} ({vcpus} vCPUs, {memory_mb}MB RAM, {guest_os})")
        return vm
    
    def start_vm(self, vm_id: str) -> bool:
        """Start a virtual machine."""
        vm = next((v for v in self.host.vms if v.vm_id == vm_id), None)
        if not vm:
            self._log(f"ERROR: VM {vm_id} not found")
            return False
        
        if vm.state == VMState.RUNNING:
            self._log(f"VM {vm.name} is already running")
            return True
        
        vm.state = VMState.RUNNING
        self._log(f"Started VM: {vm.name}")
        self._log(f"  - Allocating {vm.vcpus} vCPUs")
        self._log(f"  - Allocating {vm.memory_mb}MB RAM")
        self._log(f"  - Booting {vm.guest_os}...")
        return True
    
    def stop_vm(self, vm_id: str) -> bool:
        """Stop a virtual machine."""
        vm = next((v for v in self.host.vms if v.vm_id == vm_id), None)
        if not vm:
            return False
        
        vm.state = VMState.STOPPED
        self._log(f"Stopped VM: {vm.name}")
        return True
    
    def _log(self, message: str) -> None:
        self.log.append(message)
        print(f"  [Hypervisor] {message}")


class ContainerRuntime:
    """
    Simulates a container runtime (like Docker).
    """
    
    def __init__(self, host: PhysicalHost):
        self.host = host
        self.log: list[str] = []
    
    def create_container(
        self,
        name: str,
        image: str,
        cpu_limit: float = 1.0,
        memory_limit_mb: int = 512,
        ports: list[tuple[int, int]] = None
    ) -> Container:
        """Create a new container."""
        container = Container(
            container_id=f"container-{len(self.host.containers) + 1}",
            name=name,
            image=image,
            cpu_limit=cpu_limit,
            memory_limit_mb=memory_limit_mb,
            ports=ports or [],
        )
        
        self.host.containers.append(container)
        self._log(f"Created container: {name} (image: {image})")
        return container
    
    def start_container(self, container_id: str) -> bool:
        """Start a container."""
        container = next((c for c in self.host.containers if c.container_id == container_id), None)
        if not container:
            self._log(f"ERROR: Container {container_id} not found")
            return False
        
        self._log(f"Starting container: {container.name}")
        self._log(f"  - Setting up namespaces (PID, NET, MNT, UTS, IPC)")
        self._log(f"  - Applying cgroups (CPU: {container.cpu_limit}, MEM: {container.memory_limit_mb}MB)")
        self._log(f"  - Mounting image layers")
        
        container.state = ContainerState.RUNNING
        self._log(f"Container {container.name} is running")
        return True
    
    def stop_container(self, container_id: str) -> bool:
        """Stop a container."""
        container = next((c for c in self.host.containers if c.container_id == container_id), None)
        if not container:
            return False
        
        container.state = ContainerState.STOPPED
        self._log(f"Stopped container: {container.name}")
        return True
    
    def _log(self, message: str) -> None:
        self.log.append(message)
        print(f"  [Container] {message}")


def demonstrate_virtualization() -> dict:
    """Demonstrate virtual machine management."""
    print("=" * 60)
    print("Virtual Machine Demonstration")
    print("=" * 60)
    
    host = PhysicalHost(
        host_id="host-1",
        name="Physical Server 1",
        total_cpus=16,
        total_memory_mb=32768,
        total_disk_gb=1000,
    )
    
    hypervisor = Hypervisor(host)
    
    # Create VMs
    vm1 = hypervisor.create_vm("Web Server", 4, 8192, 100, "Ubuntu 22.04")
    vm2 = hypervisor.create_vm("Database", 8, 16384, 500, "CentOS 8")
    
    # Start VMs
    print("\nStarting VMs:")
    hypervisor.start_vm(vm1.vm_id)
    hypervisor.start_vm(vm2.vm_id)
    
    return {
        "name": "virtualization_demo",
        "host": host.name,
        "vms_created": len(host.vms),
    }


def demonstrate_containers() -> dict:
    """Demonstrate container management."""
    print("\n" + "=" * 60)
    print("Container Demonstration")
    print("=" * 60)
    
    host = PhysicalHost(
        host_id="host-2",
        name="Container Host",
        total_cpus=8,
        total_memory_mb=16384,
        total_disk_gb=500,
    )
    
    runtime = ContainerRuntime(host)
    
    # Create containers
    nginx = runtime.create_container("nginx", "nginx:latest", 0.5, 256, [(80, 8080)])
    redis = runtime.create_container("redis", "redis:alpine", 0.5, 512)
    app = runtime.create_container("myapp", "myapp:v1", 1.0, 1024, [(3000, 3000)])
    
    # Start containers
    print("\nStarting containers:")
    runtime.start_container(nginx.container_id)
    runtime.start_container(redis.container_id)
    runtime.start_container(app.container_id)
    
    return {
        "name": "container_demo",
        "host": host.name,
        "containers_created": len(host.containers),
    }


def compare_vm_vs_container() -> dict:
    """Compare VMs and containers."""
    print("\n" + "=" * 60)
    print("VM vs Container Comparison")
    print("=" * 60)
    
    comparison = {
        "startup_time": {"vm": "minutes", "container": "seconds"},
        "isolation": {"vm": "full (separate kernel)", "container": "process-level (shared kernel)"},
        "overhead": {"vm": "high (full OS)", "container": "low (shared OS)"},
        "portability": {"vm": "limited", "container": "high (images)"},
        "resource_usage": {"vm": "heavy", "container": "light"},
        "security": {"vm": "stronger isolation", "container": "depends on config"},
    }
    
    print("\nComparison:")
    for aspect, values in comparison.items():
        print(f"  {aspect}:")
        print(f"    VM: {values['vm']}")
        print(f"    Container: {values['container']}")
    
    return comparison


def main() -> None:
    """Main entry point."""
    results = {}
    
    results["virtualization"] = demonstrate_virtualization()
    results["containers"] = demonstrate_containers()
    results["comparison"] = compare_vm_vs_container()
    
    print("\n" + "=" * 60)
    print("Visualization JSON Output")
    print("=" * 60)
    
    viz_data = {
        "module": "13_virtualization_and_containers",
        "title": "Virtualization and Containers",
        "demonstrations": results,
    }
    
    print(json.dumps(viz_data, indent=2, default=str))


if __name__ == "__main__":
    main()
