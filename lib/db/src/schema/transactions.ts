import { pgTable, serial, varchar, decimal, integer, timestamp, text } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { accountsTable } from "./accounts";

export const transactionsTable = pgTable("transactions", {
  id: serial("id").primaryKey(),
  accountId: integer("account_id").notNull().references(() => accountsTable.id, { onDelete: "cascade" }),
  type: varchar("type", { length: 20 }).notNull(), // credit, debit, transfer
  amount: decimal("amount", { precision: 15, scale: 2 }).notNull(),
  description: text("description"),
  category: varchar("category", { length: 50 }),
  status: varchar("status", { length: 20 }).notNull().default("completed"), // pending, completed, failed
  reference: varchar("reference", { length: 50 }).notNull(),
  balanceAfter: decimal("balance_after", { precision: 15, scale: 2 }),
  merchantName: varchar("merchant_name", { length: 100 }),
  merchantLogo: text("merchant_logo"),
  relatedAccountId: integer("related_account_id"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertTransactionSchema = createInsertSchema(transactionsTable).omit({ id: true, createdAt: true });
export type InsertTransaction = z.infer<typeof insertTransactionSchema>;
export type Transaction = typeof transactionsTable.$inferSelect;
