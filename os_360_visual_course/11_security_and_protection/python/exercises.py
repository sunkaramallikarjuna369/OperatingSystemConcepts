"""
11_security_and_protection - Exercises

Complete these exercises to master security concepts.
"""

from typing import Optional
from dataclasses import dataclass
from enum import Flag, auto


class Permission(Flag):
    NONE = 0
    READ = auto()
    WRITE = auto()
    EXECUTE = auto()


# =============================================================================
# Exercise 1: Parse Unix Permissions
# =============================================================================

def parse_unix_permissions(mode: str) -> dict:
    """
    Parse Unix permission string into structured format.
    
    Args:
        mode: Permission string like "rwxr-xr--"
        
    Returns:
        Dictionary with owner, group, other permissions
        
    Example:
        >>> parse_unix_permissions("rwxr-xr--")
        {
            "owner": {"read": True, "write": True, "execute": True},
            "group": {"read": True, "write": False, "execute": True},
            "other": {"read": True, "write": False, "execute": False}
        }
    """
    # TODO: Implement permission parsing
    pass


# =============================================================================
# Exercise 2: Check ACL Permission
# =============================================================================

@dataclass
class ACLEntry:
    subject: str  # user or group name
    permissions: Permission


def check_acl_permission(
    acl: list[ACLEntry],
    user: str,
    user_groups: list[str],
    required: Permission
) -> bool:
    """
    Check if user has required permission based on ACL.
    
    Args:
        acl: List of ACL entries
        user: Username to check
        user_groups: Groups the user belongs to
        required: Required permission
        
    Returns:
        True if permission granted, False otherwise
        
    Example:
        >>> acl = [
        ...     ACLEntry("alice", Permission.READ | Permission.WRITE),
        ...     ACLEntry("developers", Permission.READ),
        ... ]
        >>> check_acl_permission(acl, "alice", ["users"], Permission.WRITE)
        True
        >>> check_acl_permission(acl, "bob", ["developers"], Permission.READ)
        True
        >>> check_acl_permission(acl, "bob", ["users"], Permission.READ)
        False
    """
    # TODO: Implement ACL permission check
    pass


# =============================================================================
# Exercise 3: Validate Password Strength
# =============================================================================

def validate_password(password: str) -> dict:
    """
    Validate password strength.
    
    Requirements:
    - At least 8 characters
    - At least one uppercase letter
    - At least one lowercase letter
    - At least one digit
    - At least one special character (!@#$%^&*)
    
    Args:
        password: Password to validate
        
    Returns:
        Dictionary with:
        - valid: bool
        - score: int (0-5, one point per requirement met)
        - missing: list of unmet requirements
        
    Example:
        >>> validate_password("Abc123!@")
        {"valid": True, "score": 5, "missing": []}
        
        >>> validate_password("abc")
        {"valid": False, "score": 1, "missing": ["length", "uppercase", "digit", "special"]}
    """
    # TODO: Implement password validation
    pass


# =============================================================================
# Exercise 4: Protection Ring Check
# =============================================================================

def can_access_ring(source_ring: int, target_ring: int, is_syscall: bool = False) -> bool:
    """
    Check if access between protection rings is allowed.
    
    Rules:
    - Lower ring numbers have higher privilege (0 = kernel)
    - Can always access same or higher ring number
    - Can only access lower ring via system call
    
    Args:
        source_ring: Ring level of requester (0-3)
        target_ring: Ring level of target resource (0-3)
        is_syscall: Whether this is a system call
        
    Returns:
        True if access allowed, False otherwise
        
    Example:
        >>> can_access_ring(3, 3, False)  # User to user
        True
        >>> can_access_ring(3, 0, False)  # User to kernel (no syscall)
        False
        >>> can_access_ring(3, 0, True)   # User to kernel (syscall)
        True
    """
    # TODO: Implement ring access check
    pass


# =============================================================================
# Exercise 5: Capability Token Validation
# =============================================================================

def create_capability_token(
    user: str,
    resource: str,
    permissions: Permission,
    expiry: int
) -> str:
    """
    Create a capability token string.
    
    Format: "user:resource:permissions:expiry"
    
    Args:
        user: Username
        resource: Resource identifier
        permissions: Granted permissions
        expiry: Expiry timestamp
        
    Returns:
        Capability token string
    """
    # TODO: Implement token creation
    pass


