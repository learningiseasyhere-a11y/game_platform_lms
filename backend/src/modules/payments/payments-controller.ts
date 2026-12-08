import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { paymentsService } from "./payments-service";
import { pool } from "../../core/database/connection";
import { BadRequestError } from "../../core/errors/app-error";

const createOrderSchema = z.object({
  planCode: z.string().min(2).max(50),
  referralCode: z.string().max(32).optional(),
  useWallet: z.boolean().optional(),
  acceptedTerms: z.boolean().optional(),
});

const notInterestedSchema = z.object({
  reasonCategory: z.string().min(2).max(120),
  reasonText: z.string().max(500).optional(),
  classGrade: z.string().max(60).optional(),
});

let declinesTableEnsured = false;
async function ensureDeclinesTable() {
  if (declinesTableEnsured) return;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS subscription_declines (
      id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      user_id BIGINT UNSIGNED NOT NULL,
      class_grade VARCHAR(60) NOT NULL DEFAULT '',
      reason_category VARCHAR(120) NOT NULL,
      reason_text VARCHAR(500) NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      INDEX idx_declines_user (user_id),
      INDEX idx_declines_created (created_at)
    )
  `);
  declinesTableEnsured = true;
}

const verifyPaymentSchema = z.object({
  gatewayOrderId: z.string().min(3),
  gatewayPaymentId: z.string().min(3),
  signature: z.string().min(3),
});

const createAdminPlanSchema = z.object({
  classId: z.coerce.number().positive().nullable().default(null),
  code: z.string().max(50).optional(),
  title: z.string().min(2, "Plan title is required").max(150),
  description: z.string().optional(),
  priceInr: z.coerce.number().int().min(1, "Price must be at least ₹1"),
  durationDays: z.coerce.number().int().min(1).default(365),
  badge: z.string().max(50).optional(),
  isActive: z.boolean().optional(),
});

const updateAdminPlanSchema = z.object({
  classId: z.coerce.number().positive().nullable().optional(),
  title: z.string().min(2).max(150).optional(),
  description: z.string().optional(),
  priceInr: z.coerce.number().int().min(1).optional(),
  durationDays: z.coerce.number().int().min(1).optional(),
  badge: z.string().max(50).nullable().optional(),
  isActive: z.boolean().optional(),
});

export class PaymentsController {
  async listPlans(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = req.user!;
      const list = await paymentsService.listStudentPlans(user.classGrade);
      res.status(200).json({
        success: true,
        data: { plans: list },
      });
    } catch (err) {
      next(err);
    }
  }

  async createOrder(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = req.user!;
      const parsed = createOrderSchema.parse(req.body);
      if (parsed.acceptedTerms === false) {
        throw new BadRequestError(
          "Please read and accept the Terms & Conditions before proceeding to payment."
        );
      }
      const order = await paymentsService.createOrder(
        user.id,
        parsed.planCode,
        parsed.referralCode,
        parsed.useWallet
      );
      res.status(201).json({
        success: true,
        data: order,
      });
    } catch (err) {
      next(err);
    }
  }

  async verifyPayment(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = req.user!;
      const parsed = verifyPaymentSchema.parse(req.body);
      const result = await paymentsService.verifyPayment(user.id, parsed);
      res.status(200).json({
        success: true,
        message: "Payment verified! Premium curriculum unlocked.",
        data: result,
      });
    } catch (err) {
      next(err);
    }
  }

  async razorpayWebhook(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const rawReq = req as Request & { rawBody?: Buffer };
      const rawBody = rawReq.rawBody || JSON.stringify(req.body);
      const signature = String(req.headers["x-razorpay-signature"] || "");
      const result = await paymentsService.handleRazorpayWebhook(rawBody, signature);
      res.status(200).json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  }

  // --- Admin Class-Wise Plan Management ---
  async listAdminPlans(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const list = await paymentsService.listAllAdminPlans();
      res.status(200).json({
        success: true,
        data: { plans: list },
      });
    } catch (err) {
      next(err);
    }
  }

  async createAdminPlan(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const parsed = createAdminPlanSchema.parse(req.body);
      const created = await paymentsService.createAdminPlan(parsed);
      res.status(201).json({
        success: true,
        message: `Subscription plan "${created.title}" created successfully!`,
        data: { plan: created },
      });
    } catch (err) {
      next(err);
    }
  }

  async updateAdminPlan(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = Number(req.params.id);
      const parsed = updateAdminPlanSchema.parse(req.body);
      const updated = await paymentsService.updateAdminPlan(id, parsed);
      res.status(200).json({
        success: true,
        message: "Subscription plan updated successfully!",
        data: { plan: updated },
      });
    } catch (err) {
      next(err);
    }
  }

  async deleteAdminPlan(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = Number(req.params.id);
      await paymentsService.deleteAdminPlan(id);
      res.status(200).json({
        success: true,
        message: "Subscription plan deleted successfully!",
      });
    } catch (err) {
      next(err);
    }
  }

  // --- Admin Payments Ledger & Revenue ---
  async listAdminOrders(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const status = (req.query.status as "ALL" | "PAID" | "PENDING" | "FAILED") || "ALL";
      const gateway = (req.query.gateway as "ALL" | "RAZORPAY" | "SANDBOX") || "ALL";
      const result = await paymentsService.listAdminOrders({
        search: req.query.search as string | undefined,
        status,
        classGrade: req.query.classGrade as string | undefined,
        gateway,
        startDate: req.query.startDate as string | undefined,
        endDate: req.query.endDate as string | undefined,
        page: req.query.page ? Number(req.query.page) : 1,
        limit: req.query.limit ? Number(req.query.limit) : 25,
      });
      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (err) {
      next(err);
    }
  }

  async submitNotInterested(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = req.user!;
      const parsed = notInterestedSchema.parse(req.body);
      await ensureDeclinesTable();
      await pool.query(
        `INSERT INTO subscription_declines (user_id, class_grade, reason_category, reason_text)
         VALUES (?, ?, ?, ?)`,
        [
          user.id,
          (parsed.classGrade || user.classGrade || "").trim(),
          parsed.reasonCategory.trim(),
          parsed.reasonText?.trim() || null,
        ]
      );
      res.status(201).json({
        success: true,
        message: "Thank you for your feedback.",
      });
    } catch (err) {
      next(err);
    }
  }

  async listAdminNotInterested(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await ensureDeclinesTable();
      const [rows] = await pool.query<any[]>(
        `SELECT d.id, d.user_id, d.class_grade, d.reason_category, d.reason_text, d.created_at,
                u.full_name, u.email, u.mobile_number
         FROM subscription_declines d
         LEFT JOIN users u ON u.id = d.user_id
         ORDER BY d.created_at DESC
         LIMIT 200`
      );
      res.status(200).json({
        success: true,
        data: { declines: rows || [] },
      });
    } catch (err) {
      next(err);
    }
  }
}

export const paymentsController = new PaymentsController();
