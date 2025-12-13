"""
13_virtualization_and_containers - Exercises

Complete these exercises to master virtualization concepts.
"""

from typing import Optional
from dataclasses import dataclass


# =============================================================================
# Exercise 1: VM Resource Allocation
# =============================================================================

def can_allocate_vm(
    host_cpus: int,
    host_memory_mb: int,
    used_cpus: int,
    used_memory_mb: int,
    requested_cpus: int,
    requested_memory_mb: int
) -> bool:
    """
    Check if a VM can be allocated on a host.
    
    Args:
        host_cpus: Total CPUs on host
        host_memory_mb: Total memory on host (MB)
        used_cpus: Currently used CPUs
        used_memory_mb: Currently used memory (MB)
        requested_cpus: CPUs requested for new VM
        requested_memory_mb: Memory requested for new VM (MB)
        
    Returns:
        True if VM can be allocated, False otherwise
        
    Example:
        >>> can_allocate_vm(16, 32768, 8, 16384, 4, 8192)
        True
        >>> can_allocate_vm(16, 32768, 14, 30000, 4, 8192)
        False
    """
    # TODO: Implement allocation check
    pass


# =============================================================================
# Exercise 2: Container Resource Limits
# =============================================================================

@dataclass
class CgroupLimits:
    cpu_shares: int  # Relative CPU weight (default 1024)
    cpu_quota: int   # CPU quota in microseconds per period
    cpu_period: int  # CPU period in microseconds (default 100000)
    memory_limit_bytes: int
    memory_swap_limit_bytes: int


def calculate_cpu_limit(cgroup: CgroupLimits) -> float:
    """
    Calculate effective CPU limit from cgroup settings.
    
    CPU limit = cpu_quota / cpu_period
    
    Args:
        cgroup: Cgroup limits configuration
        
    Returns:
        Effective CPU limit (e.g., 1.5 means 1.5 CPU cores)
        
    Example:
        >>> cgroup = CgroupLimits(1024, 150000, 100000, 0, 0)
        >>> calculate_cpu_limit(cgroup)
        1.5
    """
    # TODO: Implement CPU limit calculation
    pass


def memory_limit_exceeded(cgroup: CgroupLimits, current_usage_bytes: int) -> bool:
    """
    Check if memory limit is exceeded.
    
    Args:
        cgroup: Cgroup limits configuration
        current_usage_bytes: Current memory usage in bytes
        
    Returns:
        True if limit exceeded, False otherwise
    """
    # TODO: Implement memory limit check
    pass


# =============================================================================
# Exercise 3: Namespace Isolation
# =============================================================================

def create_namespace_mapping(
    host_uid: int,
    container_uid: int,
    range_size: int
) -> dict:
    """
    Create a user namespace UID mapping.
    
    Maps container UIDs to host UIDs for isolation.
    
    Args:
        host_uid: Starting UID on host
        container_uid: Starting UID in container
        range_size: Number of UIDs to map
        
    Returns:
        Dictionary with mapping details
        
    Example:
        >>> create_namespace_mapping(100000, 0, 65536)
        {
            "host_start": 100000,
            "container_start": 0,
            "range": 65536,
            "mapping": "0:100000:65536"
        }
    """
    # TODO: Implement namespace mapping
    pass


# =============================================================================
# Exercise 4: Image Layer Calculation
# =============================================================================

def calculate_image_size(layers: list[tuple[str, int, bool]]) -> dict:
    """
    Calculate container image size with layer sharing.
    
    Args:
        layers: List of (layer_id, size_bytes, is_shared) tuples
        
    Returns:
        Dictionary with:
        - total_size: Sum of all layer sizes
        - unique_size: Size of non-shared layers
        - shared_size: Size of shared layers
        
    Example:
        >>> layers = [
        ...     ("base", 100_000_000, True),
        ...     ("deps", 50_000_000, True),
        ...     ("app", 10_000_000, False),
        ... ]
        >>> calculate_image_size(layers)
        {"total_size": 160000000, "unique_size": 10000000, "shared_size": 150000000}
    """
    # TODO: Implement image size calculation
    pass


# =============================================================================
# Exercise 5: VM Live Migration Check
# =============================================================================

def can_live_migrate(
    source_host: dict,
    target_host: dict,
    vm: dict
) -> tuple[bool, str]:
    """
    Check if a VM can be live migrated to target host.
    
    Requirements:
    - Target must have enough free resources
    - Target must support same CPU features
    - Network connectivity must exist
    
    Args:
        source_host: Source host info {"cpus": int, "memory_mb": int, "cpu_features": set}
        target_host: Target host info (same structure)
        vm: VM info {"vcpus": int, "memory_mb": int, "required_features": set}
        
    Returns:
        Tuple of (can_migrate, reason)
        
    Example:
        >>> source = {"cpus": 16, "memory_mb": 32768, "cpu_features": {"avx", "sse4"}}
        >>> target = {"cpus": 8, "memory_mb": 16384, "cpu_features": {"avx", "sse4"}}
        >>> vm = {"vcpus": 4, "memory_mb": 8192, "required_features": {"avx"}}
        >>> can_live_migrate(source, target, vm)
        (True, "Migration possible")
    """
    # TODO: Implement migration check
    pass


