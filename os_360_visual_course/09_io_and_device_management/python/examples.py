"""
09_io_and_device_management - Python Examples

This module demonstrates I/O concepts including interrupts,
polling, DMA, and device management.
"""

from dataclasses import dataclass, field
from typing import Optional, Callable
from enum import Enum
import json
import time


class DeviceStatus(Enum):
    IDLE = "idle"
    BUSY = "busy"
    READY = "ready"
    ERROR = "error"


class IOMode(Enum):
    POLLING = "polling"
    INTERRUPT = "interrupt"
    DMA = "dma"


@dataclass
class IORequest:
    """Represents an I/O request."""
    request_id: int
    device_name: str
    operation: str  # "read" or "write"
    data_size: int
    status: str = "pending"
    completion_time: Optional[float] = None


@dataclass
class Device:
    """Represents an I/O device."""
    name: str
    device_type: str
    transfer_rate: int  # bytes per second
    status: DeviceStatus = DeviceStatus.IDLE
    buffer_size: int = 4096
    interrupt_number: int = 0


class InterruptController:
    """
    Simulates an interrupt controller.
    
    Manages interrupt requests from devices and dispatches
    them to the appropriate handlers.
    """
    
    def __init__(self):
        self.handlers: dict[int, Callable] = {}
        self.pending_interrupts: list[int] = []
        self.log: list[str] = []
    
    def register_handler(self, interrupt_num: int, handler: Callable) -> None:
        """Register an interrupt handler."""
        self.handlers[interrupt_num] = handler
        self._log(f"Registered handler for interrupt {interrupt_num}")
    
    def raise_interrupt(self, interrupt_num: int) -> None:
        """Raise an interrupt."""
        self.pending_interrupts.append(interrupt_num)
        self._log(f"Interrupt {interrupt_num} raised")
    
    def handle_interrupts(self) -> None:
        """Process all pending interrupts."""
        while self.pending_interrupts:
            interrupt_num = self.pending_interrupts.pop(0)
            if interrupt_num in self.handlers:
                self._log(f"Handling interrupt {interrupt_num}")
                self.handlers[interrupt_num]()
            else:
                self._log(f"No handler for interrupt {interrupt_num}")
    
    def _log(self, message: str) -> None:
        self.log.append(message)
        print(f"  [INT] {message}")


class IOSubsystem:
    """
    Simulates the I/O subsystem.
    
    Demonstrates different I/O modes: polling, interrupts, and DMA.
    """
    
    def __init__(self):
        self.devices: dict[str, Device] = {}
        self.interrupt_controller = InterruptController()
        self.request_queue: list[IORequest] = []
        self.completed_requests: list[IORequest] = []
        self.next_request_id = 1
        self.log: list[str] = []
    
    def add_device(self, device: Device) -> None:
        """Add a device to the system."""
        self.devices[device.name] = device
        self._log(f"Added device: {device.name} (type: {device.device_type})")
        
        # Register interrupt handler
        def handler():
            self._log(f"Device {device.name} interrupt handled")
            device.status = DeviceStatus.READY
        
        self.interrupt_controller.register_handler(device.interrupt_number, handler)
    
    def submit_request(self, device_name: str, operation: str, data_size: int) -> IORequest:
        """Submit an I/O request."""
        request = IORequest(
            request_id=self.next_request_id,
            device_name=device_name,
            operation=operation,
            data_size=data_size,
        )
        self.next_request_id += 1
        self.request_queue.append(request)
        self._log(f"Submitted request {request.request_id}: {operation} {data_size} bytes on {device_name}")
        return request
    
    def process_polling(self, request: IORequest) -> dict:
        """Process request using polling."""
        device = self.devices.get(request.device_name)
        if not device:
            return {"error": "Device not found"}
        
        self._log(f"\nProcessing request {request.request_id} with POLLING")
        
        device.status = DeviceStatus.BUSY
        polls = 0
        transfer_time = request.data_size / device.transfer_rate
        
        # Simulate polling
        while device.status == DeviceStatus.BUSY:
            polls += 1
            self._log(f"  Poll {polls}: Device busy...")
            # Simulate time passing
            if polls * 0.1 >= transfer_time:
                device.status = DeviceStatus.READY
        
        self._log(f"  Device ready after {polls} polls")
        request.status = "completed"
        
        return {
            "mode": "polling",
            "polls": polls,
            "cpu_cycles_wasted": polls * 100,  # Simulated
        }
    
    def process_interrupt(self, request: IORequest) -> dict:
        """Process request using interrupts."""
        device = self.devices.get(request.device_name)
        if not device:
            return {"error": "Device not found"}
        
        self._log(f"\nProcessing request {request.request_id} with INTERRUPTS")
        
        device.status = DeviceStatus.BUSY
        self._log("  CPU initiates I/O and continues other work...")
        
        # Simulate device completing and raising interrupt
        self._log("  Device completes operation")
        self.interrupt_controller.raise_interrupt(device.interrupt_number)
        
        # Handle the interrupt
        self.interrupt_controller.handle_interrupts()
        
        request.status = "completed"
        
        return {
            "mode": "interrupt",
            "cpu_free_during_io": True,
            "interrupt_overhead": 50,  # Simulated cycles
        }
    
    def process_dma(self, request: IORequest) -> dict:
        """Process request using DMA."""
        device = self.devices.get(request.device_name)
        if not device:
            return {"error": "Device not found"}
        
        self._log(f"\nProcessing request {request.request_id} with DMA")
        
        self._log("  CPU programs DMA controller")
        self._log("  DMA takes control of bus")
        self._log("  Data transfers directly: Device <-> Memory")
        self._log("  CPU is free for other tasks")
        
        # Simulate DMA transfer
        blocks = (request.data_size + device.buffer_size - 1) // device.buffer_size
        self._log(f"  Transferring {blocks} blocks...")
        
        # DMA completion interrupt
        self.interrupt_controller.raise_interrupt(device.interrupt_number)
        self.interrupt_controller.handle_interrupts()
        
        request.status = "completed"
        
        return {
            "mode": "dma",
            "blocks_transferred": blocks,
            "cpu_involvement": "minimal",
            "bus_cycles_used": blocks * 10,
        }
    
    def _log(self, message: str) -> None:
        self.log.append(message)
        print(message)


