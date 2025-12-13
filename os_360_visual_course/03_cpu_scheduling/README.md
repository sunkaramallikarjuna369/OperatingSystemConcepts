# CPU Scheduling

## Overview

CPU scheduling is the process by which the operating system decides which process gets to use the CPU and for how long. Since the CPU can only execute one process at a time (per core), the scheduler must efficiently allocate this precious resource among all competing processes. Good scheduling algorithms maximize CPU utilization, minimize waiting time, and ensure fairness among processes. The choice of scheduling algorithm significantly impacts system performance and user experience.

## Learning Objectives

- Understand why CPU scheduling is necessary
- Learn the criteria for evaluating scheduling algorithms
- Master common scheduling algorithms (FCFS, SJF, Priority, Round Robin)
- Understand preemptive vs non-preemptive scheduling
- Calculate turnaround time, waiting time, and response time

## Sub-concepts Covered

- Scheduling Criteria (CPU utilization, throughput, turnaround time, waiting time, response time)
- First-Come, First-Served (FCFS) Scheduling
- Shortest Job First (SJF) Scheduling
- Priority Scheduling
- Round Robin (RR) Scheduling
- Multilevel Queue Scheduling
- Preemptive vs Non-preemptive Scheduling
- Context Switch Overhead

## How This Maps to the Visualization

The 360° visualization shows a circular conveyor belt representing the ready queue, with the CPU as a central processing station. Processes appear as colored orbs on the conveyor belt, each labeled with their burst time and priority. You can orbit around the scene to see the entire queue. When you select a scheduling algorithm from the dropdown, the conveyor belt animates to show how processes move to the CPU. A timeline at the bottom shows the Gantt chart of execution. Metrics like average waiting time and turnaround time update in real-time as the simulation runs.
