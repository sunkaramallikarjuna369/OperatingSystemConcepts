# File Systems

## Overview

A file system organizes and manages how data is stored and retrieved on storage devices. It provides a logical structure that allows users and programs to create, read, write, and delete files without knowing the physical details of the storage medium. File systems use directories (folders) to organize files hierarchically, and maintain metadata about each file including its name, size, permissions, and location on disk. The file system also manages free space and handles the mapping between logical file operations and physical disk blocks.

## Learning Objectives

- Understand file system structure and organization
- Learn how directories and files are represented
- Master the concepts of inodes and file allocation
- Understand different file allocation methods
- Learn about file system operations and metadata

## Sub-concepts Covered

- File System Structure and Hierarchy
- Directories and Directory Entries
- Inodes and File Metadata
- File Allocation Methods (Contiguous, Linked, Indexed)
- Free Space Management
- File Operations (Create, Read, Write, Delete)
- Hard Links and Symbolic Links
- File System Mounting

## How This Maps to the Visualization

The 360° visualization presents a file system as a floating 3D tree structure. The root directory is at the top, with subdirectories branching downward. Files appear as leaf nodes with different colors based on file type. You can orbit around the tree to see the full hierarchy. Clicking on a file or directory shows its inode information including size, permissions, and disk block locations. The visualization also shows how files map to disk blocks, with connecting lines between file nodes and their allocated blocks on a disk representation below.
