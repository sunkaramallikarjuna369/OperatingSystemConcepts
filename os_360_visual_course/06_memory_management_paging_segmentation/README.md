# Memory Management: Paging and Segmentation

## Overview

Memory management is how the operating system allocates and tracks physical memory among multiple processes. Since physical memory is limited and processes need memory to run, the OS must efficiently divide memory while providing each process with its own address space. Paging divides memory into fixed-size blocks called pages (logical) and frames (physical), eliminating external fragmentation. Segmentation divides memory based on logical units like code, data, and stack segments, providing a more natural view of memory for programmers. Modern systems often combine both techniques.

## Learning Objectives

- Understand the difference between logical and physical addresses
- Learn how paging maps pages to frames using page tables
- Understand segmentation and segment tables
- Master address translation in paging systems
- Understand internal vs external fragmentation

## Sub-concepts Covered

- Logical vs Physical Address Space
- Memory Management Unit (MMU)
- Paging: Pages, Frames, and Page Tables
- Address Translation in Paging
- Segmentation: Segments and Segment Tables
- Internal and External Fragmentation
- Page Table Entries and Protection Bits
- Multi-level Page Tables

## How This Maps to the Visualization

The 360° visualization shows a memory wall divided into frames (physical memory) on one side and a process's logical address space on the other. Pages are colored tiles that map to frames via glowing connection lines representing page table entries. You can orbit around to see both the logical and physical views. When you enter a logical address, the visualization shows the translation process: extracting the page number, looking up the frame in the page table, and combining with the offset to get the physical address. Segmentation is shown as variable-sized colored regions that map to different parts of physical memory.
