import { z } from "zod";

// DTOs for request validation
export const CreateUserDto = z.object({
  email: z.email("Invalid email"),
  name: z.string().min(1, "Name is required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const UpdateUserDto = z.object({
  email: z.email("Invalid email").optional(),
  name: z.string().min(1, "Name is required").optional(),
  password: z.string().min(6, "Password must be at least 6 characters").optional(),
});

export type CreateUserDtoType = z.infer<typeof CreateUserDto>;
export type UpdateUserDtoType = z.infer<typeof UpdateUserDto>;

// DTOs for response normalization
export interface UserResponseDto {
  id: number;
  email: string;
  name: string;
  roles: string[];
  createdAt?: Date;
}

export interface UserListResponseDto {
  users: UserResponseDto[];
  total: number;
}

