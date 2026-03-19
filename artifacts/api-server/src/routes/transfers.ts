import { Router } from "express";
import { db, accountsTable, transactionsTable, notificationsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { authenticate, type AuthRequest } from "../middlewares/auth.js";
import { generateReference } from "../lib/accountNumber.js";

const router = Router();

router.post("/", authenticate, async (req: AuthRequest, res) => {
  try {
    const { fromAccountId, toAccountNumber, amount, description, currency } = req.body;

    if (!fromAccountId || !toAccountNumber || !amount) {
      res.status(400).json({ error: "BadRequest", message: "Missing required fields" });
      return;
    }

    if (amount <= 0) {
      res.status(400).json({ error: "BadRequest", message: "Amount must be greater than 0" });
      return;
    }

    // Verify sender owns fromAccount
    const [fromAccount] = await db.select().from(accountsTable)
      .where(and(eq(accountsTable.id, fromAccountId), eq(accountsTable.userId, req.user!.userId)));

    if (!fromAccount) {
      res.status(404).json({ error: "NotFound", message: "Source account not found" });
      return;
    }

    if (fromAccount.status !== "active") {
      res.status(400).json({ error: "BadRequest", message: "Source account is not active" });
      return;
    }

    const currentBalance = parseFloat(fromAccount.balance);
    if (currentBalance < amount) {
      res.status(400).json({ error: "BadRequest", message: "Insufficient funds" });
      return;
    }

    // Find destination account
    const [toAccount] = await db.select().from(accountsTable)
      .where(eq(accountsTable.accountNumber, toAccountNumber));

    if (!toAccount) {
      res.status(404).json({ error: "NotFound", message: "Destination account not found" });
      return;
    }

    if (toAccount.id === fromAccountId) {
      res.status(400).json({ error: "BadRequest", message: "Cannot transfer to same account" });
      return;
    }

    const reference = generateReference();
    const newFromBalance = currentBalance - amount;
    const newToBalance = parseFloat(toAccount.balance) + amount;

    // Deduct from sender
    await db.update(accountsTable)
      .set({ balance: newFromBalance.toFixed(2), updatedAt: new Date() })
      .where(eq(accountsTable.id, fromAccountId));

    // Add to receiver
    await db.update(accountsTable)
      .set({ balance: newToBalance.toFixed(2), updatedAt: new Date() })
      .where(eq(accountsTable.id, toAccount.id));

    // Create debit transaction for sender
    const [debitTxn] = await db.insert(transactionsTable).values({
      accountId: fromAccountId,
      type: "debit",
      amount: amount.toFixed(2),
      description: description || `Transfer to ${toAccountNumber}`,
      category: "transfer",
      status: "completed",
      reference,
      balanceAfter: newFromBalance.toFixed(2),
      merchantName: "NexaBank Transfer",
      relatedAccountId: toAccount.id,
    }).returning();

    // Create credit transaction for receiver
    await db.insert(transactionsTable).values({
      accountId: toAccount.id,
      type: "credit",
      amount: amount.toFixed(2),
      description: description || `Transfer from ${fromAccount.accountNumber}`,
      category: "transfer",
      status: "completed",
      reference,
      balanceAfter: newToBalance.toFixed(2),
      merchantName: "NexaBank Transfer",
      relatedAccountId: fromAccountId,
    });

    // Notifications
    await db.insert(notificationsTable).values({
      userId: req.user!.userId,
      title: "Transfer Sent",
      message: `$${amount.toFixed(2)} transferred to account ending in ${toAccountNumber.slice(-4)}. Reference: ${reference}`,
      type: "transaction",
      isRead: false,
      metadata: { reference, amount },
    });

    // Notify recipient if they're a different user
    if (toAccount.userId !== req.user!.userId) {
      await db.insert(notificationsTable).values({
        userId: toAccount.userId,
        title: "Transfer Received",
        message: `$${amount.toFixed(2)} received in your account ending in ${toAccountNumber.slice(-4)}. Reference: ${reference}`,
        type: "transaction",
        isRead: false,
        metadata: { reference, amount },
      });
    }

    res.status(201).json({
      id: debitTxn.id,
      fromAccountId,
      toAccountNumber,
      amount,
      status: "completed",
      reference,
      createdAt: debitTxn.createdAt,
      description: description || `Transfer to ${toAccountNumber}`,
    });
  } catch (err) {
    console.error("Transfer error:", err);
    res.status(500).json({ error: "InternalError", message: "Transfer failed" });
  }
});

export default router;
