import express, { type Request, type Response } from "express";
import { permissionService } from "../service/permissions";
import {
  AssignPermissionDto,
  AssignPermissionByNameDto,
  RemovePermissionDto,
  CreatePermissionDto,
  UpdatePermissionDto,
} from "../dto/permission.dto";
import { requireAdmin } from "../middleware/auth.middleware";

const router = express.Router();

// Apply admin middleware to all routes
router.use(requireAdmin);

/**
 * GET /permissions
 * Gets all available permissions
 */
router.get("/", async (req: Request, res: Response) => {
  try {
    const result = await permissionService.getAllPermissions();
    res.status(200).json(result);
  } catch (error) {
    console.error("Error getting permissions:", error);
    res.status(500).json({
      error: "Internal server error while getting permissions",
    });
  }
});

/**
 * GET /permissions/:id
 * Gets a permission by ID
 */
router.get("/:id", async (req: Request, res: Response) => {
  try {
    const idParam = req.params.id;
    if (!idParam) {
      return res.status(400).json({
        error: "ID is required",
      });
    }

    const id = parseInt(idParam);
    if (isNaN(id)) {
      return res.status(400).json({
        error: "Invalid ID",
      });
    }

    const permission = await permissionService.getPermissionById(id);
    if (!permission) {
      return res.status(404).json({
        error: "Permission not found",
      });
    }

    res.status(200).json(permission);
  } catch (error) {
    console.error("Error getting permission:", error);
    res.status(500).json({
      error: "Internal server error while getting permission",
    });
  }
});

/**
 * POST /permissions
 * Creates a new permission
 */
router.post("/", async (req: Request, res: Response) => {
  try {
    const validationResult = CreatePermissionDto.safeParse(req.body);

    if (!validationResult.success) {
      return res.status(400).json({
        error: "Invalid data",
        details: validationResult.error.issues,
      });
    }

    const permission = await permissionService.createPermission(validationResult.data);
    res.status(201).json(permission);
  } catch (error: any) {
    console.error("Error creating permission:", error);

    if (error.message === "Permission name is already in use") {
      return res.status(409).json({
        error: error.message,
      });
    }

    res.status(500).json({
      error: "Internal server error while creating permission",
    });
  }
});

/**
 * PUT /permissions/:id
 * Updates an existing permission
 */
router.put("/:id", async (req: Request, res: Response) => {
  try {
    const idParam = req.params.id;
    if (!idParam) {
      return res.status(400).json({
        error: "ID is required",
      });
    }

    const id = parseInt(idParam);
    if (isNaN(id)) {
      return res.status(400).json({
        error: "Invalid ID",
      });
    }

    const validationResult = UpdatePermissionDto.safeParse(req.body);

    if (!validationResult.success) {
      return res.status(400).json({
        error: "Invalid data",
        details: validationResult.error.issues,
      });
    }

    const permission = await permissionService.updatePermission(id, validationResult.data);
    res.status(200).json(permission);
  } catch (error: any) {
    console.error("Error updating permission:", error);

    if (error.message === "Permission not found") {
      return res.status(404).json({
        error: error.message,
      });
    }

    if (error.message === "Permission name is already in use") {
      return res.status(409).json({
        error: error.message,
      });
    }

    res.status(500).json({
      error: "Internal server error while updating permission",
    });
  }
});

/**
 * DELETE /permissions/:id
 * Deletes a permission
 */
router.delete("/:id", async (req: Request, res: Response) => {
  try {
    const idParam = req.params.id;
    if (!idParam) {
      return res.status(400).json({
        error: "ID is required",
      });
    }

    const id = parseInt(idParam);
    if (isNaN(id)) {
      return res.status(400).json({
        error: "Invalid ID",
      });
    }

    await permissionService.deletePermission(id);
    res.status(204).send();
  } catch (error: any) {
    console.error("Error deleting permission:", error);

    if (error.message === "Permission not found") {
      return res.status(404).json({
        error: error.message,
      });
    }

    res.status(500).json({
      error: "Internal server error while deleting permission",
    });
  }
});

/**
 * GET /permissions/users/:userId
 * Gets the permissions of a user
 */
router.get("/users/:userId", async (req: Request, res: Response) => {
  try {
    const userIdParam = req.params.userId;
    if (!userIdParam) {
      return res.status(400).json({
        error: "User ID is required",
      });
    }

    const userId = parseInt(userIdParam);
    if (isNaN(userId)) {
      return res.status(400).json({
        error: "Invalid user ID",
      });
    }

    const result = await permissionService.getUserPermissions(userId);
    res.status(200).json(result);
  } catch (error: any) {
    console.error("Error getting user permissions:", error);

    if (error.message === "User not found") {
      return res.status(404).json({
        error: error.message,
      });
    }

    res.status(500).json({
      error: "Internal server error while getting user permissions",
    });
  }
});

/**
 * POST /permissions/assign
 * Assigns a permission to a user by ID
 */
router.post("/assign", async (req: Request, res: Response) => {
  try {
    const validationResult = AssignPermissionDto.safeParse(req.body);

    if (!validationResult.success) {
      return res.status(400).json({
        error: "Invalid data",
        details: validationResult.error.issues,
      });
    }

    const permission = await permissionService.assignPermissionToUser(validationResult.data);
    res.status(201).json(permission);
  } catch (error: any) {
    console.error("Error assigning permission:", error);

    if (error.message === "User not found" || error.message === "Permission not found") {
      return res.status(404).json({
        error: error.message,
      });
    }

    if (error.message === "Permission is already assigned to this user") {
      return res.status(409).json({
        error: error.message,
      });
    }

    res.status(500).json({
      error: "Internal server error while assigning permission",
    });
  }
});

/**
 * POST /permissions/assign-by-name
 * Assigns a permission to a user by permission name
 */
router.post("/assign-by-name", async (req: Request, res: Response) => {
  try {
    const validationResult = AssignPermissionByNameDto.safeParse(req.body);

    if (!validationResult.success) {
      return res.status(400).json({
        error: "Invalid data",
        details: validationResult.error.issues,
      });
    }

    const permission = await permissionService.assignPermissionToUserByName(validationResult.data);
    res.status(201).json(permission);
  } catch (error: any) {
    console.error("Error assigning permission:", error);

    if (error.message === "User not found" || error.message === "Permission not found") {
      return res.status(404).json({
        error: error.message,
      });
    }

    if (error.message === "Permission is already assigned to this user") {
      return res.status(409).json({
        error: error.message,
      });
    }

    res.status(500).json({
      error: "Internal server error while assigning permission",
    });
  }
});

/**
 * DELETE /permissions/remove
 * Removes a permission from a user
 */
router.delete("/remove", async (req: Request, res: Response) => {
  try {
    const validationResult = RemovePermissionDto.safeParse(req.body);

    if (!validationResult.success) {
      return res.status(400).json({
        error: "Invalid data",
        details: validationResult.error.issues,
      });
    }

    await permissionService.removePermissionFromUser(validationResult.data);
    res.status(204).send();
  } catch (error: any) {
    console.error("Error removing permission:", error);

    if (
      error.message === "User not found" ||
      error.message === "Permission not found" ||
      error.message === "Permission is not assigned to this user"
    ) {
      return res.status(404).json({
        error: error.message,
      });
    }

    res.status(500).json({
      error: "Internal server error while removing permission",
    });
  }
});

export default router;