def validate_capability_token(
    token: str,
    current_time: int,
    required_permission: Permission
) -> bool:
    """
    Validate a capability token.
    
    Args:
        token: Capability token string
        current_time: Current timestamp
        required_permission: Permission being requested
        
    Returns:
        True if token is valid and grants required permission
        
    Example:
        >>> token = "alice:file1:3:1000"  # READ|WRITE, expires at 1000
        >>> validate_capability_token(token, 500, Permission.READ)
        True
        >>> validate_capability_token(token, 1500, Permission.READ)
        False  # Expired
    """
    # TODO: Implement token validation
    pass


# =============================================================================
# Exercise 6: Access Control Matrix
# =============================================================================

def build_access_matrix(
    subjects: list[str],
    objects: list[str],
    permissions: list[tuple[str, str, Permission]]
) -> dict[str, dict[str, Permission]]:
    """
    Build an access control matrix from permission tuples.
    
    Args:
        subjects: List of subject names (users/processes)
        objects: List of object names (resources)
        permissions: List of (subject, object, permission) tuples
        
    Returns:
        Nested dictionary: matrix[subject][object] = permissions
        
    Example:
        >>> subjects = ["alice", "bob"]
        >>> objects = ["file1", "file2"]
        >>> perms = [
        ...     ("alice", "file1", Permission.READ | Permission.WRITE),
        ...     ("bob", "file1", Permission.READ),
        ... ]
        >>> matrix = build_access_matrix(subjects, objects, perms)
        >>> matrix["alice"]["file1"]
        Permission.READ | Permission.WRITE
    """
    # TODO: Implement access matrix building
    pass


# =============================================================================
# Test Suite
# =============================================================================

def run_tests() -> None:
    """Run all exercise tests."""
    print("=" * 60)
    print("Running Exercise Tests")
    print("=" * 60)
    
    # Test Exercise 1
    print("\nExercise 1: parse_unix_permissions")
    try:
        result = parse_unix_permissions("rwxr-xr--")
        assert result["owner"]["read"] is True
        assert result["owner"]["write"] is True
        assert result["group"]["write"] is False
        assert result["other"]["execute"] is False
        print("  PASSED")
    except (AssertionError, TypeError, KeyError):
        print("  FAILED - Check your implementation")
    
    # Test Exercise 2
    print("\nExercise 2: check_acl_permission")
    try:
        acl = [
            ACLEntry("alice", Permission.READ | Permission.WRITE),
            ACLEntry("developers", Permission.READ),
        ]
        assert check_acl_permission(acl, "alice", ["users"], Permission.WRITE) is True
        assert check_acl_permission(acl, "bob", ["developers"], Permission.READ) is True
        assert check_acl_permission(acl, "bob", ["users"], Permission.READ) is False
        print("  PASSED")
    except (AssertionError, TypeError):
        print("  FAILED - Check your implementation")
    
    # Test Exercise 3
    print("\nExercise 3: validate_password")
    try:
        result = validate_password("Abc123!@")
        assert result["valid"] is True
        assert result["score"] == 5
        
        result = validate_password("abc")
        assert result["valid"] is False
        print("  PASSED")
    except (AssertionError, TypeError, KeyError):
        print("  FAILED - Check your implementation")
    
    # Test Exercise 4
    print("\nExercise 4: can_access_ring")
    try:
        assert can_access_ring(3, 3, False) is True
        assert can_access_ring(3, 0, False) is False
        assert can_access_ring(3, 0, True) is True
        assert can_access_ring(0, 3, False) is True
        print("  PASSED")
    except (AssertionError, TypeError):
        print("  FAILED - Check your implementation")
    
    # Test Exercise 5
    print("\nExercise 5: capability tokens")
    try:
        token = create_capability_token("alice", "file1", Permission.READ | Permission.WRITE, 1000)
        assert validate_capability_token(token, 500, Permission.READ) is True
        assert validate_capability_token(token, 1500, Permission.READ) is False
        print("  PASSED")
    except (AssertionError, TypeError):
        print("  FAILED - Check your implementation")
    
    # Test Exercise 6
    print("\nExercise 6: build_access_matrix")
    try:
        subjects = ["alice", "bob"]
        objects = ["file1", "file2"]
        perms = [
            ("alice", "file1", Permission.READ | Permission.WRITE),
            ("bob", "file1", Permission.READ),
        ]
        matrix = build_access_matrix(subjects, objects, perms)
        assert Permission.WRITE in matrix["alice"]["file1"]
        assert Permission.WRITE not in matrix["bob"]["file1"]
        print("  PASSED")
    except (AssertionError, TypeError, KeyError):
        print("  FAILED - Check your implementation")
    
    print("\n" + "=" * 60)
    print("Test run complete!")
    print("=" * 60)


if __name__ == "__main__":
    run_tests()
