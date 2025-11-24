import { z } from "zod";

// DTOs for role assignment
export const AssignRoleDto = z.object({
  userId: z.number().int().positive("User ID must be a positive number"),
  roleId: z.number().int().positive("Role ID must be a positive number"),
});

export const AssignRoleByNameDto = z.object({
  userId: z.number().int().positive("User ID must be a positive number"),
  roleName: z.string().min(1, "Role name is required"),
});

export const RemoveRoleDto = z.object({
  userId: z.number().int().positive("User ID must be a positive number"),
  roleId: z.number().int().positive("Role ID must be a positive number"),
});

// DTOs for role CRUD
export const CreateRoleDto = z.object({
  name: z.string().min(1, "Role name is required"),
});

export const UpdateRoleDto = z.object({
  name: z.string().min(1, "Role name is required"),
});

export type AssignRoleDtoType = z.infer<typeof AssignRoleDto>;
export type AssignRoleByNameDtoType = z.infer<typeof AssignRoleByNameDto>;
export type RemoveRoleDtoType = z.infer<typeof RemoveRoleDto>;
export type CreateRoleDtoType = z.infer<typeof CreateRoleDto>;
export type UpdateRoleDtoType = z.infer<typeof UpdateRoleDto>;

// DTOs for responses
export interface RoleResponseDto {
  id: number;
  name: string;
}

export interface UserRolesResponseDto {
  userId: number;
  roles: RoleResponseDto[];
}

export interface RolesListResponseDto {
  roles: RoleResponseDto[];
  total: number;
}

