"""
06_memory_management_paging_segmentation - Python Examples

This module demonstrates memory management concepts including
paging, address translation, and segmentation.
"""

from dataclasses import dataclass, field
from typing import Optional
import json


@dataclass
class PageTableEntry:
    """Represents an entry in the page table."""
    frame_number: int
    valid: bool = True
    dirty: bool = False
    referenced: bool = False
    protection: str = "rw"  # r, w, x, rw, rx, rwx


@dataclass
class PageTable:
    """
    Page table for address translation.
    
    Maps logical page numbers to physical frame numbers.
    """
    entries: dict[int, PageTableEntry] = field(default_factory=dict)
    page_size: int = 4096  # 4KB pages
    
    def add_mapping(self, page_num: int, frame_num: int) -> None:
        """Add a page-to-frame mapping."""
        self.entries[page_num] = PageTableEntry(frame_number=frame_num)
        print(f"  Mapped page {page_num} -> frame {frame_num}")
    
    def translate(self, logical_address: int) -> Optional[int]:
        """
        Translate a logical address to a physical address.
        
        Returns None if page fault (page not in memory).
        """
        page_number = logical_address // self.page_size
        offset = logical_address % self.page_size
        
        print(f"\n  Translating logical address {logical_address}:")
        print(f"    Page number: {page_number}")
        print(f"    Offset: {offset}")
        
        if page_number not in self.entries:
            print(f"    PAGE FAULT: Page {page_number} not in page table")
            return None
        
        entry = self.entries[page_number]
        if not entry.valid:
            print(f"    PAGE FAULT: Page {page_number} marked invalid")
            return None
        
        physical_address = entry.frame_number * self.page_size + offset
        print(f"    Frame number: {entry.frame_number}")
        print(f"    Physical address: {physical_address}")
        
        entry.referenced = True
        return physical_address


@dataclass
class Segment:
    """Represents a memory segment."""
    name: str
    base: int
    limit: int
    protection: str = "rw"


@dataclass
class SegmentTable:
    """
    Segment table for segmentation-based memory management.
    """
    segments: dict[int, Segment] = field(default_factory=dict)
    
    def add_segment(self, seg_num: int, name: str, base: int, limit: int) -> None:
        """Add a segment to the table."""
        self.segments[seg_num] = Segment(name=name, base=base, limit=limit)
        print(f"  Added segment {seg_num} ({name}): base={base}, limit={limit}")
    
    def translate(self, segment_num: int, offset: int) -> Optional[int]:
        """
        Translate a segmented address to physical address.
        
        Returns None if segment fault.
        """
        print(f"\n  Translating segment {segment_num}, offset {offset}:")
        
        if segment_num not in self.segments:
            print(f"    SEGMENT FAULT: Segment {segment_num} not found")
            return None
        
        segment = self.segments[segment_num]
        
        if offset >= segment.limit:
            print(f"    SEGMENT FAULT: Offset {offset} exceeds limit {segment.limit}")
            return None
        
        physical_address = segment.base + offset
        print(f"    Segment: {segment.name}")
        print(f"    Base: {segment.base}")
        print(f"    Physical address: {physical_address}")
        
        return physical_address


class MemoryManager:
    """
    Simulates memory management with paging.
    
    Tracks frame allocation and generates visualization data.
    """
    
    def __init__(self, total_frames: int, page_size: int = 4096):
        self.total_frames = total_frames
        self.page_size = page_size
        self.free_frames: list[int] = list(range(total_frames))
        self.allocated_frames: dict[int, tuple[str, int]] = {}  # frame -> (process, page)
        self.page_tables: dict[str, PageTable] = {}
        self.log: list[str] = []
    
    def create_process(self, process_id: str) -> None:
        """Create a new process with its own page table."""
        self.page_tables[process_id] = PageTable(page_size=self.page_size)
        self._log(f"Created process {process_id}")
    
    def allocate_page(self, process_id: str, page_num: int) -> Optional[int]:
        """
        Allocate a frame for a page.
        
        Returns the frame number or None if no free frames.
        """
        if process_id not in self.page_tables:
            self.create_process(process_id)
        
        if not self.free_frames:
            self._log(f"No free frames for {process_id} page {page_num}")
            return None
        
        frame = self.free_frames.pop(0)
        self.allocated_frames[frame] = (process_id, page_num)
        self.page_tables[process_id].add_mapping(page_num, frame)
        
        self._log(f"Allocated frame {frame} to {process_id} page {page_num}")
        return frame
    
    def deallocate_page(self, process_id: str, page_num: int) -> None:
        """Deallocate a page and free its frame."""
        if process_id not in self.page_tables:
            return
        
        pt = self.page_tables[process_id]
        if page_num not in pt.entries:
            return
        
        frame = pt.entries[page_num].frame_number
        del pt.entries[page_num]
        del self.allocated_frames[frame]
        self.free_frames.append(frame)
        self.free_frames.sort()
        
        self._log(f"Deallocated {process_id} page {page_num}, freed frame {frame}")
    
    def translate_address(self, process_id: str, logical_address: int) -> Optional[int]:
        """Translate a logical address for a process."""
        if process_id not in self.page_tables:
            return None
        
        return self.page_tables[process_id].translate(logical_address)
    
    def get_memory_map(self) -> dict:
        """Get current memory allocation map."""
        return {
            "total_frames": self.total_frames,
            "free_frames": len(self.free_frames),
            "allocated": [
                {"frame": f, "process": p, "page": pg}
                for f, (p, pg) in sorted(self.allocated_frames.items())
            ],
        }
    
    def _log(self, message: str) -> None:
        self.log.append(message)
        print(f"  {message}")


