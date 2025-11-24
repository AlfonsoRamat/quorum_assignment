import express, { type Request, type Response } from "express";
import { userService } from "../service/users";
import { CreateUserDto, UpdateUserDto } from "../dto/user.dto";
import { requireAdmin } from "../middleware/auth.middleware";

const router = express.Router();

// Apply admin middleware to all routes
router.use(requireAdmin);

/**
 * GET /users
 * Gets all client users
 */
router.get("/", async (req: Request, res: Response) => {
  try {
    const result = await userService.getAllUsers();
    res.status(200).json(result);
  } catch (error) {
    console.error("Error getting users:", error);
    res.status(500).json({
      error: "Internal server error while getting users",
    });
  }
});

/**
 * GET /users/:id
 * Gets a user by ID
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

    const user = await userService.getUserById(id);
    
    if (!user) {
      return res.status(404).json({
        error: "User not found",
      });
    }

    res.status(200).json(user);
  } catch (error) {
    console.error("Error getting user:", error);
    res.status(500).json({
      error: "Internal server error while getting user",
    });
  }
});

/**
 * POST /users
 * Creates a new client user
 */
router.post("/", async (req: Request, res: Response) => {
  try {
    // Validate the body with the DTO
    const validationResult = CreateUserDto.safeParse(req.body);
    
    if (!validationResult.success) {
      return res.status(400).json({
        error: "Invalid data",
        details: validationResult.error.issues,
      });
    }

    const user = await userService.createUser(validationResult.data);
    res.status(201).json(user);
  } catch (error: any) {
    console.error("Error creating user:", error);
    
    if (error.message === "Email is already in use") {
      return res.status(409).json({
        error: error.message,
      });
    }

    res.status(500).json({
      error: "Internal server error while creating user",
    });
  }
});

/**
 * PUT /users/:id
 * Updates an existing user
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

    // Validate the body with the DTO
    const validationResult = UpdateUserDto.safeParse(req.body);
    
    if (!validationResult.success) {
      return res.status(400).json({
        error: "Invalid data",
        details: validationResult.error.issues,
      });
    }

    const user = await userService.updateUser(id, validationResult.data);
    res.status(200).json(user);
  } catch (error: any) {
    console.error("Error updating user:", error);
    
    if (error.message === "User not found") {
      return res.status(404).json({
        error: error.message,
      });
    }

    if (error.message === "Email is already in use") {
      return res.status(409).json({
        error: error.message,
      });
    }

    res.status(500).json({
      error: "Internal server error while updating user",
    });
  }
});

/**
 * DELETE /users/:id
 * Deletes a user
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

    await userService.deleteUser(id);
    res.status(204).send();
  } catch (error: any) {
    console.error("Error deleting user:", error);
    
    if (error.message === "User not found") {
      return res.status(404).json({
        error: error.message,
      });
    }

    res.status(500).json({
      error: "Internal server error while deleting user",
    });
  }
});

export default router;