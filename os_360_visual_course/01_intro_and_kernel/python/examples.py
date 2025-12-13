"""
01_intro_and_kernel - Python Examples

This module demonstrates fundamental operating system concepts including
the layered OS architecture, system calls, and kernel operations.

These examples generate step-by-step logs that can be mapped to frames
in the 3D visualization.
"""

from dataclasses import dataclass
from enum import Enum
from typing import Optional
import json


class PrivilegeLevel(Enum):
    """CPU privilege levels (protection rings)"""
    USER_MODE = 3      # Ring 3 - Least privileged
    SUPERVISOR = 1     # Ring 1-2 - Device drivers
    KERNEL_MODE = 0    # Ring 0 - Most privileged


class SystemCallType(Enum):
    """Common system call types"""
    READ = "read"
    WRITE = "write"
    OPEN = "open"
    CLOSE = "close"
    FORK = "fork"
    EXEC = "exec"
    EXIT = "exit"
    WAIT = "wait"


@dataclass
class SystemCall:
    """Represents a system call request"""
    call_type: SystemCallType
    process_id: int
    arguments: dict
    
    def to_dict(self) -> dict:
        return {
            "type": self.call_type.value,
            "pid": self.process_id,
            "args": self.arguments
        }


@dataclass
class VisualizationFrame:
    """A single frame for the 3D visualization"""
    step: int
    description: str
    active_component: str
    privilege_level: PrivilegeLevel
    highlight_elements: list[str]
    
    def to_dict(self) -> dict:
        return {
            "step": self.step,
            "description": self.description,
            "active_component": self.active_component,
            "privilege_level": self.privilege_level.name,
            "highlight_elements": self.highlight_elements
        }


class OSLayerModel:
    """
    Demonstrates the layered architecture of an operating system.
    
    Layers (from top to bottom):
    1. User Applications
    2. System Libraries (libc, etc.)
    3. System Call Interface
    4. Kernel (process mgmt, memory mgmt, I/O, file systems)
    5. Hardware Abstraction Layer
    6. Hardware (CPU, Memory, Devices)
    """
    
    LAYERS = [
        ("User Applications", "Programs like browsers, editors, games"),
        ("System Libraries", "Standard libraries that wrap system calls"),
        ("System Call Interface", "The boundary between user and kernel mode"),
        ("Kernel", "Core OS: scheduling, memory, I/O management"),
        ("Hardware Abstraction", "Uniform interface to diverse hardware"),
        ("Hardware", "Physical CPU, RAM, disks, network cards"),
    ]
    
    def __init__(self):
        self.frames: list[VisualizationFrame] = []
        self.step_counter = 0
    
    def demonstrate_layers(self) -> list[dict]:
        """
        Walk through each OS layer and generate visualization frames.
        
        Returns:
            List of frame dictionaries for the 3D visualization
        """
        print("=" * 60)
        print("Operating System Layer Model Demonstration")
        print("=" * 60)
        
        for i, (layer_name, description) in enumerate(self.LAYERS):
            self.step_counter += 1
            
            # Determine privilege level based on layer
            if i <= 1:
                privilege = PrivilegeLevel.USER_MODE
            elif i == 2:
                privilege = PrivilegeLevel.SUPERVISOR
            else:
                privilege = PrivilegeLevel.KERNEL_MODE
            
            frame = VisualizationFrame(
                step=self.step_counter,
                description=f"Layer {len(self.LAYERS) - i}: {layer_name}",
                active_component=layer_name,
                privilege_level=privilege,
                highlight_elements=[layer_name.lower().replace(" ", "_")]
            )
            self.frames.append(frame)
            
            print(f"\nLayer {len(self.LAYERS) - i}: {layer_name}")
            print(f"  Description: {description}")
            print(f"  Privilege: {privilege.name}")
        
        print("\n" + "=" * 60)
        return [f.to_dict() for f in self.frames]


