# Introduction to Operating Systems and the Kernel

## Overview

An operating system (OS) is the software that manages computer hardware and provides services for programs. At its heart lies the kernel, which acts as a bridge between applications and the physical hardware. The kernel handles critical tasks like memory management, process scheduling, and device communication. Without an operating system, every program would need to know how to talk directly to hardware, making software development incredibly complex.

## Learning Objectives

- Understand what an operating system is and why we need one
- Learn the role of the kernel as the core of the OS
- Distinguish between user mode and kernel mode
- Understand how system calls allow programs to request OS services
- Recognize the layered architecture of modern operating systems

## Sub-concepts Covered

- Operating System Definition and Purpose
- Kernel Architecture and Responsibilities
- User Mode vs Kernel Mode (Protection Rings)
- System Calls and the System Call Interface
- OS Layers: Hardware, Kernel, System Libraries, User Applications
- Types of Kernels: Monolithic, Microkernel, Hybrid

## How This Maps to the Visualization

The 360° visualization presents a futuristic control room with the kernel as a glowing central sphere. You can orbit around this control room to see how different components connect. User processes appear as smaller orbs at the edges, sending request beams to the kernel core. When you click on a user process, you'll see the system call path light up, showing how the request travels through protection layers to reach the kernel and then to hardware devices. The color-coded beams help you understand which type of resource (CPU, memory, I/O) each request targets.
