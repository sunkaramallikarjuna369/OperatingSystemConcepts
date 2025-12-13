# Disk Scheduling and Storage

## Overview

Disk scheduling algorithms determine the order in which disk I/O requests are serviced. Since disk access involves mechanical movement (seek time to move the head and rotational latency), the order of servicing requests significantly impacts performance. Common algorithms include FCFS (First-Come-First-Served), SSTF (Shortest Seek Time First), SCAN (elevator algorithm), and C-SCAN. Modern storage systems also use SSDs which have different performance characteristics since they have no mechanical parts. Understanding disk scheduling helps optimize I/O performance in systems with heavy disk usage.

## Learning Objectives

- Understand disk structure and access time components
- Learn common disk scheduling algorithms
- Compare algorithm performance using seek distance metrics
- Understand the differences between HDD and SSD storage
- Learn about RAID configurations for reliability and performance

## Sub-concepts Covered

- Disk Structure (Platters, Tracks, Sectors, Cylinders)
- Access Time Components (Seek, Rotation, Transfer)
- FCFS Disk Scheduling
- SSTF (Shortest Seek Time First)
- SCAN and C-SCAN Algorithms
- LOOK and C-LOOK Algorithms
- SSD vs HDD Characteristics
- RAID Levels Overview

## How This Maps to the Visualization

The 360° visualization shows a disk platter with concentric tracks and a moving head arm. You can orbit around to see the disk from any angle. When you enter a request queue, the head arm animates to show how different scheduling algorithms service the requests. The visualization tracks total seek distance and shows the path taken. You can compare algorithms side-by-side to see which minimizes head movement for a given request sequence.
