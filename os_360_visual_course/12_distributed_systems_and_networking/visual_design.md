# Visual Design: Distributed Systems and Networking

## 360° Environment Theme

**Theme:** Network Galaxy / Connected Universe

The scene shows a network of nodes floating in space, connected by glowing communication links. Each node represents a machine in the distributed system, and messages travel visibly between them.

## Color Scheme

- **Server Nodes:** Blue (#4488ff) primary servers
- **Client Nodes:** Green (#00ff88) client machines
- **Leader Node:** Gold (#ffdd00) elected leader
- **Network Links:** Cyan (#00ffff) connections
- **Messages:** Orange (#ff8844) traveling packets
- **Failed Node:** Red (#ff4444) offline/crashed
- **Background:** Deep space (#050510)

## Camera Behavior

- **Initial Position:** Above and angled to see network topology
- **Orbit Controls:** Full 360° around the network
- **Zoom Range:** 5 units (single node) to 50 units (full network)
- **Focus Mode:** Click node to center view
- **Follow Message:** Track message as it travels

## Interaction Model

- **Click Node:** Show node status and connections
- **Send Message:** Select source and destination
- **Fail Node:** Simulate node crash
- **Recover Node:** Bring node back online
- **Start Election:** Trigger leader election
- **Show Clocks:** Display logical clock values

## Visual Element Mapping

| OS Concept | Visual Representation |
|------------|----------------------|
| Machine/Node | Glowing sphere |
| Network Link | Glowing line between nodes |
| Message | Small packet traveling on link |
| Server | Larger blue sphere |
| Client | Smaller green sphere |
| Leader | Gold crown/halo on node |
| Failed Node | Dim red, broken links |
| Logical Clock | Counter display on node |
| Partition | Gap in network links |

## In-Scene Text Overlays

1. **Near Network:** "Distributed systems are many machines working together."
2. **Near Message:** "Nodes communicate by sending messages over the network."
3. **During Election:** "Leader election chooses one node to coordinate."
4. **On Failure:** "The system must handle node failures gracefully."
5. **Near Clocks:** "Logical clocks help order events across nodes."

## Animation Sequences

### Message Passing
1. Source node creates message (glow)
2. Message packet appears
3. Packet travels along network link
4. Destination node receives (flash)
5. Optional: acknowledgment returns

### Leader Election
1. Current leader fails (turns red)
2. Nodes detect failure
3. Election messages broadcast
4. Nodes vote (messages converge)
5. New leader elected (turns gold)
6. Announcement broadcast

### Network Partition
1. Links between groups break
2. Two separate clusters form
3. Each cluster operates independently
4. Show split-brain scenario
5. Partition heals, reconciliation
