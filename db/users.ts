import { prisma } from "../lib/prisma";
import { CreateUserDtoType, UpdateUserDtoType } from "../dto/user.dto";
import { Prisma } from "../generated/prisma/client";

export const userDb = {
  /**
   * Gets all users with their roles
   */
  async findAll() {
    return await prisma.user.findMany({
      include: {
        roles: {
          include: {
            role: true,
          },
        },
      },
      orderBy: {
        id: "asc",
      },
    });
  },

  /**
   * Gets a user by ID with their roles
   */
  async findById(id: number) {
    return await prisma.user.findUnique({
      where: { id },
      include: {
        roles: {
          include: {
            role: true,
          },
        },
      },
    });
  },

  /**
   * Gets a user by email
   */
  async findByEmail(email: string) {
    return await prisma.user.findUnique({
      where: { email },
      include: {
        roles: {
          include: {
            role: true,
          },
        },
      },
    });
  },

  /**
   * Creates a new user with "client" role
   */
  async create(data: CreateUserDtoType) {
    // Find or create the "client" role
    let clientRole = await prisma.role.findUnique({
      where: { name: "client" },
    });

    if (!clientRole) {
      clientRole = await prisma.role.create({
        data: { name: "client" },
      });
    }

    // Create the user with the client role
    return await prisma.user.create({
      data: {
        email: data.email,
        name: data.name,
        password: data.password, // In production, this should be hashed
        roles: {
          create: {
            roleId: clientRole.id,
          },
        },
      },
      include: {
        roles: {
          include: {
            role: true,
          },
        },
      },
    });
  },

  /**
   * Updates an existing user
   */
  async update(id: number, data: UpdateUserDtoType) {
    const updateData: Prisma.UserUpdateInput = {};

    if (data.email) updateData.email = data.email;
    if (data.name) updateData.name = data.name;
    if (data.password) updateData.password = data.password; // In production, this should be hashed

    return await prisma.user.update({
      where: { id },
      data: updateData,
      include: {
        roles: {
          include: {
            role: true,
          },
        },
      },
    });
  },

  /**
   * Deletes a user
   */
  async delete(id: number) {
    // First delete the relationships
    await prisma.userRoles.deleteMany({
      where: { userId: id },
    });

    await prisma.userPermissions.deleteMany({
      where: { userId: id },
    });

    // Then delete the user
    return await prisma.user.delete({
      where: { id },
    });
  },
};

