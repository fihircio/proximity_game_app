import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import {
  recordGameScore,
  getTopScores,
  getSystemSettings,
  updateSystemSettings,
  getPendingScores,
  markScoreSynced,
  getAllScores,
  getAllUsers,
} from "./db";

export const appRouter = router({
  // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Game feature routers
  game: router({
    /**
     * Record a new game score.
     * Public endpoint - anyone can submit a score.
     */
    recordScore: publicProcedure
      .input(
        z.object({
          playerName: z.string().min(1).max(255),
          playerEmail: z.string().email(),
          playerPhone: z.string().min(1).max(20),
          holdTime: z.number().int().positive(),
        })
      )
      .mutation(async ({ input }) => {
        // Get system settings to determine prize status
        const settings = await getSystemSettings();
        const mainThreshold = settings?.mainPrizeThreshold || 30000;
        const consolationThreshold = settings?.consolationPrizeThreshold || 15000;

        let prizeStatus: "main" | "consolation" | "none" = "none";
        if (input.holdTime >= mainThreshold) {
          prizeStatus = "main";
        } else if (input.holdTime >= consolationThreshold) {
          prizeStatus = "consolation";
        }

        const result = await recordGameScore({
          playerName: input.playerName,
          playerEmail: input.playerEmail,
          playerPhone: input.playerPhone,
          holdTime: input.holdTime,
          prizeStatus,
          syncStatus: "pending",
        });

        return {
          success: true,
          prizeStatus,
        };
      }),

    /**
     * Get the top 10 scores for the leaderboard.
     * Public endpoint - anyone can view the leaderboard.
     */
    getLeaderboard: publicProcedure.query(async () => {
      const scores = await getTopScores(10);
      return scores;
    }),

    /**
     * Get current system settings.
     * Public endpoint for game configuration.
     */
    getSettings: publicProcedure.query(async () => {
      const settings = await getSystemSettings();
      return settings || {
        mainPrizeThreshold: 30000,
        consolationPrizeThreshold: 15000,
        maxHoldTime: 300000,
        gameEnabled: 1,
      };
    }),

    /**
     * Update system settings (admin only).
     * Protected endpoint - only authenticated admin users.
     */
    updateSettings: protectedProcedure
      .input(
        z.object({
          mainPrizeThreshold: z.number().int().positive().optional(),
          consolationPrizeThreshold: z.number().int().positive().optional(),
          maxHoldTime: z.number().int().positive().optional(),
          gameEnabled: z.number().int().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        // Only allow admin users to update settings
        if (ctx.user?.role !== "admin") {
          throw new Error("Unauthorized: Admin access required");
        }

        const result = await updateSystemSettings(input);
        return { success: true };
      }),

    /**
     * Get pending scores for cloud sync.
     * Protected endpoint - admin only.
     */
    getPendingScores: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user?.role !== "admin") {
        throw new Error("Unauthorized: Admin access required");
      }
      return await getPendingScores();
    }),

    /**
     * Mark a score as synced.
     * Protected endpoint - admin only.
     */
    markScoreSynced: protectedProcedure
      .input(z.object({ scoreId: z.number().int().positive() }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user?.role !== "admin") {
          throw new Error("Unauthorized: Admin access required");
        }
        await markScoreSynced(input.scoreId);
        return { success: true };
      }),

    /**
     * Get all scores for CSV export.
     * Protected endpoint - admin only.
     */
    getAllScores: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user?.role !== "admin") {
        throw new Error("Unauthorized: Admin access required");
      }
      return await getAllScores();
    }),

    /**
     * Get all users for CSV export.
     * Protected endpoint - admin only.
     */
    getAllUsers: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user?.role !== "admin") {
        throw new Error("Unauthorized: Admin access required");
      }
      return await getAllUsers();
    }),
  }),
});

export type AppRouter = typeof appRouter;
