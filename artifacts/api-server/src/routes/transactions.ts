import { Router } from "express";
import { db, accountsTable, transactionsTable } from "@workspace/db";
import { eq, desc, count, sql } from "drizzle-orm";
import { authenticate, type AuthRequest } from "../middlewares/auth.js";

const router = Router();

router.get("/", authenticate, async (req: AuthRequest, res) => {
  try {
    const userId = req.user!.userId;
    const page = parseInt(String(req.query.page)) || 1;
    const limit = parseInt(String(req.query.limit)) || 20;
    const offset = (page - 1) * limit;

    const accounts = await db.select({ id: accountsTable.id }).from(accountsTable)
      .where(eq(accountsTable.userId, userId));

    const accountIds = accounts.map(a => a.id);

    if (accountIds.length === 0) {
      res.json({ transactions: [], total: 0, page, limit, totalPages: 0 });
      return;
    }

    const idList = sql`${sql.raw(accountIds.map(id => String(id)).join(","))}`;
    const whereClause = sql`${transactionsTable.accountId} = ANY(ARRAY[${idList}]::int[])`;

    const [{ total }] = await db.select({ total: count() }).from(transactionsTable).where(whereClause);

    const transactions = await db.select().from(transactionsTable)
      .where(whereClause)
      .orderBy(desc(transactionsTable.createdAt))
      .limit(limit)
      .offset(offset);

    res.json({
      transactions: transactions.map(t => ({
        ...t,
        amount: parseFloat(t.amount),
        balanceAfter: t.balanceAfter ? parseFloat(t.balanceAfter) : null,
      })),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    });
  } catch (err) {
    console.error("Get all transactions error:", err);
    res.status(500).json({ error: "InternalError", message: "Failed to get transactions" });
  }
});

export default router;
