# Virtual Memory and Page Replacement

## Overview

Virtual memory allows programs to use more memory than physically available by storing some pages on disk. When a program accesses a page not in RAM, a page fault occurs, and the operating system must load the page from disk. If RAM is full, the OS must choose a victim page to evict using a page replacement algorithm. Common algorithms include FIFO (First-In-First-Out), LRU (Least Recently Used), and the theoretical Optimal algorithm. The choice of algorithm significantly affects system performance, as disk access is much slower than RAM access.

## Learning Objectives

- Understand how virtual memory extends physical memory using disk
- Learn what causes page faults and how they are handled
- Master common page replacement algorithms (FIFO, LRU, Optimal)
- Understand thrashing and working set concepts
- Calculate page fault rates for different algorithms

## Sub-concepts Covered

- Virtual Memory Concept
- Page Faults and Handling
- FIFO Page Replacement
- LRU (Least Recently Used) Replacement
- Optimal Page Replacement
- Clock (Second Chance) Algorithm
- Thrashing and Working Sets
- Belady's Anomaly

## How This Maps to the Visualization

The 360° visualization shows a "memory orbit" with a fast inner ring representing RAM and a slow outer ring representing disk storage. Pages are colored tiles that move between rings. When a page fault occurs, you see a page jump from the outer ring to the inner ring, while a victim page moves outward. The visualization animates different replacement algorithms, showing how FIFO, LRU, and Optimal make different eviction choices. A reference string input lets you test any sequence and compare fault rates across algorithms.
