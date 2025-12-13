# Operating Systems in 360° - Learning Path

Welcome to the **Operating Systems in 360°** visual learning course! This comprehensive course covers all major operating system concepts through interactive 3D visualizations built with TypeScript and Three.js, accompanied by Python examples and exercises.

## Course Overview

This course is designed for both beginners and graduate students. Each module features interactive 360° visualizations that let you orbit around OS concepts, seeing how processes, memory, files, and other abstractions work from every angle. The visualizations are accompanied by clear explanations in simple English, making complex topics accessible to everyone.

## How to Use This Course

1. **Read the README.md** in each module for concept overview and learning objectives
2. **Review visual_design.md** to understand the 3D metaphors used
3. **Open src/index.html** in a browser to explore the interactive visualization
4. **Study python/examples.py** for code demonstrations
5. **Complete python/exercises.py** to test your understanding

## Learning Path

### Foundation (Modules 1-2)
Start here to understand the basics of operating systems.

| Module | Topic | Description | Est. Time |
|--------|-------|-------------|-----------|
| [01](./01_intro_and_kernel/README.md) | **Introduction and Kernel** | What is an OS? The kernel as the core that manages hardware and provides services to programs. | 2-3 hours |
| [02](./02_processes_and_threads/README.md) | **Processes and Threads** | Running programs, process states, and lightweight threads that share memory within a process. | 3-4 hours |

### CPU and Scheduling (Modules 3-5)
Learn how the OS manages CPU time and handles concurrency.

| Module | Topic | Description | Est. Time |
|--------|-------|-------------|-----------|
| [03](./03_cpu_scheduling/README.md) | **CPU Scheduling** | Algorithms that decide which process runs next: FCFS, SJF, Priority, Round Robin. | 3-4 hours |
| [04](./04_process_sync_and_semaphores/README.md) | **Process Synchronization** | Preventing race conditions with semaphores, mutexes, and monitors. | 4-5 hours |
| [05](./05_deadlocks/README.md) | **Deadlocks** | When processes wait forever in a cycle, and how to prevent, avoid, or detect it. | 3-4 hours |

### Memory Management (Modules 6-7)
Understand how the OS manages RAM and virtual memory.

| Module | Topic | Description | Est. Time |
|--------|-------|-------------|-----------|
| [06](./06_memory_management_paging_segmentation/README.md) | **Memory Management** | Paging, segmentation, and how logical addresses map to physical memory. | 4-5 hours |
| [07](./07_virtual_memory_and_replacement/README.md) | **Virtual Memory** | Using disk as extended memory, page faults, and replacement algorithms (FIFO, LRU, Optimal). | 4-5 hours |

### Storage and I/O (Modules 8-10)
Learn about file systems, devices, and disk management.

| Module | Topic | Description | Est. Time |
|--------|-------|-------------|-----------|
| [08](./08_file_systems/README.md) | **File Systems** | How files and directories are organized, inodes, and block allocation. | 3-4 hours |
| [09](./09_io_and_device_management/README.md) | **I/O and Devices** | Interrupts, polling, DMA, and how the OS communicates with hardware. | 3-4 hours |
| [10](./10_disk_scheduling_and_storage/README.md) | **Disk Scheduling** | Algorithms for ordering disk requests: FCFS, SSTF, SCAN, C-SCAN, LOOK. | 3-4 hours |

### Security and Advanced Topics (Modules 11-14)
Explore protection, distributed systems, virtualization, and Linux tools.

| Module | Topic | Description | Est. Time |
|--------|-------|-------------|-----------|
| [11](./11_security_and_protection/README.md) | **Security and Protection** | Access control, protection rings, authentication, and authorization. | 3-4 hours |
| [12](./12_distributed_systems_and_networking/README.md) | **Distributed Systems** | Multiple machines working together, message passing, and coordination. | 4-5 hours |
| [13](./13_virtualization_and_containers/README.md) | **Virtualization and Containers** | VMs, hypervisors, Docker containers, and isolation mechanisms. | 3-4 hours |
| [14](./14_linux_internals_and_tools/README.md) | **Linux Internals and Tools** | Practical Linux tools: ps, top, strace, vmstat, and the /proc filesystem. | 3-4 hours |

## Total Estimated Time: 45-55 hours

## Prerequisites

- Basic programming knowledge (Python recommended)
- A modern web browser with WebGL support
- Python 3.10+ for running examples and exercises

## Technology Stack

- **Visualizations:** TypeScript + Three.js with OrbitControls for 360° camera
- **Examples:** Python 3.10+ with type hints and dataclasses
- **No build required:** Open HTML files directly in browser

## Tips for Success

1. **Interact with visualizations** - Orbit around, click on objects, use the controls
2. **Read the on-screen labels** - They explain what's happening in simple terms
3. **Run the Python examples** - See how concepts translate to code
4. **Complete the exercises** - Test your understanding with the provided test suites
5. **Take your time** - OS concepts build on each other, so ensure you understand each module before moving on

## Quick Start

```bash
# Clone the repository
git clone https://github.com/sunkaramallikarjuna369/OperatingSystemConcepts.git

# Navigate to the course
cd OperatingSystemConcepts/os_360_visual_course

# Open any visualization in your browser
# For example, open 01_intro_and_kernel/src/index.html

# Run Python examples
cd 01_intro_and_kernel/python
python examples.py

# Run exercises (after implementing)
python exercises.py
```

## License

This course material is provided for educational purposes.

---

Happy learning! If you have questions or feedback, please open an issue on the repository.