def demonstrate_io_modes() -> dict:
    """Demonstrate different I/O modes."""
    print("=" * 60)
    print("I/O Modes Demonstration")
    print("=" * 60)
    
    io = IOSubsystem()
    
    # Add devices
    io.add_device(Device("disk0", "storage", 100_000_000, interrupt_number=14))
    io.add_device(Device("keyboard", "input", 100, interrupt_number=1))
    io.add_device(Device("network", "network", 1_000_000_000, interrupt_number=11))
    
    results = {}
    
    # Polling example
    req1 = io.submit_request("keyboard", "read", 10)
    results["polling"] = io.process_polling(req1)
    
    # Interrupt example
    req2 = io.submit_request("disk0", "read", 4096)
    results["interrupt"] = io.process_interrupt(req2)
    
    # DMA example
    req3 = io.submit_request("disk0", "read", 1_000_000)
    results["dma"] = io.process_dma(req3)
    
    return results


def demonstrate_device_driver() -> dict:
    """Demonstrate device driver concept."""
    print("\n" + "=" * 60)
    print("Device Driver Demonstration")
    print("=" * 60)
    
    print("\nDevice Driver Layers:")
    print("  1. Application Layer - read(), write() system calls")
    print("  2. File System Layer - translates to block operations")
    print("  3. Block Layer - manages I/O scheduling")
    print("  4. Device Driver - hardware-specific code")
    print("  5. Hardware - actual device")
    
    print("\nDriver provides uniform interface:")
    print("  - open(device)")
    print("  - close(device)")
    print("  - read(device, buffer, size)")
    print("  - write(device, buffer, size)")
    print("  - ioctl(device, command, args)")
    
    return {
        "name": "device_driver",
        "layers": ["application", "filesystem", "block", "driver", "hardware"],
    }


def main() -> None:
    """Main entry point."""
    results = {}
    
    results["io_modes"] = demonstrate_io_modes()
    results["driver"] = demonstrate_device_driver()
    
    print("\n" + "=" * 60)
    print("Visualization JSON Output")
    print("=" * 60)
    
    viz_data = {
        "module": "09_io_and_device_management",
        "title": "I/O and Device Management",
        "demonstrations": results,
    }
    
    print(json.dumps(viz_data, indent=2, default=str))


if __name__ == "__main__":
    main()
