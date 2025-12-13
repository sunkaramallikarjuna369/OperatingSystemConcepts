"""
14_linux_internals_and_tools - Python Examples

This module demonstrates Linux system tools and kernel interfaces.
"""

from dataclasses import dataclass
from typing import Optional
import json
import os


@dataclass
class ProcessInfo:
    """Information about a process."""
    pid: int
    ppid: int
    user: str
    cpu_percent: float
    mem_percent: float
    command: str
    state: str


@dataclass
class MemoryInfo:
    """System memory information."""
    total_mb: int
    used_mb: int
    free_mb: int
    buffers_mb: int
    cached_mb: int
    swap_total_mb: int
    swap_used_mb: int


@dataclass
class DiskStats:
    """Disk I/O statistics."""
    device: str
    reads_per_sec: float
    writes_per_sec: float
    read_kb_per_sec: float
    write_kb_per_sec: float


class LinuxToolSimulator:
    """
    Simulates Linux command-line tools.
    
    Demonstrates how various tools work without requiring actual Linux.
    """
    
    def __init__(self):
        self.log: list[str] = []
        self._init_sample_data()
    
    def _init_sample_data(self):
        """Initialize sample data for demonstrations."""
        self.processes = [
            ProcessInfo(1, 0, "root", 0.0, 0.1, "/sbin/init", "S"),
            ProcessInfo(123, 1, "root", 0.5, 0.3, "/usr/sbin/sshd", "S"),
            ProcessInfo(456, 1, "www-data", 2.5, 1.2, "/usr/sbin/nginx", "S"),
            ProcessInfo(789, 456, "www-data", 1.0, 0.8, "nginx: worker", "S"),
            ProcessInfo(1001, 1, "user", 15.2, 5.5, "/usr/bin/python3 app.py", "R"),
            ProcessInfo(1002, 1001, "user", 0.0, 0.2, "python3 worker.py", "S"),
        ]
        
        self.memory = MemoryInfo(
            total_mb=16384,
            used_mb=8192,
            free_mb=4096,
            buffers_mb=512,
            cached_mb=3584,
            swap_total_mb=4096,
            swap_used_mb=256,
        )
        
        self.disks = [
            DiskStats("sda", 45.2, 120.5, 1808.0, 4820.0),
            DiskStats("sdb", 10.1, 5.3, 404.0, 212.0),
        ]
    
    def ps_aux(self) -> str:
        """Simulate 'ps aux' command."""
        self._log("Running: ps aux")
        
        output = ["USER       PID %CPU %MEM COMMAND"]
        for p in self.processes:
            output.append(f"{p.user:10} {p.pid:5} {p.cpu_percent:4.1f} {p.mem_percent:4.1f} {p.command}")
        
        return "\n".join(output)
    
    def top_output(self) -> str:
        """Simulate 'top' command output."""
        self._log("Running: top")
        
        total_cpu = sum(p.cpu_percent for p in self.processes)
        running = sum(1 for p in self.processes if p.state == "R")
        sleeping = sum(1 for p in self.processes if p.state == "S")
        
        output = [
            f"top - 12:00:00 up 10 days, 5:30, 2 users",
            f"Tasks: {len(self.processes)} total, {running} running, {sleeping} sleeping",
            f"%Cpu(s): {total_cpu:.1f} us, 2.0 sy, 0.0 ni, {100-total_cpu-2:.1f} id",
            f"MiB Mem: {self.memory.total_mb} total, {self.memory.free_mb} free, {self.memory.used_mb} used",
            f"MiB Swap: {self.memory.swap_total_mb} total, {self.memory.swap_total_mb - self.memory.swap_used_mb} free",
            "",
            "  PID USER      %CPU %MEM COMMAND",
        ]
        
        for p in sorted(self.processes, key=lambda x: x.cpu_percent, reverse=True)[:5]:
            output.append(f"{p.pid:5} {p.user:9} {p.cpu_percent:5.1f} {p.mem_percent:4.1f} {p.command}")
        
        return "\n".join(output)
    
    def free_h(self) -> str:
        """Simulate 'free -h' command."""
        self._log("Running: free -h")
        
        output = [
            "              total        used        free      shared  buff/cache   available",
            f"Mem:          {self.memory.total_mb//1024}Gi       {self.memory.used_mb//1024}Gi       {self.memory.free_mb//1024}Gi       0.5Gi       {(self.memory.buffers_mb + self.memory.cached_mb)//1024}Gi       {(self.memory.free_mb + self.memory.cached_mb)//1024}Gi",
            f"Swap:         {self.memory.swap_total_mb//1024}Gi       {self.memory.swap_used_mb//1024}Gi       {(self.memory.swap_total_mb - self.memory.swap_used_mb)//1024}Gi",
        ]
        
        return "\n".join(output)
    
    def vmstat(self) -> str:
        """Simulate 'vmstat' command."""
        self._log("Running: vmstat")
        
        output = [
            "procs -----------memory---------- ---swap-- -----io---- -system-- ------cpu-----",
            " r  b   swpd   free   buff  cache   si   so    bi    bo   in   cs us sy id wa st",
            f" 1  0  {self.memory.swap_used_mb*1024:6} {self.memory.free_mb*1024:6} {self.memory.buffers_mb*1024:5} {self.memory.cached_mb*1024:6}    0    0   120   450  500  800 15  3 82  0  0",
        ]
        
        return "\n".join(output)
    
    def iostat(self) -> str:
        """Simulate 'iostat' command."""
        self._log("Running: iostat -x")
        
        output = [
            "Device            r/s     w/s     rkB/s     wkB/s   await  %util",
        ]
        
        for d in self.disks:
            output.append(f"{d.device:15} {d.reads_per_sec:7.2f} {d.writes_per_sec:7.2f} {d.read_kb_per_sec:9.2f} {d.write_kb_per_sec:9.2f}   2.50  15.00")
        
        return "\n".join(output)
    
    def strace_simulation(self, pid: int) -> str:
        """Simulate 'strace' output."""
        self._log(f"Running: strace -p {pid}")
        
        syscalls = [
            f"read(3, \"HTTP/1.1 200 OK\\r\\n\", 4096) = 128",
            f"write(4, \"{{\\\"status\\\": \\\"ok\\\"}}\", 18) = 18",
            f"epoll_wait(5, [{{EPOLLIN, {{u32=3}}}}], 128, 1000) = 1",
            f"accept4(3, {{sa_family=AF_INET}}, [16], SOCK_CLOEXEC) = 6",
            f"close(6) = 0",
        ]
        
        return "\n".join(syscalls)
    
    def proc_meminfo(self) -> str:
        """Simulate reading /proc/meminfo."""
        self._log("Reading: /proc/meminfo")
        
        output = [
            f"MemTotal:       {self.memory.total_mb * 1024} kB",
            f"MemFree:        {self.memory.free_mb * 1024} kB",
            f"MemAvailable:   {(self.memory.free_mb + self.memory.cached_mb) * 1024} kB",
            f"Buffers:        {self.memory.buffers_mb * 1024} kB",
            f"Cached:         {self.memory.cached_mb * 1024} kB",
            f"SwapTotal:      {self.memory.swap_total_mb * 1024} kB",
            f"SwapFree:       {(self.memory.swap_total_mb - self.memory.swap_used_mb) * 1024} kB",
        ]
        
        return "\n".join(output)
    
    def _log(self, message: str) -> None:
        self.log.append(message)
        print(f"  $ {message}")


