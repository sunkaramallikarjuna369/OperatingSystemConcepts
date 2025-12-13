"""
01_intro_and_kernel - Exercises

Complete the following exercises to reinforce your understanding of
operating system fundamentals and kernel concepts.

Instructions:
1. Read each function's docstring carefully
2. Implement the function according to the specification
3. Run the tests at the bottom to verify your implementation
4. Each exercise builds on concepts from the visualization
"""

from dataclasses import dataclass
from enum import Enum
from typing import Optional


class PrivilegeLevel(Enum):
    """CPU privilege levels"""
    USER = 3
    KERNEL = 0


@dataclass
class Process:
    """Represents a user process"""
    pid: int
    name: str
    privilege: PrivilegeLevel = PrivilegeLevel.USER


# =============================================================================
# Exercise 1: Identify OS Layer
# =============================================================================

def identify_os_layer(component: str) -> str:
    """
    Given a component name, return which OS layer it belongs to.
    
    Layers (from top to bottom):
    - "application" - User programs (browsers, editors, games)
    - "library" - System libraries (libc, system calls wrappers)
    - "kernel" - OS kernel (scheduler, memory manager, drivers)
    - "hardware" - Physical devices (CPU, RAM, disk)
    
    Args:
        component: Name of the component (case-insensitive)
        
    Returns:
        The layer name as a string
        
    Examples:
        >>> identify_os_layer("web browser")
        "application"
        >>> identify_os_layer("scheduler")
        "kernel"
        >>> identify_os_layer("libc")
        "library"
        >>> identify_os_layer("CPU")
        "hardware"
    """
    # TODO: Implement this function
    # Hint: Create a mapping of known components to their layers
    # Consider using .lower() for case-insensitive matching
    pass


# =============================================================================
# Exercise 2: Simulate Mode Switch
# =============================================================================

def simulate_mode_switch(
    current_mode: PrivilegeLevel,
    operation: str
) -> tuple[PrivilegeLevel, str]:
    """
    Simulate a CPU mode switch based on the requested operation.
    
    Rules:
    - System calls require switching from USER to KERNEL mode
    - Returning from syscall switches from KERNEL to USER mode
    - Invalid operations should raise ValueError
    
    Args:
        current_mode: The current CPU privilege level
        operation: Either "syscall" or "return"
        
    Returns:
        Tuple of (new_mode, description of what happened)
        
    Raises:
        ValueError: If the operation is invalid for the current mode
        
    Examples:
        >>> simulate_mode_switch(PrivilegeLevel.USER, "syscall")
        (PrivilegeLevel.KERNEL, "Switched to kernel mode via trap")
        
        >>> simulate_mode_switch(PrivilegeLevel.KERNEL, "return")
        (PrivilegeLevel.USER, "Returned to user mode")
    """
    # TODO: Implement this function
    # Hint: Check current mode and operation to determine valid transitions
    pass


# =============================================================================
# Exercise 3: System Call Validator
# =============================================================================

VALID_SYSCALLS = {
    "read": {"required_args": ["fd", "buffer", "count"]},
    "write": {"required_args": ["fd", "buffer", "count"]},
    "open": {"required_args": ["path", "flags"]},
    "close": {"required_args": ["fd"]},
    "fork": {"required_args": []},
    "exec": {"required_args": ["path"]},
    "exit": {"required_args": ["status"]},
}


def validate_syscall(syscall_name: str, arguments: dict) -> tuple[bool, str]:
    """
    Validate a system call request before it reaches the kernel.
    
    This simulates the validation that occurs at the system call interface.
    
    Args:
        syscall_name: Name of the system call
        arguments: Dictionary of arguments provided
        
    Returns:
        Tuple of (is_valid, message)
        - If valid: (True, "System call validated successfully")
        - If invalid syscall: (False, "Unknown system call: {name}")
        - If missing args: (False, "Missing required argument: {arg}")
        
    Examples:
        >>> validate_syscall("read", {"fd": 3, "buffer": "0x1000", "count": 100})
        (True, "System call validated successfully")
        
        >>> validate_syscall("read", {"fd": 3})
        (False, "Missing required argument: buffer")
        
        >>> validate_syscall("invalid", {})
        (False, "Unknown system call: invalid")
    """
    # TODO: Implement this function
    # Hint: First check if syscall exists, then check required arguments
    pass


# =============================================================================
# Exercise 4: Kernel Component Router
# =============================================================================

