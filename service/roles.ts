import { roleDb } from "../db/roles";
import {
  AssignRoleDtoType,
  AssignRoleByNameDtoType,
  RemoveRoleDtoType,
  CreateRoleDtoType,
  UpdateRoleDtoType,
  RoleResponseDto,
  UserRolesResponseDto,
  RolesListResponseDto,
} from "../dto/role.dto";
import { userDb } from "../db/users";

/**
 * Normalizes a role to response DTO
 */
function normalizeRoleResponse(role: any): RoleResponseDto {
  return {
    id: role.id,
    name: role.name,
  };
}

export const roleService = {
  /**
   * Gets all available roles
   */
  async getAllRoles(): Promise<RolesListResponseDto> {
    const roles = await roleDb.findAllRoles();
    const normalizedRoles = roles.map(normalizeRoleResponse);

    return {
      roles: normalizedRoles,
      total: normalizedRoles.length,
    };
  },

  /**
   * Gets the roles of a user
   */
  async getUserRoles(userId: number): Promise<UserRolesResponseDto> {
    // Verify that the user exists
    const user = await userDb.findById(userId);
    if (!user) {
      throw new Error("User not found");
    }

    const roles = await roleDb.getUserRoles(userId);
    const normalizedRoles = roles.map(normalizeRoleResponse);

    return {
      userId,
      roles: normalizedRoles,
    };
  },

  /**
   * Assigns a role to a user by ID
   */
  async assignRoleToUser(data: AssignRoleDtoType): Promise<RoleResponseDto> {
    // Verify that the user exists
    const user = await userDb.findById(data.userId);
    if (!user) {
      throw new Error("User not found");
    }

    // Verify that the role exists
    const role = await roleDb.findRoleById(data.roleId);
    if (!role) {
      throw new Error("Role not found");
    }

    const userRole = await roleDb.assignRoleToUser(data.userId, data.roleId);
    return normalizeRoleResponse(userRole.role);
  },

  /**
   * Assigns a role to a user by name
   */
  async assignRoleToUserByName(data: AssignRoleByNameDtoType): Promise<RoleResponseDto> {
    // Verify that the user exists
    const user = await userDb.findById(data.userId);
    if (!user) {
      throw new Error("User not found");
    }

    // Find the role by name
    const role = await roleDb.findRoleByName(data.roleName);
    if (!role) {
      throw new Error("Role not found");
    }

    const userRole = await roleDb.assignRoleToUser(data.userId, role.id);
    return normalizeRoleResponse(userRole.role);
  },

  /**
   * Removes a role from a user
   */
  async removeRoleFromUser(data: RemoveRoleDtoType): Promise<void> {
    // Verify that the user exists
    const user = await userDb.findById(data.userId);
    if (!user) {
      throw new Error("User not found");
    }

    // Verify that the role exists
    const role = await roleDb.findRoleById(data.roleId);
    if (!role) {
      throw new Error("Role not found");
    }

    // Verify that the role is assigned to the user
    const userRoles = await roleDb.getUserRoles(data.userId);
    const hasRole = userRoles.some((r) => r.id === data.roleId);
    if (!hasRole) {
      throw new Error("Role is not assigned to this user");
    }

    await roleDb.removeRoleFromUser(data.userId, data.roleId);
  },

  /**
   * Gets a role by ID
   */
  async getRoleById(id: number): Promise<RoleResponseDto | null> {
    const role = await roleDb.findRoleById(id);
    if (!role) {
      return null;
    }
    return normalizeRoleResponse(role);
  },

  /**
   * Creates a new role
   */
  async createRole(data: CreateRoleDtoType): Promise<RoleResponseDto> {
    // Check if the name already exists
    const existingRole = await roleDb.findRoleByName(data.name);
    if (existingRole) {
      throw new Error("Role name is already in use");
    }

    const role = await roleDb.createRole(data.name);
    return normalizeRoleResponse(role);
  },

  /**
   * Updates an existing role
   */
  async updateRole(id: number, data: UpdateRoleDtoType): Promise<RoleResponseDto> {
    // Verify that the role exists
    const existingRole = await roleDb.findRoleById(id);
    if (!existingRole) {
      throw new Error("Role not found");
    }

    // If updating the name, verify it's not in use by another role
    if (data.name && data.name !== existingRole.name) {
      const nameInUse = await roleDb.findRoleByName(data.name);
      if (nameInUse) {
        throw new Error("Role name is already in use");
      }
    }

    const updatedRole = await roleDb.updateRole(id, data.name);
    return normalizeRoleResponse(updatedRole);
  },

  /**
   * Deletes a role
   */
  async deleteRole(id: number): Promise<void> {
    const existingRole = await roleDb.findRoleById(id);
    if (!existingRole) {
      throw new Error("Role not found");
    }

    await roleDb.deleteRole(id);
  },
};

