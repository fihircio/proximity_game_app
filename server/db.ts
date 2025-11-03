import { desc, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, gameScores, systemSettings, InsertGameScore, GameScore, InsertSystemSettings } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

/**
 * Get the top 10 game scores for the leaderboard.
 */
export async function getTopScores(limit: number = 10) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get scores: database not available");
    return [];
  }

  try {
    const scores = await db
      .select()
      .from(gameScores)
      .orderBy(desc(gameScores.holdTime))
      .limit(limit);
    return scores;
  } catch (error) {
    console.error("[Database] Failed to get top scores:", error);
    throw error;
  }
}

/**
 * Record a new game score.
 */
export async function recordGameScore(score: InsertGameScore) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot record score: database not available");
    return null;
  }

  try {
    const result = await db.insert(gameScores).values(score);
    return result;
  } catch (error) {
    console.error("[Database] Failed to record score:", error);
    throw error;
  }
}

/**
 * Get system settings for game configuration.
 */
export async function getSystemSettings() {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get settings: database not available");
    return null;
  }

  try {
    const settings = await db.select().from(systemSettings).limit(1);
    return settings.length > 0 ? settings[0] : null;
  } catch (error) {
    console.error("[Database] Failed to get settings:", error);
    throw error;
  }
}

/**
 * Update system settings.
 */
export async function updateSystemSettings(updates: Partial<InsertSystemSettings>) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot update settings: database not available");
    return null;
  }

  try {
    // Get existing settings or create default
    let settings = await getSystemSettings();
    if (!settings) {
      await db.insert(systemSettings).values({});
      settings = await getSystemSettings();
    }

    // Update the settings
    if (settings) {
      const result = await db
        .update(systemSettings)
        .set(updates)
        .where(eq(systemSettings.id, settings.id));
      return result;
    }
  } catch (error) {
    console.error("[Database] Failed to update settings:", error);
    throw error;
  }
}

/**
 * Get pending scores that need to be synced to cloud.
 */
export async function getPendingScores() {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get pending scores: database not available");
    return [];
  }

  try {
    const pending = await db
      .select()
      .from(gameScores)
      .where(eq(gameScores.syncStatus, "pending"));
    return pending;
  } catch (error) {
    console.error("[Database] Failed to get pending scores:", error);
    throw error;
  }
}

/**
 * Mark a score as synced.
 */
export async function markScoreSynced(scoreId: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot mark score synced: database not available");
    return null;
  }

  try {
    const result = await db
      .update(gameScores)
      .set({ syncStatus: "synced" })
      .where(eq(gameScores.id, scoreId));
    return result;
  } catch (error) {
    console.error("[Database] Failed to mark score synced:", error);
    throw error;
  }
}

/**
 * Get all game scores for CSV export.
 */
export async function getAllScores() {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get all scores: database not available");
    return [];
  }

  try {
    const scores = await db
      .select()
      .from(gameScores)
      .orderBy(desc(gameScores.createdAt));
    return scores;
  } catch (error) {
    console.error("[Database] Failed to get all scores:", error);
    throw error;
  }
}

/**
 * Get all users for CSV export.
 */
export async function getAllUsers() {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get all users: database not available");
    return [];
  }

  try {
    const allUsers = await db
      .select()
      .from(users)
      .orderBy(desc(users.createdAt));
    return allUsers;
  } catch (error) {
    console.error("[Database] Failed to get all users:", error);
    throw error;
  }
}

// TODO: add more feature queries here as your schema grows.
