"""
07_virtual_memory_and_replacement - Python Examples

This module demonstrates virtual memory concepts and page replacement
algorithms including FIFO, LRU, and Optimal.
"""

from dataclasses import dataclass, field
from typing import Optional
import json


@dataclass
class PageReplacementResult:
    """Result of running a page replacement algorithm."""
    algorithm: str
    reference_string: list[int]
    frame_count: int
    page_faults: int
    fault_rate: float
    steps: list[dict]


class PageReplacementSimulator:
    """
    Simulates page replacement algorithms.
    
    Supports FIFO, LRU, Optimal, and Clock algorithms.
    """
    
    def __init__(self, frame_count: int):
        self.frame_count = frame_count
        self.frames: list[Optional[int]] = [None] * frame_count
        self.page_faults = 0
        self.steps: list[dict] = []
    
    def reset(self) -> None:
        """Reset the simulator state."""
        self.frames = [None] * self.frame_count
        self.page_faults = 0
        self.steps = []
    
    def fifo(self, reference_string: list[int]) -> PageReplacementResult:
        """
        First-In-First-Out page replacement.
        
        Evicts the oldest page in memory.
        """
        self.reset()
        queue: list[int] = []  # Track order of page loading
        
        print(f"\nFIFO Algorithm (frames={self.frame_count})")
        print(f"Reference string: {reference_string}")
        print("-" * 50)
        
        for i, page in enumerate(reference_string):
            if page in self.frames:
                # Page hit
                self._record_step(i, page, "HIT", None)
                print(f"  Access {page}: HIT    Frames: {self._frames_str()}")
            else:
                # Page fault
                self.page_faults += 1
                victim = None
                
                if None in self.frames:
                    # Empty slot available
                    idx = self.frames.index(None)
                    self.frames[idx] = page
                    queue.append(page)
                else:
                    # Evict oldest (FIFO)
                    victim = queue.pop(0)
                    idx = self.frames.index(victim)
                    self.frames[idx] = page
                    queue.append(page)
                
                self._record_step(i, page, "FAULT", victim)
                print(f"  Access {page}: FAULT  Frames: {self._frames_str()}" +
                      (f" (evicted {victim})" if victim else ""))
        
        return self._create_result("FIFO", reference_string)
    
    def lru(self, reference_string: list[int]) -> PageReplacementResult:
        """
        Least Recently Used page replacement.
        
        Evicts the page that hasn't been used for the longest time.
        """
        self.reset()
        last_used: dict[int, int] = {}  # page -> last access time
        
        print(f"\nLRU Algorithm (frames={self.frame_count})")
        print(f"Reference string: {reference_string}")
        print("-" * 50)
        
        for i, page in enumerate(reference_string):
            if page in self.frames:
                # Page hit
                last_used[page] = i
                self._record_step(i, page, "HIT", None)
                print(f"  Access {page}: HIT    Frames: {self._frames_str()}")
            else:
                # Page fault
                self.page_faults += 1
                victim = None
                
                if None in self.frames:
                    idx = self.frames.index(None)
                    self.frames[idx] = page
                else:
                    # Find LRU page
                    lru_page = min(
                        (p for p in self.frames if p is not None),
                        key=lambda p: last_used.get(p, -1)
                    )
                    victim = lru_page
                    idx = self.frames.index(lru_page)
                    self.frames[idx] = page
                
                last_used[page] = i
                self._record_step(i, page, "FAULT", victim)
                print(f"  Access {page}: FAULT  Frames: {self._frames_str()}" +
                      (f" (evicted {victim})" if victim else ""))
        
        return self._create_result("LRU", reference_string)
    
    def optimal(self, reference_string: list[int]) -> PageReplacementResult:
        """
        Optimal page replacement (Belady's algorithm).
        
        Evicts the page that won't be used for the longest time.
        This is theoretical - requires future knowledge.
        """
        self.reset()
        
        print(f"\nOptimal Algorithm (frames={self.frame_count})")
        print(f"Reference string: {reference_string}")
        print("-" * 50)
        
        for i, page in enumerate(reference_string):
            if page in self.frames:
                # Page hit
                self._record_step(i, page, "HIT", None)
                print(f"  Access {page}: HIT    Frames: {self._frames_str()}")
            else:
                # Page fault
                self.page_faults += 1
                victim = None
                
                if None in self.frames:
                    idx = self.frames.index(None)
                    self.frames[idx] = page
                else:
                    # Find page with farthest next use
                    farthest = -1
                    victim_idx = 0
                    
                    for j, frame_page in enumerate(self.frames):
                        if frame_page is None:
                            continue
                        
                        # Find next use of this page
                        try:
                            next_use = reference_string[i+1:].index(frame_page)
                        except ValueError:
                            next_use = float('inf')
                        
                        if next_use > farthest:
                            farthest = next_use
                            victim_idx = j
                    
                    victim = self.frames[victim_idx]
                    self.frames[victim_idx] = page
                
                self._record_step(i, page, "FAULT", victim)
                print(f"  Access {page}: FAULT  Frames: {self._frames_str()}" +
                      (f" (evicted {victim})" if victim else ""))
        
        return self._create_result("Optimal", reference_string)
    
    def clock(self, reference_string: list[int]) -> PageReplacementResult:
        """
        Clock (Second Chance) page replacement.
        
        Uses a reference bit to give pages a second chance.
        """
        self.reset()
        ref_bits: list[bool] = [False] * self.frame_count
        clock_hand = 0
        
        print(f"\nClock Algorithm (frames={self.frame_count})")
        print(f"Reference string: {reference_string}")
        print("-" * 50)
        
        for i, page in enumerate(reference_string):
            if page in self.frames:
                # Page hit - set reference bit
                idx = self.frames.index(page)
                ref_bits[idx] = True
                self._record_step(i, page, "HIT", None)
                print(f"  Access {page}: HIT    Frames: {self._frames_str()}")
            else:
                # Page fault
                self.page_faults += 1
                victim = None
                
                if None in self.frames:
                    idx = self.frames.index(None)
                    self.frames[idx] = page
                    ref_bits[idx] = True
                else:
                    # Clock algorithm - find victim
                    while True:
                        if not ref_bits[clock_hand]:
                            # Found victim
                            victim = self.frames[clock_hand]
                            self.frames[clock_hand] = page
                            ref_bits[clock_hand] = True
                            clock_hand = (clock_hand + 1) % self.frame_count
                            break
                        else:
                            # Give second chance
                            ref_bits[clock_hand] = False
                            clock_hand = (clock_hand + 1) % self.frame_count
                
                self._record_step(i, page, "FAULT", victim)
                print(f"  Access {page}: FAULT  Frames: {self._frames_str()}" +
                      (f" (evicted {victim})" if victim else ""))
        
        return self._create_result("Clock", reference_string)
    
    def _frames_str(self) -> str:
        """Format frames for display."""
        return "[" + ", ".join(str(f) if f is not None else "-" for f in self.frames) + "]"
    
    def _record_step(self, time: int, page: int, result: str, victim: Optional[int]) -> None:
        """Record a simulation step."""
        self.steps.append({
            "time": time,
            "page": page,
            "result": result,
            "victim": victim,
            "frames": self.frames.copy(),
        })
    
    def _create_result(self, algorithm: str, reference_string: list[int]) -> PageReplacementResult:
        """Create result object."""
        fault_rate = self.page_faults / len(reference_string) * 100
        return PageReplacementResult(
            algorithm=algorithm,
            reference_string=reference_string,
            frame_count=self.frame_count,
            page_faults=self.page_faults,
            fault_rate=fault_rate,
            steps=self.steps.copy(),
        )


