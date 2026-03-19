import { Router } from "express";
import { db, notificationsTable } from "@workspace/db";
import { eq, and, desc } from "drizzle-orm";
import { authenticate, type AuthRequest } from "../middlewares/auth.js";

const router = Router();

router.get("/", authenticate, async (req: AuthRequest, res) => {
  try {
    const notifications = await db.select().from(notificationsTable)
      .where(eq(notificationsTable.userId, req.user!.userId))
      .orderBy(desc(notificationsTable.createdAt))
      .limit(50);

    res.json(notifications);
  } catch (err) {
    console.error("Get notifications error:", err);
    res.status(500).json({ error: "InternalError", message: "Failed to get notifications" });
  }
});

router.put("/:notificationId/read", authenticate, async (req: AuthRequest, res) => {
  try {
    const notificationId = parseInt(req.params.notificationId);
    const [notification] = await db.update(notificationsTable)
      .set({ isRead: true })
      .where(and(eq(notificationsTable.id, notificationId), eq(notificationsTable.userId, req.user!.userId)))
      .returning();

    if (!notification) {
      res.status(404).json({ error: "NotFound", message: "Notification not found" });
      return;
    }

    res.json(notification);
  } catch (err) {
    console.error("Mark read error:", err);
    res.status(500).json({ error: "InternalError", message: "Failed to update notification" });
  }
});

export default router;
