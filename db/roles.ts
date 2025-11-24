import { prisma } from "../lib/prisma";

export const roleDb = {
  /**
   * Gets all roles
   */
  async findAllRoles() {
    return await prisma.role.findMany({
      orderBy: {
        name: "asc",
      },
    });
  },

  /**
   * Gets a role by ID
   */
  async findRoleById(id: number) {
    return await prisma.role.findUnique({
      where: { id },
    });
  },

  /**
   * Gets a role by name
   */
  async findRoleByName(name: string) {
    return await prisma.role.findUnique({
      where: { name },
    });
  },

  /**
   * Gets the roles of a user
   */
  async getUserRoles(userId: number) {
    const userRoles = await prisma.userRoles.findMany({
      where: { userId },
      include: {
        role: true,
      },
    });

    return userRoles.map((ur) => ur.role);
  },

  /**
   * Assigns a role to a user
   */
  async assignRoleToUser(userId: number, roleId: number) {
    // Check if the relationship already exists
    const existing = await prisma.userRoles.findUnique({
      where: {
        userId_roleId: {
          userId,
          roleId,
        },
      },
    });

    if (existing) {
      throw new Error("Role is already assigned to this user");
    }

    return await prisma.userRoles.create({
      data: {
        userId,
        roleId,
      },
      include: {
        role: true,
      },
    });
  },

  /**
   * Removes a role from a user
   */
  async removeRoleFromUser(userId: number, roleId: number) {
    return await prisma.userRoles.delete({
      where: {
        userId_roleId: {
          userId,
          roleId,
        },
      },
    });
  },

  /**
   * Creates a new role
   */
  async createRole(name: string) {
    return await prisma.role.create({
      data: { name },
    });
  },

  /**
   * Updates an existing role
   */
  async updateRole(id: number, name: string) {
    return await prisma.role.update({
      where: { id },
      data: { name },
    });
  },

  /**
   * Deletes a role
   */
  async deleteRole(id: number) {
    // First delete the relationships
    await prisma.userRoles.deleteMany({
      where: { roleId: id },
    });

    await prisma.rolesPermissions.deleteMany({
      where: { roleId: id },
    });

    // Then delete the role
    return await prisma.role.delete({
      where: { id },
    });
  },
};