def route_to_kernel_component(syscall_name: str) -> str:
    """
    Determine which kernel component should handle a system call.
    
    Kernel components:
    - "process_manager" - Handles fork, exec, exit, wait
    - "file_system" - Handles open, close, read, write (for files)
    - "memory_manager" - Handles mmap, brk, munmap
    - "network_manager" - Handles socket, connect, send, recv
    
    Args:
        syscall_name: Name of the system call
        
    Returns:
        Name of the kernel component that handles this syscall
        
    Raises:
        ValueError: If the syscall is not recognized
        
    Examples:
        >>> route_to_kernel_component("fork")
        "process_manager"
        >>> route_to_kernel_component("open")
        "file_system"
    """
    # TODO: Implement this function
    # Hint: Create a mapping from syscall names to kernel components
    pass


# =============================================================================
# Exercise 5: Protection Ring Checker
# =============================================================================

def can_access_resource(
    process: Process,
    resource_ring: int
) -> tuple[bool, str]:
    """
    Check if a process can access a resource at a given protection ring.
    
    Protection ring rules:
    - Ring 0 (kernel) can access everything
    - Ring 3 (user) can only access ring 3 resources
    - A process can access resources at its ring level or higher (numerically)
    
    Args:
        process: The process attempting access
        resource_ring: The protection ring of the resource (0-3)
        
    Returns:
        Tuple of (can_access, explanation)
        
    Examples:
        >>> p = Process(pid=1, name="shell", privilege=PrivilegeLevel.USER)
        >>> can_access_resource(p, 3)
        (True, "User process can access user-level resources")
        
        >>> can_access_resource(p, 0)
        (False, "User process cannot access kernel resources")
    """
    # TODO: Implement this function
    # Hint: Compare process privilege level with resource ring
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
    print("\nExercise 1: identify_os_layer")
    try:
        assert identify_os_layer("web browser") == "application"
        assert identify_os_layer("scheduler") == "kernel"
        assert identify_os_layer("libc") == "library"
        assert identify_os_layer("CPU") == "hardware"
        assert identify_os_layer("MEMORY MANAGER") == "kernel"
        print("  PASSED")
    except (AssertionError, TypeError):
        print("  FAILED - Check your implementation")
    
    # Test Exercise 2
    print("\nExercise 2: simulate_mode_switch")
    try:
        result = simulate_mode_switch(PrivilegeLevel.USER, "syscall")
        assert result[0] == PrivilegeLevel.KERNEL
        
        result = simulate_mode_switch(PrivilegeLevel.KERNEL, "return")
        assert result[0] == PrivilegeLevel.USER
        
        try:
            simulate_mode_switch(PrivilegeLevel.USER, "return")
            print("  FAILED - Should raise ValueError")
        except ValueError:
            pass
        
        print("  PASSED")
    except (AssertionError, TypeError):
        print("  FAILED - Check your implementation")
    
    # Test Exercise 3
    print("\nExercise 3: validate_syscall")
    try:
        valid, msg = validate_syscall("read", {"fd": 3, "buffer": "0x1000", "count": 100})
        assert valid is True
        
        valid, msg = validate_syscall("read", {"fd": 3})
        assert valid is False
        assert "buffer" in msg or "count" in msg
        
        valid, msg = validate_syscall("invalid_call", {})
        assert valid is False
        assert "Unknown" in msg
        
        print("  PASSED")
    except (AssertionError, TypeError):
        print("  FAILED - Check your implementation")
    
    # Test Exercise 4
    print("\nExercise 4: route_to_kernel_component")
    try:
        assert route_to_kernel_component("fork") == "process_manager"
        assert route_to_kernel_component("open") == "file_system"
        assert route_to_kernel_component("mmap") == "memory_manager"
        assert route_to_kernel_component("socket") == "network_manager"
        print("  PASSED")
    except (AssertionError, TypeError, ValueError):
        print("  FAILED - Check your implementation")
    
    # Test Exercise 5
    print("\nExercise 5: can_access_resource")
    try:
        user_proc = Process(pid=1, name="shell", privilege=PrivilegeLevel.USER)
        kernel_proc = Process(pid=0, name="init", privilege=PrivilegeLevel.KERNEL)
        
        can, _ = can_access_resource(user_proc, 3)
        assert can is True
        
        can, _ = can_access_resource(user_proc, 0)
        assert can is False
        
        can, _ = can_access_resource(kernel_proc, 0)
        assert can is True
        
        can, _ = can_access_resource(kernel_proc, 3)
        assert can is True
        
        print("  PASSED")
    except (AssertionError, TypeError):
        print("  FAILED - Check your implementation")
    
    print("\n" + "=" * 60)
    print("Test run complete!")
    print("=" * 60)


if __name__ == "__main__":
    run_tests()
