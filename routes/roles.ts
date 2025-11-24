import express, { type Request, type Response } from "express";
import { roleService } from "../service/roles";
import {
  AssignRoleDto,
  AssignRoleByNameDto,
  RemoveRoleDto,
  CreateRoleDto,
  UpdateRoleDto,
} from "../dto/role.dto";
import { requireAdmin } from "../middleware/auth.middleware";

const router = express.Router();

// Apply admin middleware to all routes
router.use(requireAdmin);

/**
 * GET /roles
 * Gets all available roles
 */
router.get("/", async (req: Request, res: Response) => {
  try {
    const result = await roleService.getAllRoles();
    res.status(200).json(result);
  } catch (error) {
    console.error("Error getting roles:", error);
    res.status(500).json({
      error: "Internal server error while getting roles",
    });
  }
});

/**
 * GET /roles/users/:userId
 * Gets the roles of a user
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

    const result = await roleService.getUserRoles(userId);
    res.status(200).json(result);
  } catch (error: any) {
    console.error("Error getting user roles:", error);

    if (error.message === "User not found") {
      return res.status(404).json({
        error: error.message,
      });
    }

    res.status(500).json({
      error: "Internal server error while getting user roles",
    });
  }
});

/**
 * POST /roles/assign
 * Assigns a role to a user by ID
 */
router.post("/assign", async (req: Request, res: Response) => {
  try {
    const validationResult = AssignRoleDto.safeParse(req.body);

    if (!validationResult.success) {
      return res.status(400).json({
        error: "Invalid data",
        details: validationResult.error.issues,
      });
    }

    const role = await roleService.assignRoleToUser(validationResult.data);
    res.status(201).json(role);
  } catch (error: any) {
    console.error("Error assigning role:", error);

    if (error.message === "User not found" || error.message === "Role not found") {
      return res.status(404).json({
        error: error.message,
      });
    }

    if (error.message === "Role is already assigned to this user") {
      return res.status(409).json({
        error: error.message,
      });
    }

    res.status(500).json({
      error: "Internal server error while assigning role",
    });
  }
});

/**
 * POST /roles/assign-by-name
 * Assigns a role to a user by role name
 */
router.post("/assign-by-name", async (req: Request, res: Response) => {
  try {
    const validationResult = AssignRoleByNameDto.safeParse(req.body);

    if (!validationResult.success) {
      return res.status(400).json({
        error: "Invalid data",
        details: validationResult.error.issues,
      });
    }

    const role = await roleService.assignRoleToUserByName(validationResult.data);
    res.status(201).json(role);
  } catch (error: any) {
    console.error("Error assigning role:", error);

    if (error.message === "User not found" || error.message === "Role not found") {
      return res.status(404).json({
        error: error.message,
      });
    }

    if (error.message === "Role is already assigned to this user") {
      return res.status(409).json({
        error: error.message,
      });
    }

    res.status(500).json({
      error: "Internal server error while assigning role",
    });
  }
});

/**
 * DELETE /roles/remove
 * Removes a role from a user
 */
router.delete("/remove", async (req: Request, res: Response) => {
  try {
    const validationResult = RemoveRoleDto.safeParse(req.body);

    if (!validationResult.success) {
      return res.status(400).json({
        error: "Invalid data",
        details: validationResult.error.issues,
      });
    }

    await roleService.removeRoleFromUser(validationResult.data);
    res.status(204).send();
  } catch (error: any) {
    console.error("Error removing role:", error);

    if (
      error.message === "User not found" ||
      error.message === "Role not found" ||
      error.message === "Role is not assigned to this user"
    ) {
      return res.status(404).json({
        error: error.message,
      });
    }

    res.status(500).json({
      error: "Internal server error while removing role",
    });
  }
});

/**
 * GET /roles/:id
 * Gets a role by ID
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

    const role = await roleService.getRoleById(id);
    if (!role) {
      return res.status(404).json({
        error: "Role not found",
      });
    }

    res.status(200).json(role);
  } catch (error) {
    console.error("Error getting role:", error);
    res.status(500).json({
      error: "Internal server error while getting role",
    });
  }
});

/**
 * POST /roles
 * Creates a new role
 */
router.post("/", async (req: Request, res: Response) => {
  try {
    const validationResult = CreateRoleDto.safeParse(req.body);

    if (!validationResult.success) {
      return res.status(400).json({
        error: "Invalid data",
        details: validationResult.error.issues,
      });
    }

    const role = await roleService.createRole(validationResult.data);
    res.status(201).json(role);
  } catch (error: any) {
    console.error("Error creating role:", error);

    if (error.message === "Role name is already in use") {
      return res.status(409).json({
        error: error.message,
      });
    }

    res.status(500).json({
      error: "Internal server error while creating role",
    });
  }
});

/**
 * PUT /roles/:id
 * Updates an existing role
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

    const validationResult = UpdateRoleDto.safeParse(req.body);

    if (!validationResult.success) {
      return res.status(400).json({
        error: "Invalid data",
        details: validationResult.error.issues,
      });
    }

    const role = await roleService.updateRole(id, validationResult.data);
    res.status(200).json(role);
  } catch (error: any) {
    console.error("Error updating role:", error);

    if (error.message === "Role not found") {
      return res.status(404).json({
        error: error.message,
      });
    }

    if (error.message === "Role name is already in use") {
      return res.status(409).json({
        error: error.message,
      });
    }

    res.status(500).json({
      error: "Internal server error while updating role",
    });
  }
});

/**
 * DELETE /roles/:id
 * Deletes a role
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

    await roleService.deleteRole(id);
    res.status(204).send();
  } catch (error: any) {
    console.error("Error deleting role:", error);

    if (error.message === "Role not found") {
      return res.status(404).json({
        error: error.message,
      });
    }

    res.status(500).json({
      error: "Internal server error while deleting role",
    });
  }
});

export default router;

