import { Router } from "express";
import { db, accountsTable, transactionsTable, usersTable, notificationsTable } from "@workspace/db";
import { eq, and, desc, count, sql } from "drizzle-orm";
import { authenticate, type AuthRequest } from "../middlewares/auth.js";
import { generateAccountNumber } from "../lib/accountNumber.js";

const router = Router();

router.get("/", authenticate, async (req: AuthRequest, res) => {
  try {
    const accounts = await db.select().from(accountsTable)
      .where(eq(accountsTable.userId, req.user!.userId))
      .orderBy(desc(accountsTable.createdAt));

    res.json(accounts.map(a => ({
      ...a,
      balance: parseFloat(a.balance),
    })));
  } catch (err) {
    console.error("Get accounts error:", err);
    res.status(500).json({ error: "InternalError", message: "Failed to get accounts" });
  }
});

router.post("/", authenticate, async (req: AuthRequest, res) => {
  try {
    const { accountType, currency, accountName } = req.body;

    if (!accountType || !["checking", "savings", "investment"].includes(accountType)) {
      res.status(400).json({ error: "BadRequest", message: "Invalid account type" });
      return;
    }

    const accountNumber = generateAccountNumber();

    const [account] = await db.insert(accountsTable).values({
      accountNumber,
      accountType,
      accountName: accountName || `My ${accountType.charAt(0).toUpperCase() + accountType.slice(1)} Account`,
      balance: "0.00",
      currency: currency || "USD",
      status: "active",
      userId: req.user!.userId,
    }).returning();

    // Send notification
    await db.insert(notificationsTable).values({
      userId: req.user!.userId,
      title: "New Account Created",
      message: `Your ${accountType} account ending in ${accountNumber.slice(-4)} has been created successfully.`,
      type: "success",
      isRead: false,
    });

    res.status(201).json({ ...account, balance: parseFloat(account.balance) });
  } catch (err) {
    console.error("Create account error:", err);
    res.status(500).json({ error: "InternalError", message: "Failed to create account" });
  }
});

router.get("/:accountId", authenticate, async (req: AuthRequest, res) => {
  try {
    const accountId = parseInt(req.params.accountId);
    const [account] = await db.select().from(accountsTable)
      .where(and(eq(accountsTable.id, accountId), eq(accountsTable.userId, req.user!.userId)));

    if (!account) {
      res.status(404).json({ error: "NotFound", message: "Account not found" });
      return;
    }

    res.json({ ...account, balance: parseFloat(account.balance) });
  } catch (err) {
    console.error("Get account error:", err);
    res.status(500).json({ error: "InternalError", message: "Failed to get account" });
  }
});

router.get("/:accountId/transactions", authenticate, async (req: AuthRequest, res) => {
  try {
    const accountId = parseInt(req.params.accountId);
    const page = parseInt(String(req.query.page)) || 1;
    const limit = parseInt(String(req.query.limit)) || 20;
    const offset = (page - 1) * limit;
    const typeFilter = req.query.type as string | undefined;

    // Verify ownership
    const [account] = await db.select().from(accountsTable)
      .where(and(eq(accountsTable.id, accountId), eq(accountsTable.userId, req.user!.userId)));

    if (!account) {
      res.status(404).json({ error: "NotFound", message: "Account not found" });
      return;
    }

    const conditions = [eq(transactionsTable.accountId, accountId)];
    if (typeFilter) {
      conditions.push(eq(transactionsTable.type, typeFilter));
    }

    const [{ total }] = await db.select({ total: count() }).from(transactionsTable)
      .where(and(...conditions));

    const transactions = await db.select().from(transactionsTable)
      .where(and(...conditions))
      .orderBy(desc(transactionsTable.createdAt))
      .limit(limit)
      .offset(offset);

    res.json({
      transactions: transactions.map(t => ({ ...t, amount: parseFloat(t.amount), balanceAfter: t.balanceAfter ? parseFloat(t.balanceAfter) : null })),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    });
  } catch (err) {
    console.error("Get account transactions error:", err);
    res.status(500).json({ error: "InternalError", message: "Failed to get transactions" });
  }
});

router.get("/dashboard/summary", authenticate, async (req: AuthRequest, res) => {
  try {
    const userId = req.user!.userId;

    const accounts = await db.select().from(accountsTable)
      .where(eq(accountsTable.userId, userId));

    const totalBalance = accounts.reduce((sum, a) => sum + parseFloat(a.balance), 0);
    const accountIds = accounts.map(a => a.id);

    let recentTransactions: any[] = [];
    let monthlyIncome = 0;
    let monthlyExpenses = 0;

    if (accountIds.length > 0) {
      const idList = sql`${sql.raw(accountIds.map(id => String(id)).join(","))}`;
      const allTxns = await db.select().from(transactionsTable)
        .where(sql`${transactionsTable.accountId} = ANY(ARRAY[${idList}]::int[])`)
        .orderBy(desc(transactionsTable.createdAt))
        .limit(10);

      recentTransactions = allTxns.map(t => ({
        ...t,
        amount: parseFloat(t.amount),
        balanceAfter: t.balanceAfter ? parseFloat(t.balanceAfter) : null,
      }));

      const now = new Date();
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

      const monthTxns = await db.select().from(transactionsTable)
        .where(sql`${transactionsTable.accountId} = ANY(ARRAY[${idList}]::int[]) AND ${transactionsTable.createdAt} >= ${monthStart}`);

      monthlyIncome = monthTxns
        .filter(t => t.type === "credit")
        .reduce((sum, t) => sum + parseFloat(t.amount), 0);

      monthlyExpenses = monthTxns
        .filter(t => t.type === "debit")
        .reduce((sum, t) => sum + parseFloat(t.amount), 0);
    }

    const [{ unread }] = await db.select({ unread: count() }).from(notificationsTable)
      .where(and(eq(notificationsTable.userId, userId), eq(notificationsTable.isRead, false)));

    const savingsRate = monthlyIncome > 0 ? Math.max(0, ((monthlyIncome - monthlyExpenses) / monthlyIncome) * 100) : 0;

    res.json({
      totalBalance,
      accounts: accounts.map(a => ({ ...a, balance: parseFloat(a.balance) })),
      recentTransactions,
      monthlyIncome,
      monthlyExpenses,
      savingsRate: Math.round(savingsRate),
      unreadNotifications: unread,
    });
  } catch (err) {
    console.error("Dashboard summary error:", err);
    res.status(500).json({ error: "InternalError", message: "Failed to get dashboard summary" });
  }
});

export default router;
