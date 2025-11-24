import { type Request, type Response, type NextFunction } from "express";
import { userDb } from "../db/users";

/**
 * Basic middleware to verify that the user has admin role
 * 
 * NOTE: In production, this should:
 * 1. Verify a JWT token or session
 * 2. Get the authenticated user from the token
 * 3. Verify that they have the admin role
 * 
 * For now, assumes that userId comes in a header or query param
 * for development/testing purposes
 */
export async function requireAdmin(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.headers["x-user-id"] as string;

    if (!userId) {
      return res.status(401).json({
        error: "Unauthorized: user not identified",
      });
    }

    const user = await userDb.findById(parseInt(userId));

    if (!user) {
      return res.status(401).json({
        error: "User not found",
      });
    }

    // Verify that the user has admin role
    const hasAdminRole = user.roles.some((ur) => ur.role.name === "admin");

    if (!hasAdminRole) {
      return res.status(403).json({
        error: "Access denied: admin role required",
      });
    }

    // Add the user to the request for later use
    (req as any).user = user;

    next();
  } catch (error) {
    console.error("Error in authentication middleware:", error);
    return res.status(500).json({
      error: "Internal server error",
    });
  }
}

