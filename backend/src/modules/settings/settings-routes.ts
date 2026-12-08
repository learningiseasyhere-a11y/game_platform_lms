import { Router, Request, Response, NextFunction } from "express";
import { z } from "zod";
import { requireAuth, requireAdmin } from "../../core/middleware/auth-guard";
import { settingsService } from "./settings-service";

const router = Router();

const updateSettingsSchema = z.object({
  requireEmailVerification: z.boolean().optional(),
  showCarousel: z.boolean().optional(),
});

// Public endpoint used by /register, landing page, and student dashboard
router.get("/public", async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const settings = await settingsService.getSettings();
    res.status(200).json({
      success: true,
      data: {
        requireEmailVerification: settings.requireEmailVerification,
        showCarousel: settings.showCarousel,
      },
    });
  } catch (err) {
    next(err);
  }
});

// Admin endpoint to read all platform settings
router.get("/admin", requireAuth, requireAdmin, async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const settings = await settingsService.getSettings();
    res.status(200).json({
      success: true,
      data: { settings },
    });
  } catch (err) {
    next(err);
  }
});

// Admin endpoint to update platform settings
router.put("/admin", requireAuth, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validated = updateSettingsSchema.parse(req.body);
    const settings = await settingsService.updateSettings(validated);
    res.status(200).json({
      success: true,
      message: "Platform settings updated successfully.",
      data: { settings },
    });
  } catch (err) {
    next(err);
  }
});

export const settingsRoutes = router;
