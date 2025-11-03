/**
 * Cloud Sync Module
 * 
 * This module handles synchronization of game scores between the local database
 * and a remote cloud database. It implements a queue-based system for offline-first
 * data management.
 */

import { getPendingScores, markScoreSynced } from "./db";

interface SyncConfig {
  cloudApiUrl?: string;
  cloudApiKey?: string;
  syncInterval?: number; // milliseconds
  maxRetries?: number;
}

class CloudSyncManager {
  private config: SyncConfig;
  private syncInterval: NodeJS.Timeout | null = null;
  private isSyncing = false;

  constructor(config: SyncConfig = {}) {
    this.config = {
      cloudApiUrl: config.cloudApiUrl || process.env.CLOUD_API_URL,
      cloudApiKey: config.cloudApiKey || process.env.CLOUD_API_KEY,
      syncInterval: config.syncInterval || 30000, // 30 seconds default
      maxRetries: config.maxRetries || 3,
    };
  }

  /**
   * Start the automatic sync process.
   * This will periodically check for pending scores and sync them to the cloud.
   */
  public startAutoSync(): void {
    if (this.syncInterval) {
      console.log("[CloudSync] Auto-sync already running");
      return;
    }

    console.log("[CloudSync] Starting auto-sync process");

    // Initial sync
    this.syncPendingScores();

    // Set up periodic sync
    this.syncInterval = setInterval(() => {
      this.syncPendingScores();
    }, this.config.syncInterval);
  }

  /**
   * Stop the automatic sync process.
   */
  public stopAutoSync(): void {
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
      this.syncInterval = null;
      console.log("[CloudSync] Auto-sync stopped");
    }
  }

  /**
   * Manually trigger a sync of all pending scores.
   */
  public async syncPendingScores(): Promise<void> {
    if (this.isSyncing) {
      console.log("[CloudSync] Sync already in progress");
      return;
    }

    this.isSyncing = true;

    try {
      const pendingScores = await getPendingScores();

      if (pendingScores.length === 0) {
        console.log("[CloudSync] No pending scores to sync");
        this.isSyncing = false;
        return;
      }

      console.log(`[CloudSync] Found ${pendingScores.length} pending scores`);

      // If no cloud API configured, just mark as synced locally
      if (!this.config.cloudApiUrl) {
        console.log("[CloudSync] No cloud API configured, marking scores as synced locally");
        for (const score of pendingScores) {
          await markScoreSynced(score.id);
        }
        this.isSyncing = false;
        return;
      }

      // Sync each score to the cloud
      for (const score of pendingScores) {
        try {
          await this.syncScoreToCloud(score);
          await markScoreSynced(score.id);
          console.log(`[CloudSync] Successfully synced score ID: ${score.id}`);
        } catch (error) {
          console.error(`[CloudSync] Failed to sync score ID: ${score.id}`, error);
        }
      }
    } catch (error) {
      console.error("[CloudSync] Error during sync process:", error);
    } finally {
      this.isSyncing = false;
    }
  }

  /**
   * Send a single score to the cloud API.
   */
  private async syncScoreToCloud(score: any): Promise<void> {
    if (!this.config.cloudApiUrl) {
      throw new Error("Cloud API URL not configured");
    }

    const response = await fetch(`${this.config.cloudApiUrl}/api/scores`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.config.cloudApiKey}`,
      },
      body: JSON.stringify({
        playerName: score.playerName,
        playerEmail: score.playerEmail,
        playerPhone: score.playerPhone,
        holdTime: score.holdTime,
        prizeStatus: score.prizeStatus,
        createdAt: score.createdAt,
      }),
    });

    if (!response.ok) {
      throw new Error(`Cloud API returned status ${response.status}`);
    }
  }

  /**
   * Check internet connectivity.
   */
  public async checkConnectivity(): Promise<boolean> {
    try {
      const response = await fetch("https://api.manus.im/health", {
        method: "HEAD",
        cache: "no-store",
      });
      return response.ok;
    } catch (error) {
      console.log("[CloudSync] Internet connectivity check failed:", error);
      return false;
    }
  }

  /**
   * Get the current sync status.
   */
  public getSyncStatus(): {
    isRunning: boolean;
    isSyncing: boolean;
    nextSyncIn?: number;
  } {
    return {
      isRunning: this.syncInterval !== null,
      isSyncing: this.isSyncing,
    };
  }
}

// Export singleton instance
export const cloudSyncManager = new CloudSyncManager();

// Export class for testing
export { CloudSyncManager };