def demonstrate_paging() -> dict:
    """Demonstrate paging and address translation."""
    print("=" * 60)
    print("Paging Demonstration")
    print("=" * 60)
    
    mm = MemoryManager(total_frames=16, page_size=4096)
    
    print("\nAllocating pages for Process P1:")
    mm.create_process("P1")
    for page in range(5):
        mm.allocate_page("P1", page)
    
    print("\nAllocating pages for Process P2:")
    mm.create_process("P2")
    for page in range(3):
        mm.allocate_page("P2", page)
    
    print("\nAddress translations for P1:")
    addresses = [0, 4096, 8192, 5000, 20000]
    translations = []
    
    for addr in addresses:
        physical = mm.translate_address("P1", addr)
        translations.append({
            "logical": addr,
            "physical": physical,
            "status": "success" if physical else "page_fault",
        })
    
    print("\nMemory map:")
    memory_map = mm.get_memory_map()
    print(f"  Total frames: {memory_map['total_frames']}")
    print(f"  Free frames: {memory_map['free_frames']}")
    
    return {
        "name": "paging",
        "memory_map": memory_map,
        "translations": translations,
        "log": mm.log,
    }


def demonstrate_segmentation() -> dict:
    """Demonstrate segmentation."""
    print("\n" + "=" * 60)
    print("Segmentation Demonstration")
    print("=" * 60)
    
    st = SegmentTable()
    
    print("\nCreating segments for a process:")
    st.add_segment(0, "Code", base=0, limit=4000)
    st.add_segment(1, "Data", base=4000, limit=2000)
    st.add_segment(2, "Stack", base=8000, limit=1000)
    st.add_segment(3, "Heap", base=10000, limit=3000)
    
    print("\nSegment translations:")
    translations = []
    
    test_cases = [
        (0, 100),   # Code segment
        (1, 500),   # Data segment
        (2, 200),   # Stack segment
        (2, 1500),  # Stack overflow
        (5, 0),     # Invalid segment
    ]
    
    for seg, offset in test_cases:
        physical = st.translate(seg, offset)
        translations.append({
            "segment": seg,
            "offset": offset,
            "physical": physical,
            "status": "success" if physical else "fault",
        })
    
    return {
        "name": "segmentation",
        "segments": [
            {"num": num, "name": seg.name, "base": seg.base, "limit": seg.limit}
            for num, seg in st.segments.items()
        ],
        "translations": translations,
    }


def demonstrate_address_calculation() -> dict:
    """Demonstrate address calculation details."""
    print("\n" + "=" * 60)
    print("Address Calculation Details")
    print("=" * 60)
    
    page_size = 4096  # 4KB
    logical_address = 13500
    
    page_number = logical_address // page_size
    offset = logical_address % page_size
    
    print(f"\n  Logical Address: {logical_address}")
    print(f"  Page Size: {page_size} bytes")
    print(f"  Page Number: {logical_address} / {page_size} = {page_number}")
    print(f"  Offset: {logical_address} % {page_size} = {offset}")
    
    # Assume page 3 maps to frame 7
    frame_number = 7
    physical_address = frame_number * page_size + offset
    
    print(f"\n  If page {page_number} maps to frame {frame_number}:")
    print(f"  Physical Address = {frame_number} * {page_size} + {offset} = {physical_address}")
    
    return {
        "name": "address_calculation",
        "logical_address": logical_address,
        "page_size": page_size,
        "page_number": page_number,
        "offset": offset,
        "frame_number": frame_number,
        "physical_address": physical_address,
    }


def main() -> None:
    """Main entry point."""
    results = {}
    
    results["paging"] = demonstrate_paging()
    results["segmentation"] = demonstrate_segmentation()
    results["calculation"] = demonstrate_address_calculation()
    
    print("\n" + "=" * 60)
    print("Visualization JSON Output")
    print("=" * 60)
    
    viz_data = {
        "module": "06_memory_management_paging_segmentation",
        "title": "Memory Management: Paging and Segmentation",
        "demonstrations": results,
    }
    
    print(json.dumps(viz_data, indent=2, default=str))


if __name__ == "__main__":
    main()
