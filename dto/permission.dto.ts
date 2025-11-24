import { z } from "zod";

// DTOs for permission assignment to users
export const AssignPermissionDto = z.object({
  userId: z.number().int().positive("User ID must be a positive number"),
  permissionId: z.number().int().positive("Permission ID must be a positive number"),
});

export const AssignPermissionByNameDto = z.object({
  userId: z.number().int().positive("User ID must be a positive number"),
  permissionName: z.string().min(1, "Permission name is required"),
});

export const RemovePermissionDto = z.object({
  userId: z.number().int().positive("User ID must be a positive number"),
  permissionId: z.number().int().positive("Permission ID must be a positive number"),
});

// DTOs for permission CRUD
export const CreatePermissionDto = z.object({
  name: z.string().min(1, "Permission name is required"),
});

export const UpdatePermissionDto = z.object({
  name: z.string().min(1, "Permission name is required"),
});

export type AssignPermissionDtoType = z.infer<typeof AssignPermissionDto>;
export type AssignPermissionByNameDtoType = z.infer<typeof AssignPermissionByNameDto>;
export type RemovePermissionDtoType = z.infer<typeof RemovePermissionDto>;
export type CreatePermissionDtoType = z.infer<typeof CreatePermissionDto>;
export type UpdatePermissionDtoType = z.infer<typeof UpdatePermissionDto>;

// DTOs for responses
export interface PermissionResponseDto {
  id: number;
  name: string;
}

export interface UserPermissionsResponseDto {
  userId: number;
  permissions: PermissionResponseDto[];
}

export interface PermissionsListResponseDto {
  permissions: PermissionResponseDto[];
  total: number;
}

