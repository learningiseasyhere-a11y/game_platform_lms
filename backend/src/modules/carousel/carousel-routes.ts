import { Router, Request, Response, NextFunction } from "express";
import fs from "fs";
import path from "path";
import multer from "multer";
import { z } from "zod";
import { requireAuth, requireAdmin } from "../../core/middleware/auth-guard";
import { BadRequestError, NotFoundError } from "../../core/errors/app-error";
import { carouselService } from "./carousel-service";
import { settingsService } from "../settings/settings-service";

const router = Router();

const carouselStorageDir = path.resolve(__dirname, "../../../storage/carousel");
if (!fs.existsSync(carouselStorageDir)) {
  fs.mkdirSync(carouselStorageDir, { recursive: true });
}

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, carouselStorageDir),
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname || ".png").toLowerCase() || ".png";
      cb(null, `slide_${Date.now()}_${Math.random().toString(36).slice(2, 8)}${ext}`);
    },
  }),
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new BadRequestError("Only image files (PNG, JPG, WebP, GIF) are allowed."));
    }
  },
});

const slideCreateSchema = z.object({
  title: z.string().min(1, "Title is required").max(180),
  subtitle: z.string().max(500).optional(),
  imageUrl: z.string().min(1, "Image URL is required").max(1000),
  badgeText: z.string().max(80).optional(),
  ctaLabel: z.string().max(80).optional(),
  ctaLink: z.string().max(500).optional(),
  displayOrder: z.coerce.number().int().min(0).optional(),
  isActive: z.boolean().optional(),
  showOnLanding: z.boolean().optional(),
  showOnDashboard: z.boolean().optional(),
});

const slideUpdateSchema = slideCreateSchema.partial();

const reorderSchema = z.object({
  items: z.array(
    z.object({
      id: z.coerce.number().positive(),
      displayOrder: z.coerce.number().int().min(0),
    })
  ),
});

// Public slides endpoint (respects global showCarousel setting)
router.get("/public", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const placementRaw = req.query.placement;
    const placement =
      placementRaw === "landing" || placementRaw === "dashboard" ? placementRaw : undefined;
    const [settings, slides] = await Promise.all([
      settingsService.getSettings(),
      carouselService.listPublic(placement),
    ]);

    res.status(200).json({
      success: true,
      data: {
        enabled: settings.showCarousel,
        slides: settings.showCarousel ? slides : [],
      },
    });
  } catch (err) {
    next(err);
  }
});

// Admin endpoints
router.get("/admin", requireAuth, requireAdmin, async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const slides = await carouselService.listAdmin();
    res.status(200).json({
      success: true,
      data: { slides },
    });
  } catch (err) {
    next(err);
  }
});

router.post(
  "/admin/upload-image",
  requireAuth,
  requireAdmin,
  upload.single("image"),
  (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.file) {
        throw new BadRequestError("Please select an image file to upload.");
      }
      res.status(201).json({
        success: true,
        data: {
          imageUrl: `/carousel-storage/${req.file.filename}`,
        },
      });
    } catch (err) {
      next(err);
    }
  }
);

router.post("/admin", requireAuth, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validated = slideCreateSchema.parse(req.body);
    const slide = await carouselService.createSlide(validated);
    res.status(201).json({
      success: true,
      message: "Carousel slide created successfully.",
      data: { slide },
    });
  } catch (err) {
    next(err);
  }
});

router.put("/admin/:id", requireAuth, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isFinite(id) || id <= 0) {
      throw new BadRequestError("Invalid slide ID");
    }
    const validated = slideUpdateSchema.parse(req.body);
    const slide = await carouselService.updateSlide(id, validated);
    if (!slide) {
      throw new NotFoundError("Carousel slide not found");
    }
    res.status(200).json({
      success: true,
      message: "Carousel slide updated.",
      data: { slide },
    });
  } catch (err) {
    next(err);
  }
});

router.delete("/admin/:id", requireAuth, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isFinite(id) || id <= 0) {
      throw new BadRequestError("Invalid slide ID");
    }
    await carouselService.deleteSlide(id);
    res.status(200).json({
      success: true,
      message: "Carousel slide deleted.",
    });
  } catch (err) {
    next(err);
  }
});

router.post("/admin/reorder", requireAuth, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validated = reorderSchema.parse(req.body);
    await carouselService.reorderSlides(validated.items);
    res.status(200).json({
      success: true,
      message: "Carousel slides reordered.",
    });
  } catch (err) {
    next(err);
  }
});

export const carouselRoutes = router;
