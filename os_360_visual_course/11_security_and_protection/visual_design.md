# Visual Design: Security and Protection

## 360° Environment Theme

**Theme:** Security Fortress / Defense Rings

The scene shows a fortress-like structure with concentric rings representing protection domains. Users and processes exist at different privilege levels, and resources are protected by access control mechanisms.

## Color Scheme

- **Kernel Ring:** Red (#ff4444) innermost, highest privilege
- **System Ring:** Orange (#ff8844) system services
- **User Ring:** Blue (#4488ff) user applications
- **Resources:** Green (#00ff88) protected objects
- **Permissions:** Yellow (#ffdd00) access edges
- **Denied Access:** Red (#ff0000) blocked attempts
- **Granted Access:** Green (#00ff00) allowed access
- **Background:** Dark purple (#0a0515)

## Camera Behavior

- **Initial Position:** Above and angled to see all rings
- **Orbit Controls:** Full 360° around the fortress
- **Zoom Range:** 5 units (single entity) to 40 units (full system)
- **Focus Mode:** Click entity to see its permissions
- **Layer Toggle:** Show/hide different protection rings

## Interaction Model

- **Click User/Process:** Show permissions and capabilities
- **Click Resource:** Show ACL entries
- **Access Request:** Simulate access attempt
- **Add Permission:** Grant new access right
- **Revoke Permission:** Remove access right
- **Attack Simulation:** Show security breach attempt

## Visual Element Mapping

| OS Concept | Visual Representation |
|------------|----------------------|
| Protection Ring | Concentric circular wall |
| User | Person icon at ring level |
| Process | Running gear icon |
| Resource | Glowing object (file, device) |
| Permission | Colored edge connecting entities |
| ACL | List panel attached to resource |
| Capability | Token held by process |
| Access Attempt | Arrow from requester to resource |
| Granted | Green glow on arrow |
| Denied | Red X on arrow |

## In-Scene Text Overlays

1. **Near Kernel Ring:** "The kernel has the highest privilege level."
2. **Near User Ring:** "User processes have limited access to system resources."
3. **Near ACL:** "Access Control Lists specify who can access each resource."
4. **During Access:** "The system checks permissions before granting access."
5. **On Denial:** "Access denied: insufficient permissions."
6. **On Grant:** "Access granted: permission verified."

## Animation Sequences

### Access Request Flow
1. Process initiates access request
2. Arrow extends toward resource
3. System checks permissions (ACL highlights)
4. Permission found: arrow turns green, access granted
5. Or: permission missing: arrow turns red, access denied

### Privilege Escalation Attempt
1. User process tries to access kernel resource
2. Request crosses ring boundaries
3. Protection check fails
4. Access blocked with red barrier
5. Security alert triggered

### ACL Modification
1. Admin selects resource
2. ACL panel opens
3. New permission entry added
4. Permission edge appears
5. Access now possible
