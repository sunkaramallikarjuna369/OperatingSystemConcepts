# Processes and Threads

## Overview

A process is a program in execution - it's the fundamental unit of work in an operating system. Each process has its own memory space, resources, and execution context. Threads are lighter-weight units of execution that exist within a process and share its memory space. Understanding the difference between processes and threads is crucial for writing efficient concurrent programs and understanding how modern operating systems manage workloads.

## Learning Objectives

- Understand what a process is and how it differs from a program
- Learn about process states and the process lifecycle
- Understand threads and how they differ from processes
- Learn about process control blocks (PCB) and thread control blocks (TCB)
- Understand context switching and its overhead

## Sub-concepts Covered

- Process Definition and Structure
- Process States (New, Ready, Running, Waiting, Terminated)
- Process Control Block (PCB)
- Threads vs Processes
- User-level vs Kernel-level Threads
- Multi-threading Models (Many-to-One, One-to-One, Many-to-Many)
- Context Switching
- Process Creation (fork) and Termination

## How This Maps to the Visualization

The 360° visualization presents a "City of Processes" where each process is represented as a building in a futuristic cityscape. You can orbit around the city to see all processes. Each building contains glowing lights representing threads moving vertically through the structure. When you click on a building, it expands to show the internal thread activity. Process states are shown as colored halos around each building - green for running, yellow for ready, red for waiting, and gray for terminated. The central hub represents the CPU, and you can watch processes move between states as they compete for CPU time.