def demonstrate_process_tools() -> dict:
    """Demonstrate process monitoring tools."""
    print("=" * 60)
    print("Process Monitoring Tools")
    print("=" * 60)
    
    sim = LinuxToolSimulator()
    
    print("\n--- ps aux ---")
    print(sim.ps_aux())
    
    print("\n--- top ---")
    print(sim.top_output())
    
    return {"name": "process_tools", "commands": ["ps aux", "top"]}


def demonstrate_memory_tools() -> dict:
    """Demonstrate memory analysis tools."""
    print("\n" + "=" * 60)
    print("Memory Analysis Tools")
    print("=" * 60)
    
    sim = LinuxToolSimulator()
    
    print("\n--- free -h ---")
    print(sim.free_h())
    
    print("\n--- vmstat ---")
    print(sim.vmstat())
    
    print("\n--- /proc/meminfo ---")
    print(sim.proc_meminfo())
    
    return {"name": "memory_tools", "commands": ["free -h", "vmstat", "cat /proc/meminfo"]}


def demonstrate_io_tools() -> dict:
    """Demonstrate I/O monitoring tools."""
    print("\n" + "=" * 60)
    print("I/O Monitoring Tools")
    print("=" * 60)
    
    sim = LinuxToolSimulator()
    
    print("\n--- iostat -x ---")
    print(sim.iostat())
    
    return {"name": "io_tools", "commands": ["iostat -x"]}


def demonstrate_debug_tools() -> dict:
    """Demonstrate debugging tools."""
    print("\n" + "=" * 60)
    print("Debugging Tools")
    print("=" * 60)
    
    sim = LinuxToolSimulator()
    
    print("\n--- strace -p 1001 ---")
    print(sim.strace_simulation(1001))
    
    return {"name": "debug_tools", "commands": ["strace -p PID"]}


def main() -> None:
    """Main entry point."""
    results = {}
    
    results["process"] = demonstrate_process_tools()
    results["memory"] = demonstrate_memory_tools()
    results["io"] = demonstrate_io_tools()
    results["debug"] = demonstrate_debug_tools()
    
    print("\n" + "=" * 60)
    print("Visualization JSON Output")
    print("=" * 60)
    
    viz_data = {
        "module": "14_linux_internals_and_tools",
        "title": "Linux Internals and Tools",
        "demonstrations": results,
    }
    
    print(json.dumps(viz_data, indent=2))


if __name__ == "__main__":
    main()
