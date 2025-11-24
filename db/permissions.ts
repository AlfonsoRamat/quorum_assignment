import { prisma } from "../lib/prisma";
import { CreatePermissionDtoType, UpdatePermissionDtoType } from "../dto/permission.dto";

export const permissionDb = {
  /**
   * Gets all permissions
   */
  async findAll() {
    return await prisma.permission.findMany({
      orderBy: {
        name: "asc",
      },
    });
  },

  /**
   * Gets a permission by ID
   */
  async findById(id: number) {
    return await prisma.permission.findUnique({
      where: { id },
    });
  },

  /**
   * Gets a permission by name
   */
  async findByName(name: string) {
    return await prisma.permission.findUnique({
      where: { name },
    });
  },

  /**
   * Gets the permissions of a user
   */
  async getUserPermissions(userId: number) {
    const userPermissions = await prisma.userPermissions.findMany({
      where: { userId },
      include: {
        permission: true,
      },
    });

    return userPermissions.map((up) => up.permission);
  },

  /**
   * Assigns a permission to a user
   */
  async assignToUser(userId: number, permissionId: number) {
    // Check if the relationship already exists
    const existing = await prisma.userPermissions.findUnique({
      where: {
        userId_permissionId: {
          userId,
          permissionId,
        },
      },
    });

    if (existing) {
      throw new Error("Permission is already assigned to this user");
    }

    return await prisma.userPermissions.create({
      data: {
        userId,
        permissionId,
      },
      include: {
        permission: true,
      },
    });
  },

  /**
   * Removes a permission from a user
   */
  async removeFromUser(userId: number, permissionId: number) {
    return await prisma.userPermissions.delete({
      where: {
        userId_permissionId: {
          userId,
          permissionId,
        },
      },
    });
  },

  /**
   * Creates a new permission
   */
  async create(data: CreatePermissionDtoType) {
    return await prisma.permission.create({
      data: { name: data.name },
    });
  },

  /**
   * Updates an existing permission
   */
  async update(id: number, data: UpdatePermissionDtoType) {
    return await prisma.permission.update({
      where: { id },
      data: { name: data.name },
    });
  },

  /**
   * Deletes a permission
   */
  async delete(id: number) {
    // First delete the relationships
    await prisma.userPermissions.deleteMany({
      where: { permissionId: id },
    });

    await prisma.rolesPermissions.deleteMany({
      where: { permissionId: id },
    });

    // Then delete the permission
    return await prisma.permission.delete({
      where: { id },
    });
  },
};

