import { userDb } from "../db/users";
import { CreateUserDtoType, UpdateUserDtoType, UserResponseDto, UserListResponseDto } from "../dto/user.dto";

/**
 * Normalizes a user from DB to response DTO
 */
function normalizeUserResponse(user: any): UserResponseDto {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    roles: user.roles?.map((ur: any) => ur.role.name) || [],
  };
}

export const userService = {
  /**
   * Gets all client users
   */
  async getAllUsers(): Promise<UserListResponseDto> {
    const users = await userDb.findAll();
    const normalizedUsers = users.map(normalizeUserResponse);

    return {
      users: normalizedUsers,
      total: normalizedUsers.length,
    };
  },

  /**
   * Gets a user by ID
   */
  async getUserById(id: number): Promise<UserResponseDto | null> {
    const user = await userDb.findById(id);
    if (!user) {
      return null;
    }
    return normalizeUserResponse(user);
  },

  /**
   * Creates a new client user
   */
  async createUser(data: CreateUserDtoType): Promise<UserResponseDto> {
    // Check if email already exists
    const existingUser = await userDb.findByEmail(data.email);
    if (existingUser) {
      throw new Error("Email is already in use");
    }

    const user = await userDb.create(data);
    return normalizeUserResponse(user);
  },

  /**
   * Updates an existing user
   */
  async updateUser(id: number, data: UpdateUserDtoType): Promise<UserResponseDto> {
    // Verify that the user exists
    const existingUser = await userDb.findById(id);
    if (!existingUser) {
      throw new Error("User not found");
    }

    // If updating email, verify it's not in use by another user
    if (data.email && data.email !== existingUser.email) {
      const emailInUse = await userDb.findByEmail(data.email);
      if (emailInUse) {
        throw new Error("Email is already in use");
      }
    }

    const updatedUser = await userDb.update(id, data);
    return normalizeUserResponse(updatedUser);
  },

  /**
   * Deletes a user
   */
  async deleteUser(id: number): Promise<void> {
    const existingUser = await userDb.findById(id);
    if (!existingUser) {
      throw new Error("User not found");
    }

    await userDb.delete(id);
  },
};

