# Virtualization and Containers

## Overview

Virtualization allows multiple operating systems to run on a single physical machine by abstracting hardware resources. A hypervisor (Virtual Machine Monitor) manages virtual machines, each with its own OS and applications. Containers provide a lighter-weight alternative by sharing the host OS kernel while isolating applications in separate namespaces. Docker and similar technologies have made containers popular for deploying applications. Understanding virtualization is essential for cloud computing, where resources are dynamically allocated across many virtual machines and containers.

## Learning Objectives

- Understand the difference between full virtualization and containers
- Learn about hypervisor types (Type 1 and Type 2)
- Master the concept of virtual machine architecture
- Understand container isolation mechanisms (namespaces, cgroups)
- Learn about container orchestration basics

## Sub-concepts Covered

- Full Virtualization vs Paravirtualization
- Type 1 (Bare-metal) and Type 2 (Hosted) Hypervisors
- Virtual Machine Architecture
- Hardware-Assisted Virtualization
- Container Fundamentals
- Linux Namespaces and Cgroups
- Docker and Container Images
- Container Orchestration (Kubernetes basics)

## How This Maps to the Visualization

The 360° visualization shows a data center with physical hosts as large towers. Virtual machines appear as nested capsules inside the hosts, each with its own OS layer. Containers are shown as lightweight boxes that share the host OS kernel. You can orbit around to see the layered architecture. The visualization demonstrates how VMs provide full isolation with separate kernels, while containers share the kernel but isolate processes. Toggle between host view, VM view, and container view to see different levels of abstraction.