# =============================================================================
# Exercise 6: Container Orchestration Scheduling
# =============================================================================

def schedule_container(
    nodes: list[dict],
    container: dict
) -> Optional[str]:
    """
    Schedule a container to the best available node.
    
    Scheduling strategy: Choose node with most available resources
    that meets container requirements.
    
    Args:
        nodes: List of node info dicts:
            {"id": str, "cpu_available": float, "memory_available_mb": int, "labels": set}
        container: Container requirements:
            {"cpu_request": float, "memory_request_mb": int, "node_selector": set}
            
    Returns:
        Node ID to schedule on, or None if no suitable node
        
    Example:
        >>> nodes = [
        ...     {"id": "node1", "cpu_available": 2.0, "memory_available_mb": 4096, "labels": {"gpu"}},
        ...     {"id": "node2", "cpu_available": 4.0, "memory_available_mb": 8192, "labels": set()},
        ... ]
        >>> container = {"cpu_request": 1.0, "memory_request_mb": 2048, "node_selector": set()}
        >>> schedule_container(nodes, container)
        "node2"  # Has more resources
    """
    # TODO: Implement container scheduling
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
    print("\nExercise 1: can_allocate_vm")
    try:
        assert can_allocate_vm(16, 32768, 8, 16384, 4, 8192) is True
        assert can_allocate_vm(16, 32768, 14, 30000, 4, 8192) is False
        print("  PASSED")
    except (AssertionError, TypeError):
        print("  FAILED - Check your implementation")
    
    # Test Exercise 2
    print("\nExercise 2: calculate_cpu_limit")
    try:
        cgroup = CgroupLimits(1024, 150000, 100000, 0, 0)
        assert calculate_cpu_limit(cgroup) == 1.5
        
        cgroup2 = CgroupLimits(1024, 50000, 100000, 1073741824, 0)
        assert memory_limit_exceeded(cgroup2, 2000000000) is True
        print("  PASSED")
    except (AssertionError, TypeError):
        print("  FAILED - Check your implementation")
    
    # Test Exercise 3
    print("\nExercise 3: create_namespace_mapping")
    try:
        result = create_namespace_mapping(100000, 0, 65536)
        assert result["host_start"] == 100000
        assert result["container_start"] == 0
        assert result["range"] == 65536
        print("  PASSED")
    except (AssertionError, TypeError, KeyError):
        print("  FAILED - Check your implementation")
    
    # Test Exercise 4
    print("\nExercise 4: calculate_image_size")
    try:
        layers = [
            ("base", 100_000_000, True),
            ("deps", 50_000_000, True),
            ("app", 10_000_000, False),
        ]
        result = calculate_image_size(layers)
        assert result["total_size"] == 160_000_000
        assert result["unique_size"] == 10_000_000
        print("  PASSED")
    except (AssertionError, TypeError, KeyError):
        print("  FAILED - Check your implementation")
    
    # Test Exercise 5
    print("\nExercise 5: can_live_migrate")
    try:
        source = {"cpus": 16, "memory_mb": 32768, "cpu_features": {"avx", "sse4"}}
        target = {"cpus": 8, "memory_mb": 16384, "cpu_features": {"avx", "sse4"}}
        vm = {"vcpus": 4, "memory_mb": 8192, "required_features": {"avx"}}
        can, reason = can_live_migrate(source, target, vm)
        assert can is True
        print("  PASSED")
    except (AssertionError, TypeError):
        print("  FAILED - Check your implementation")
    
    # Test Exercise 6
    print("\nExercise 6: schedule_container")
    try:
        nodes = [
            {"id": "node1", "cpu_available": 2.0, "memory_available_mb": 4096, "labels": {"gpu"}},
            {"id": "node2", "cpu_available": 4.0, "memory_available_mb": 8192, "labels": set()},
        ]
        container = {"cpu_request": 1.0, "memory_request_mb": 2048, "node_selector": set()}
        result = schedule_container(nodes, container)
        assert result == "node2"
        print("  PASSED")
    except (AssertionError, TypeError):
        print("  FAILED - Check your implementation")
    
    print("\n" + "=" * 60)
    print("Test run complete!")
    print("=" * 60)


if __name__ == "__main__":
    run_tests()
