import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Game scores table to store player performance and leaderboard data.
 */
export const gameScores = mysqlTable("gameScores", {
  id: int("id").autoincrement().primaryKey(),
  /** Player's name (from input form) */
  playerName: varchar("playerName", { length: 255 }).notNull(),
  /** Player's email address */
  playerEmail: varchar("playerEmail", { length: 320 }).notNull(),
  /** Player's phone number */
  playerPhone: varchar("playerPhone", { length: 20 }).notNull(),
  /** Hold time in milliseconds */
  holdTime: int("holdTime").notNull(),
  /** Prize status: 'main' (30s+), 'consolation' (<15s), 'none' */
  prizeStatus: mysqlEnum("prizeStatus", ["main", "consolation", "none"]).notNull(),
  /** Whether prize has been dispensed */
  prizeDispensed: int("prizeDispensed").default(0).notNull(),
  /** Sync status with cloud: 'pending', 'synced', 'failed' */
  syncStatus: mysqlEnum("syncStatus", ["pending", "synced", "failed"]).default("pending").notNull(),
  /** Timestamp of when the score was recorded */
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  /** Timestamp of last update */
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type GameScore = typeof gameScores.$inferSelect;
export type InsertGameScore = typeof gameScores.$inferInsert;

/**
 * System settings table for admin configuration.
 */
export const systemSettings = mysqlTable("systemSettings", {
  id: int("id").autoincrement().primaryKey(),
  /** Main prize threshold in milliseconds (default: 30000ms = 30s) */
  mainPrizeThreshold: int("mainPrizeThreshold").default(30000).notNull(),
  /** Consolation prize threshold in milliseconds (default: 15000ms = 15s) */
  consolationPrizeThreshold: int("consolationPrizeThreshold").default(15000).notNull(),
  /** Maximum hold time limit for the game (in milliseconds) */
  maxHoldTime: int("maxHoldTime").default(300000).notNull(), // 5 minutes default
  /** Whether the game is currently enabled */
  gameEnabled: int("gameEnabled").default(1).notNull(),
  /** Last updated timestamp */
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type SystemSettings = typeof systemSettings.$inferSelect;
export type InsertSystemSettings = typeof systemSettings.$inferInsert;