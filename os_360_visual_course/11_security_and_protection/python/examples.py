"""
11_security_and_protection - Python Examples

This module demonstrates security and protection concepts including
access control, permissions, and authentication.
"""

from dataclasses import dataclass, field
from typing import Optional
from enum import Enum, Flag, auto
import json


class Permission(Flag):
    """File/resource permissions."""
    NONE = 0
    READ = auto()
    WRITE = auto()
    EXECUTE = auto()
    DELETE = auto()
    ALL = READ | WRITE | EXECUTE | DELETE


@dataclass
class User:
    """Represents a system user."""
    uid: int
    name: str
    groups: list[str]
    is_admin: bool = False


@dataclass
class Resource:
    """Represents a protected resource."""
    name: str
    owner: str
    acl: dict[str, Permission] = field(default_factory=dict)


@dataclass
class AccessResult:
    """Result of an access check."""
    granted: bool
    reason: str
    user: str
    resource: str
    permission: Permission


class AccessControlList:
    """
    Implements Access Control List (ACL) based security.
    
    Each resource has a list of (user/group, permissions) entries.
    """
    
    def __init__(self):
        self.users: dict[str, User] = {}
        self.resources: dict[str, Resource] = {}
        self.log: list[str] = []
    
    def add_user(self, user: User) -> None:
        """Add a user to the system."""
        self.users[user.name] = user
        self._log(f"Added user: {user.name} (uid={user.uid}, groups={user.groups})")
    
    def add_resource(self, resource: Resource) -> None:
        """Add a resource to the system."""
        self.resources[resource.name] = resource
        self._log(f"Added resource: {resource.name} (owner={resource.owner})")
    
    def grant_permission(self, resource_name: str, subject: str, permission: Permission) -> None:
        """Grant permission to a user or group."""
        if resource_name not in self.resources:
            raise ValueError(f"Resource not found: {resource_name}")
        
        resource = self.resources[resource_name]
        if subject in resource.acl:
            resource.acl[subject] |= permission
        else:
            resource.acl[subject] = permission
        
        self._log(f"Granted {permission.name} on {resource_name} to {subject}")
    
    def revoke_permission(self, resource_name: str, subject: str, permission: Permission) -> None:
        """Revoke permission from a user or group."""
        if resource_name not in self.resources:
            raise ValueError(f"Resource not found: {resource_name}")
        
        resource = self.resources[resource_name]
        if subject in resource.acl:
            resource.acl[subject] &= ~permission
            self._log(f"Revoked {permission.name} on {resource_name} from {subject}")
    
    def check_access(self, user_name: str, resource_name: str, permission: Permission) -> AccessResult:
        """Check if a user has permission to access a resource."""
        if user_name not in self.users:
            return AccessResult(False, "User not found", user_name, resource_name, permission)
        
        if resource_name not in self.resources:
            return AccessResult(False, "Resource not found", user_name, resource_name, permission)
        
        user = self.users[user_name]
        resource = self.resources[resource_name]
        
        # Admin has all permissions
        if user.is_admin:
            self._log(f"ACCESS GRANTED: {user_name} -> {resource_name} ({permission.name}) [admin]")
            return AccessResult(True, "Admin access", user_name, resource_name, permission)
        
        # Owner has all permissions
        if resource.owner == user_name:
            self._log(f"ACCESS GRANTED: {user_name} -> {resource_name} ({permission.name}) [owner]")
            return AccessResult(True, "Owner access", user_name, resource_name, permission)
        
        # Check user's direct permission
        if user_name in resource.acl:
            if permission in resource.acl[user_name]:
                self._log(f"ACCESS GRANTED: {user_name} -> {resource_name} ({permission.name}) [ACL]")
                return AccessResult(True, "ACL permission", user_name, resource_name, permission)
        
        # Check group permissions
        for group in user.groups:
            if group in resource.acl:
                if permission in resource.acl[group]:
                    self._log(f"ACCESS GRANTED: {user_name} -> {resource_name} ({permission.name}) [group:{group}]")
                    return AccessResult(True, f"Group {group} permission", user_name, resource_name, permission)
        
        self._log(f"ACCESS DENIED: {user_name} -> {resource_name} ({permission.name})")
        return AccessResult(False, "No permission", user_name, resource_name, permission)
    
    def _log(self, message: str) -> None:
        self.log.append(message)
        print(f"  {message}")


