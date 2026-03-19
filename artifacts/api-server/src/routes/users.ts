import { Router } from "express";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { authenticate, type AuthRequest } from "../middlewares/auth.js";

const router = Router();

router.get("/profile", authenticate, async (req: AuthRequest, res) => {
  try {
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.user!.userId));
    if (!user) {
      res.status(404).json({ error: "NotFound", message: "User not found" });
      return;
    }
    res.json({
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      phone: user.phone,
      address: user.address,
      city: user.city,
      country: user.country,
      avatarUrl: user.avatarUrl,
      role: user.role,
      createdAt: user.createdAt,
      isVerified: user.isVerified,
    });
  } catch (err) {
    console.error("Profile error:", err);
    res.status(500).json({ error: "InternalError", message: "Failed to get profile" });
  }
});

router.put("/profile", authenticate, async (req: AuthRequest, res) => {
  try {
    const { firstName, lastName, phone, address, city, country } = req.body;

    const [user] = await db.update(usersTable)
      .set({
        ...(firstName && { firstName }),
        ...(lastName && { lastName }),
        ...(phone !== undefined && { phone }),
        ...(address !== undefined && { address }),
        ...(city !== undefined && { city }),
        ...(country !== undefined && { country }),
        updatedAt: new Date(),
      })
      .where(eq(usersTable.id, req.user!.userId))
      .returning();

    res.json({
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      phone: user.phone,
      address: user.address,
      city: user.city,
      country: user.country,
      avatarUrl: user.avatarUrl,
      role: user.role,
      createdAt: user.createdAt,
      isVerified: user.isVerified,
    });
  } catch (err) {
    console.error("Update profile error:", err);
    res.status(500).json({ error: "InternalError", message: "Failed to update profile" });
  }
});

export default router;
