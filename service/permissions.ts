import { permissionDb } from "../db/permissions";
import {
  AssignPermissionDtoType,
  AssignPermissionByNameDtoType,
  RemovePermissionDtoType,
  CreatePermissionDtoType,
  UpdatePermissionDtoType,
  PermissionResponseDto,
  UserPermissionsResponseDto,
  PermissionsListResponseDto,
} from "../dto/permission.dto";
import { userDb } from "../db/users";

/**
 * Normalizes a permission to response DTO
 */
function normalizePermissionResponse(permission: any): PermissionResponseDto {
  return {
    id: permission.id,
    name: permission.name,
  };
}

export const permissionService = {
  /**
   * Gets all available permissions
   */
  async getAllPermissions(): Promise<PermissionsListResponseDto> {
    const permissions = await permissionDb.findAll();
    const normalizedPermissions = permissions.map(normalizePermissionResponse);

    return {
      permissions: normalizedPermissions,
      total: normalizedPermissions.length,
    };
  },

  /**
   * Gets the permissions of a user
   */
  async getUserPermissions(userId: number): Promise<UserPermissionsResponseDto> {
    // Verify that the user exists
    const user = await userDb.findById(userId);
    if (!user) {
      throw new Error("User not found");
    }

    const permissions = await permissionDb.getUserPermissions(userId);
    const normalizedPermissions = permissions.map(normalizePermissionResponse);

    return {
      userId,
      permissions: normalizedPermissions,
    };
  },

  /**
   * Assigns a permission to a user by ID
   */
  async assignPermissionToUser(data: AssignPermissionDtoType): Promise<PermissionResponseDto> {
    // Verify that the user exists
    const user = await userDb.findById(data.userId);
    if (!user) {
      throw new Error("User not found");
    }

    // Verify that the permission exists
    const permission = await permissionDb.findById(data.permissionId);
    if (!permission) {
      throw new Error("Permission not found");
    }

    const userPermission = await permissionDb.assignToUser(data.userId, data.permissionId);
    return normalizePermissionResponse(userPermission.permission);
  },

  /**
   * Assigns a permission to a user by name
   */
  async assignPermissionToUserByName(data: AssignPermissionByNameDtoType): Promise<PermissionResponseDto> {
    // Verify that the user exists
    const user = await userDb.findById(data.userId);
    if (!user) {
      throw new Error("User not found");
    }

    // Find the permission by name
    const permission = await permissionDb.findByName(data.permissionName);
    if (!permission) {
      throw new Error("Permission not found");
    }

    const userPermission = await permissionDb.assignToUser(data.userId, permission.id);
    return normalizePermissionResponse(userPermission.permission);
  },

  /**
   * Removes a permission from a user
   */
  async removePermissionFromUser(data: RemovePermissionDtoType): Promise<void> {
    // Verify that the user exists
    const user = await userDb.findById(data.userId);
    if (!user) {
      throw new Error("User not found");
    }

    // Verify that the permission exists
    const permission = await permissionDb.findById(data.permissionId);
    if (!permission) {
      throw new Error("Permission not found");
    }

    // Verify that the permission is assigned to the user
    const userPermissions = await permissionDb.getUserPermissions(data.userId);
    const hasPermission = userPermissions.some((p) => p.id === data.permissionId);
    if (!hasPermission) {
      throw new Error("Permission is not assigned to this user");
    }

    await permissionDb.removeFromUser(data.userId, data.permissionId);
  },

  /**
   * Gets a permission by ID
   */
  async getPermissionById(id: number): Promise<PermissionResponseDto | null> {
    const permission = await permissionDb.findById(id);
    if (!permission) {
      return null;
    }
    return normalizePermissionResponse(permission);
  },

  /**
   * Creates a new permission
   */
  async createPermission(data: CreatePermissionDtoType): Promise<PermissionResponseDto> {
    // Check if the name already exists
    const existingPermission = await permissionDb.findByName(data.name);
    if (existingPermission) {
      throw new Error("Permission name is already in use");
    }

    const permission = await permissionDb.create(data);
    return normalizePermissionResponse(permission);
  },

  /**
   * Updates an existing permission
   */
  async updatePermission(id: number, data: UpdatePermissionDtoType): Promise<PermissionResponseDto> {
    // Verify that the permission exists
    const existingPermission = await permissionDb.findById(id);
    if (!existingPermission) {
      throw new Error("Permission not found");
    }

    // If updating the name, verify it's not in use by another permission
    if (data.name && data.name !== existingPermission.name) {
      const nameInUse = await permissionDb.findByName(data.name);
      if (nameInUse) {
        throw new Error("Permission name is already in use");
      }
    }

    const updatedPermission = await permissionDb.update(id, data);
    return normalizePermissionResponse(updatedPermission);
  },

  /**
   * Deletes a permission
   */
  async deletePermission(id: number): Promise<void> {
    const existingPermission = await permissionDb.findById(id);
    if (!existingPermission) {
      throw new Error("Permission not found");
    }

    await permissionDb.delete(id);
  },
};