class SystemCallSimulator:
    """
    Simulates the system call process from user space to kernel.
    
    This demonstrates how a user program requests OS services
    through the system call interface.
    """
    
    def __init__(self):
        self.frames: list[VisualizationFrame] = []
        self.step_counter = 0
    
    def simulate_syscall(self, syscall: SystemCall) -> list[dict]:
        """
        Simulate a complete system call sequence.
        
        Args:
            syscall: The system call to simulate
            
        Returns:
            List of visualization frames showing the syscall journey
        """
        print("=" * 60)
        print(f"System Call Simulation: {syscall.call_type.value}()")
        print(f"Process ID: {syscall.process_id}")
        print(f"Arguments: {syscall.arguments}")
        print("=" * 60)
        
        steps = [
            ("User Process", "Process prepares system call arguments", 
             PrivilegeLevel.USER_MODE, ["user_process"]),
            
            ("System Library", "Library function wraps the system call",
             PrivilegeLevel.USER_MODE, ["system_library", "user_process"]),
            
            ("Trap Instruction", "CPU executes trap/interrupt instruction",
             PrivilegeLevel.USER_MODE, ["syscall_interface"]),
            
            ("Mode Switch", "CPU switches from user mode to kernel mode",
             PrivilegeLevel.KERNEL_MODE, ["protection_rings", "kernel_core"]),
            
            ("Syscall Handler", "Kernel identifies and validates the request",
             PrivilegeLevel.KERNEL_MODE, ["kernel_core", "syscall_table"]),
            
            ("Kernel Service", f"Kernel executes {syscall.call_type.value}() operation",
             PrivilegeLevel.KERNEL_MODE, ["kernel_core", self._get_hardware_component(syscall.call_type)]),
            
            ("Result Preparation", "Kernel prepares return value",
             PrivilegeLevel.KERNEL_MODE, ["kernel_core"]),
            
            ("Mode Switch Back", "CPU switches back to user mode",
             PrivilegeLevel.USER_MODE, ["protection_rings"]),
            
            ("Return to Process", "Process receives result and continues",
             PrivilegeLevel.USER_MODE, ["user_process"]),
        ]
        
        for component, description, privilege, highlights in steps:
            self.step_counter += 1
            
            frame = VisualizationFrame(
                step=self.step_counter,
                description=description,
                active_component=component,
                privilege_level=privilege,
                highlight_elements=highlights
            )
            self.frames.append(frame)
            
            mode_indicator = "[USER]" if privilege == PrivilegeLevel.USER_MODE else "[KERNEL]"
            print(f"\nStep {self.step_counter} {mode_indicator}")
            print(f"  Component: {component}")
            print(f"  Action: {description}")
        
        print("\n" + "=" * 60)
        print("System call completed successfully!")
        print("=" * 60)
        
        return [f.to_dict() for f in self.frames]
    
    def _get_hardware_component(self, call_type: SystemCallType) -> str:
        """Map system call type to relevant hardware component."""
        mapping = {
            SystemCallType.READ: "disk_device",
            SystemCallType.WRITE: "disk_device",
            SystemCallType.OPEN: "disk_device",
            SystemCallType.CLOSE: "disk_device",
            SystemCallType.FORK: "cpu",
            SystemCallType.EXEC: "memory",
            SystemCallType.EXIT: "cpu",
            SystemCallType.WAIT: "cpu",
        }
        return mapping.get(call_type, "cpu")


class KernelComponentDemo:
    """
    Demonstrates the main components inside the kernel.
    """
    
    COMPONENTS = {
        "Process Manager": {
            "description": "Creates, schedules, and terminates processes",
            "responsibilities": ["Process creation", "CPU scheduling", "Context switching"],
        },
        "Memory Manager": {
            "description": "Allocates and manages system memory",
            "responsibilities": ["Virtual memory", "Paging", "Memory protection"],
        },
        "File System Manager": {
            "description": "Organizes and manages files on storage devices",
            "responsibilities": ["File operations", "Directory management", "Disk allocation"],
        },
        "I/O Manager": {
            "description": "Handles communication with hardware devices",
            "responsibilities": ["Device drivers", "Interrupt handling", "Buffering"],
        },
        "Network Manager": {
            "description": "Manages network communication",
            "responsibilities": ["Protocol stacks", "Socket management", "Packet routing"],
        },
    }
    
    def demonstrate_components(self) -> None:
        """Print information about each kernel component."""
        print("=" * 60)
        print("Kernel Components Overview")
        print("=" * 60)
        
        for name, info in self.COMPONENTS.items():
            print(f"\n{name}")
            print(f"  {info['description']}")
            print("  Responsibilities:")
            for resp in info['responsibilities']:
                print(f"    - {resp}")


def generate_visualization_data() -> dict:
    """
    Generate complete visualization data for the 3D scene.
    
    Returns:
        Dictionary containing all animation frames and metadata
    """
    # Demonstrate OS layers
    layer_model = OSLayerModel()
    layer_frames = layer_model.demonstrate_layers()
    
    print("\n")
    
    # Simulate a read system call
    simulator = SystemCallSimulator()
    read_call = SystemCall(
        call_type=SystemCallType.READ,
        process_id=1234,
        arguments={"fd": 3, "buffer": "0x7fff5000", "count": 1024}
    )
    syscall_frames = simulator.simulate_syscall(read_call)
    
    # Combine all frames
    visualization_data = {
        "module": "01_intro_and_kernel",
        "title": "Introduction to Operating Systems and the Kernel",
        "animations": {
            "os_layers": {
                "description": "Operating System Layer Model",
                "frames": layer_frames
            },
            "system_call": {
                "description": "System Call Sequence",
                "frames": syscall_frames
            }
        }
    }
    
    return visualization_data


def main() -> None:
    """Main entry point for the demonstration."""
    # Generate and display visualization data
    viz_data = generate_visualization_data()
    
    print("\n")
    print("=" * 60)
    print("Kernel Components")
    print("=" * 60)
    
    kernel_demo = KernelComponentDemo()
    kernel_demo.demonstrate_components()
    
    # Output JSON for visualization
    print("\n")
    print("=" * 60)
    print("Visualization JSON Output")
    print("=" * 60)
    print(json.dumps(viz_data, indent=2))


if __name__ == "__main__":
    main()
