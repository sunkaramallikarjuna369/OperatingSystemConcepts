"""
14_linux_internals_and_tools - Exercises

Complete these exercises to master Linux tools and internals.
"""

from typing import Optional
from dataclasses import dataclass


# =============================================================================
# Exercise 1: Parse ps Output
# =============================================================================

@dataclass
class ProcessEntry:
    user: str
    pid: int
    cpu_percent: float
    mem_percent: float
    command: str


def parse_ps_output(output: str) -> list[ProcessEntry]:
    """
    Parse output from 'ps aux' command.
    
    Args:
        output: Raw output from ps aux (with header)
        
    Returns:
        List of ProcessEntry objects
        
    Example:
        >>> output = '''USER       PID %CPU %MEM COMMAND
        ... root         1  0.0  0.1 /sbin/init
        ... user      1234  5.5  2.3 python app.py'''
        >>> entries = parse_ps_output(output)
        >>> entries[0].pid
        1
        >>> entries[1].cpu_percent
        5.5
    """
    # TODO: Implement ps output parsing
    pass


# =============================================================================
# Exercise 2: Calculate Memory Usage
# =============================================================================

def parse_free_output(output: str) -> dict:
    """
    Parse output from 'free' command and calculate usage percentage.
    
    Args:
        output: Raw output from free command
        
    Returns:
        Dictionary with:
        - total_mb: Total memory in MB
        - used_mb: Used memory in MB
        - free_mb: Free memory in MB
        - usage_percent: Percentage of memory used
        
    Example:
        >>> output = '''              total        used        free
        ... Mem:       16384000     8192000     8192000'''
        >>> result = parse_free_output(output)
        >>> result["usage_percent"]
        50.0
    """
    # TODO: Implement free output parsing
    pass


# =============================================================================
# Exercise 3: Parse /proc/PID/status
# =============================================================================

def parse_proc_status(status_content: str) -> dict:
    """
    Parse /proc/PID/status file content.
    
    Args:
        status_content: Content of /proc/PID/status file
        
    Returns:
        Dictionary with parsed fields
        
    Example:
        >>> content = '''Name:   python
        ... State:  S (sleeping)
        ... Pid:    1234
        ... PPid:   1
        ... VmRSS:  12345 kB'''
        >>> result = parse_proc_status(content)
        >>> result["Name"]
        "python"
        >>> result["Pid"]
        1234
    """
    # TODO: Implement /proc/PID/status parsing
    pass


# =============================================================================
# Exercise 4: Analyze strace Output
# =============================================================================

@dataclass
class SyscallEntry:
    name: str
    args: str
    result: int


def parse_strace_output(output: str) -> list[SyscallEntry]:
    """
    Parse strace output into structured syscall entries.
    
    Args:
        output: Raw strace output
        
    Returns:
        List of SyscallEntry objects
        
    Example:
        >>> output = '''read(3, "data", 1024) = 4
        ... write(1, "output", 6) = 6
        ... close(3) = 0'''
        >>> entries = parse_strace_output(output)
        >>> entries[0].name
        "read"
        >>> entries[0].result
        4
    """
    # TODO: Implement strace output parsing
    pass


def count_syscalls(entries: list[SyscallEntry]) -> dict[str, int]:
    """
    Count occurrences of each syscall type.
    
    Args:
        entries: List of SyscallEntry objects
        
    Returns:
        Dictionary mapping syscall name to count
    """
    # TODO: Implement syscall counting
    pass


# =============================================================================
# Exercise 5: Parse vmstat Output
# =============================================================================

def parse_vmstat_output(output: str) -> dict:
    """
    Parse vmstat output.
    
    Args:
        output: Raw vmstat output (header + one data line)
        
    Returns:
        Dictionary with:
        - procs_running: Number of runnable processes
        - procs_blocked: Number of blocked processes
        - memory_free: Free memory in KB
        - swap_in: Swap in rate
        - swap_out: Swap out rate
        - cpu_user: User CPU percentage
        - cpu_system: System CPU percentage
        - cpu_idle: Idle CPU percentage
        
    Example:
        >>> output = '''procs memory swap io system cpu
        ...  r  b  swpd  free  si  so  bi  bo  in  cs us sy id wa
        ...  1  0  1024 4096   0   0  10  20 100 200 15  5 80  0'''
        >>> result = parse_vmstat_output(output)
        >>> result["procs_running"]
        1
        >>> result["cpu_idle"]
        80
    """
    # TODO: Implement vmstat output parsing
    pass


# =============================================================================
# Exercise 6: Find Process by Port
# =============================================================================

