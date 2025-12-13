# Deadlocks

## Overview

A deadlock occurs when two or more processes are waiting indefinitely for resources held by each other, creating a circular dependency that prevents any of them from proceeding. Deadlocks are one of the most challenging problems in operating systems because they can cause entire systems to freeze. Understanding the four necessary conditions for deadlock (mutual exclusion, hold and wait, no preemption, and circular wait) is essential for both preventing and detecting deadlocks. The operating system can handle deadlocks through prevention, avoidance, detection, or recovery strategies.

## Learning Objectives

- Understand the four necessary conditions for deadlock
- Learn to identify deadlocks using resource allocation graphs
- Master the Banker's Algorithm for deadlock avoidance
- Understand deadlock detection and recovery strategies
- Apply deadlock prevention techniques

## Sub-concepts Covered

- Four Necessary Conditions for Deadlock
- Resource Allocation Graphs
- Deadlock Prevention Strategies
- Deadlock Avoidance (Banker's Algorithm)
- Deadlock Detection (Wait-For Graph)
- Deadlock Recovery Methods
- Safe and Unsafe States

## How This Maps to the Visualization

The 360° visualization presents a graph of processes (spheres) and resources (cubes) connected by directed edges. Request edges point from processes to resources they want; assignment edges point from resources to processes holding them. When a deadlock occurs, the circular wait is highlighted as a glowing red loop. You can orbit around the graph to see the structure from all angles. Interactive controls let you add resource requests and run the Banker's Algorithm to check for safe states. The visualization clearly shows when the system enters an unsafe state that could lead to deadlock.