def compare_algorithms(reference_string: list[int], frame_count: int) -> dict:
    """Compare all algorithms on the same reference string."""
    print("\n" + "=" * 60)
    print("Algorithm Comparison")
    print("=" * 60)
    
    sim = PageReplacementSimulator(frame_count)
    
    results = {
        "FIFO": sim.fifo(reference_string),
        "LRU": sim.lru(reference_string),
        "Optimal": sim.optimal(reference_string),
        "Clock": sim.clock(reference_string),
    }
    
    print("\n" + "-" * 50)
    print("Summary:")
    for name, result in results.items():
        print(f"  {name:10} - Faults: {result.page_faults:2}, Rate: {result.fault_rate:.1f}%")
    
    return {name: {"faults": r.page_faults, "rate": r.fault_rate} for name, r in results.items()}


def demonstrate_beladys_anomaly() -> dict:
    """Demonstrate Belady's Anomaly with FIFO."""
    print("\n" + "=" * 60)
    print("Belady's Anomaly Demonstration")
    print("=" * 60)
    print("More frames can sometimes cause MORE page faults with FIFO!")
    
    reference_string = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5]
    
    results = {}
    for frames in [3, 4]:
        sim = PageReplacementSimulator(frames)
        result = sim.fifo(reference_string)
        results[frames] = result.page_faults
    
    print("\n" + "-" * 50)
    print(f"With 3 frames: {results[3]} page faults")
    print(f"With 4 frames: {results[4]} page faults")
    
    if results[4] > results[3]:
        print("Belady's Anomaly observed! More frames caused more faults.")
    
    return results


def main() -> None:
    """Main entry point."""
    reference_string = [7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1]
    
    comparison = compare_algorithms(reference_string, frame_count=3)
    belady = demonstrate_beladys_anomaly()
    
    print("\n" + "=" * 60)
    print("Visualization JSON Output")
    print("=" * 60)
    
    viz_data = {
        "module": "07_virtual_memory_and_replacement",
        "title": "Virtual Memory and Page Replacement",
        "comparison": comparison,
        "belady_anomaly": belady,
    }
    
    print(json.dumps(viz_data, indent=2))


if __name__ == "__main__":
    main()