def find_process_by_port(netstat_output: str, port: int) -> Optional[int]:
    """
    Find PID of process listening on a specific port.
    
    Args:
        netstat_output: Output from 'netstat -tlnp'
        port: Port number to search for
        
    Returns:
        PID of process, or None if not found
        
    Example:
        >>> output = '''Proto Local Address  PID/Program
        ... tcp   0.0.0.0:22     123/sshd
        ... tcp   0.0.0.0:80     456/nginx'''
        >>> find_process_by_port(output, 80)
        456
        >>> find_process_by_port(output, 443)
        None
    """
    # TODO: Implement port-to-process lookup
    pass


# =============================================================================
# Exercise 7: Calculate Load Average Status
# =============================================================================

def analyze_load_average(
    load_1min: float,
    load_5min: float,
    load_15min: float,
    num_cpus: int
) -> dict:
    """
    Analyze system load average.
    
    Args:
        load_1min: 1-minute load average
        load_5min: 5-minute load average
        load_15min: 15-minute load average
        num_cpus: Number of CPU cores
        
    Returns:
        Dictionary with:
        - status: "healthy", "moderate", or "overloaded"
        - per_cpu_load: Load per CPU (1min / num_cpus)
        - trend: "increasing", "decreasing", or "stable"
        
    Rules:
        - per_cpu_load < 0.7: healthy
        - per_cpu_load < 1.0: moderate
        - per_cpu_load >= 1.0: overloaded
        
    Example:
        >>> analyze_load_average(2.0, 1.5, 1.0, 4)
        {"status": "healthy", "per_cpu_load": 0.5, "trend": "increasing"}
    """
    # TODO: Implement load average analysis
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
    print("\nExercise 1: parse_ps_output")
    try:
        output = """USER       PID %CPU %MEM COMMAND
root         1  0.0  0.1 /sbin/init
user      1234  5.5  2.3 python app.py"""
        entries = parse_ps_output(output)
        assert len(entries) == 2
        assert entries[0].pid == 1
        assert entries[1].cpu_percent == 5.5
        print("  PASSED")
    except (AssertionError, TypeError, AttributeError):
        print("  FAILED - Check your implementation")
    
    # Test Exercise 2
    print("\nExercise 2: parse_free_output")
    try:
        output = """              total        used        free
Mem:       16384000     8192000     8192000"""
        result = parse_free_output(output)
        assert result["usage_percent"] == 50.0
        print("  PASSED")
    except (AssertionError, TypeError, KeyError):
        print("  FAILED - Check your implementation")
    
    # Test Exercise 3
    print("\nExercise 3: parse_proc_status")
    try:
        content = """Name:	python
State:	S (sleeping)
Pid:	1234
PPid:	1
VmRSS:	12345 kB"""
        result = parse_proc_status(content)
        assert result["Name"] == "python"
        assert result["Pid"] == 1234
        print("  PASSED")
    except (AssertionError, TypeError, KeyError):
        print("  FAILED - Check your implementation")
    
    # Test Exercise 4
    print("\nExercise 4: parse_strace_output")
    try:
        output = """read(3, "data", 1024) = 4
write(1, "output", 6) = 6
close(3) = 0"""
        entries = parse_strace_output(output)
        assert len(entries) == 3
        assert entries[0].name == "read"
        assert entries[0].result == 4
        
        counts = count_syscalls(entries)
        assert counts["read"] == 1
        print("  PASSED")
    except (AssertionError, TypeError, AttributeError, KeyError):
        print("  FAILED - Check your implementation")
    
    # Test Exercise 5
    print("\nExercise 5: parse_vmstat_output")
    try:
        output = """procs memory swap io system cpu
 r  b  swpd  free  si  so  bi  bo  in  cs us sy id wa
 1  0  1024 4096   0   0  10  20 100 200 15  5 80  0"""
        result = parse_vmstat_output(output)
        assert result["procs_running"] == 1
        assert result["cpu_idle"] == 80
        print("  PASSED")
    except (AssertionError, TypeError, KeyError):
        print("  FAILED - Check your implementation")
    
    # Test Exercise 6
    print("\nExercise 6: find_process_by_port")
    try:
        output = """Proto Local Address  PID/Program
tcp   0.0.0.0:22     123/sshd
tcp   0.0.0.0:80     456/nginx"""
        assert find_process_by_port(output, 80) == 456
        assert find_process_by_port(output, 443) is None
        print("  PASSED")
    except (AssertionError, TypeError):
        print("  FAILED - Check your implementation")
    
    # Test Exercise 7
    print("\nExercise 7: analyze_load_average")
    try:
        result = analyze_load_average(2.0, 1.5, 1.0, 4)
        assert result["status"] == "healthy"
        assert result["per_cpu_load"] == 0.5
        assert result["trend"] == "increasing"
        print("  PASSED")
    except (AssertionError, TypeError, KeyError):
        print("  FAILED - Check your implementation")
    
    print("\n" + "=" * 60)
    print("Test run complete!")
    print("=" * 60)


if __name__ == "__main__":
    run_tests()