class CapabilitySystem:
    """
    Implements capability-based security.
    
    Users hold capability tokens that grant specific access rights.
    """
    
    def __init__(self):
        self.capabilities: dict[str, list[tuple[str, Permission]]] = {}
        self.log: list[str] = []
    
    def grant_capability(self, user: str, resource: str, permission: Permission) -> str:
        """Grant a capability token to a user."""
        token = f"cap_{user}_{resource}_{permission.value}"
        
        if user not in self.capabilities:
            self.capabilities[user] = []
        
        self.capabilities[user].append((resource, permission))
        self._log(f"Granted capability: {user} can {permission.name} on {resource}")
        return token
    
    def check_capability(self, user: str, resource: str, permission: Permission) -> bool:
        """Check if user has capability for the requested access."""
        if user not in self.capabilities:
            self._log(f"DENIED: {user} has no capabilities")
            return False
        
        for cap_resource, cap_permission in self.capabilities[user]:
            if cap_resource == resource and permission in cap_permission:
                self._log(f"GRANTED: {user} has capability for {permission.name} on {resource}")
                return True
        
        self._log(f"DENIED: {user} lacks capability for {permission.name} on {resource}")
        return False
    
    def _log(self, message: str) -> None:
        self.log.append(message)
        print(f"  {message}")


def demonstrate_acl() -> dict:
    """Demonstrate ACL-based access control."""
    print("=" * 60)
    print("Access Control List (ACL) Demonstration")
    print("=" * 60)
    
    acl = AccessControlList()
    
    # Create users
    acl.add_user(User(1000, "alice", ["developers", "users"]))
    acl.add_user(User(1001, "bob", ["users"]))
    acl.add_user(User(0, "root", ["wheel"], is_admin=True))
    
    # Create resources
    acl.add_resource(Resource("project_code", "alice"))
    acl.add_resource(Resource("system_config", "root"))
    
    # Set permissions
    acl.grant_permission("project_code", "developers", Permission.READ | Permission.WRITE)
    acl.grant_permission("project_code", "users", Permission.READ)
    
    print("\nAccess checks:")
    results = []
    
    # Test various access attempts
    results.append(acl.check_access("alice", "project_code", Permission.WRITE))
    results.append(acl.check_access("bob", "project_code", Permission.READ))
    results.append(acl.check_access("bob", "project_code", Permission.WRITE))
    results.append(acl.check_access("root", "system_config", Permission.ALL))
    results.append(acl.check_access("alice", "system_config", Permission.READ))
    
    return {
        "name": "acl_demo",
        "results": [{"granted": r.granted, "reason": r.reason} for r in results],
    }


def demonstrate_capabilities() -> dict:
    """Demonstrate capability-based security."""
    print("\n" + "=" * 60)
    print("Capability-Based Security Demonstration")
    print("=" * 60)
    
    caps = CapabilitySystem()
    
    # Grant capabilities
    caps.grant_capability("alice", "database", Permission.READ | Permission.WRITE)
    caps.grant_capability("bob", "database", Permission.READ)
    caps.grant_capability("alice", "logs", Permission.READ)
    
    print("\nCapability checks:")
    results = []
    
    results.append(("alice", "database", "WRITE", caps.check_capability("alice", "database", Permission.WRITE)))
    results.append(("bob", "database", "WRITE", caps.check_capability("bob", "database", Permission.WRITE)))
    results.append(("alice", "logs", "READ", caps.check_capability("alice", "logs", Permission.READ)))
    
    return {
        "name": "capability_demo",
        "results": [{"user": r[0], "resource": r[1], "permission": r[2], "granted": r[3]} for r in results],
    }


def main() -> None:
    """Main entry point."""
    results = {}
    
    results["acl"] = demonstrate_acl()
    results["capabilities"] = demonstrate_capabilities()
    
    print("\n" + "=" * 60)
    print("Visualization JSON Output")
    print("=" * 60)
    
    viz_data = {
        "module": "11_security_and_protection",
        "title": "Security and Protection",
        "demonstrations": results,
    }
    
    print(json.dumps(viz_data, indent=2, default=str))


if __name__ == "__main__":
    main()
