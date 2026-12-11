import { Router } from "express";
import { authRoutes } from "./modules/auth/infrastructure/auth-routes";
import { userRoutes } from "./modules/users/infrastructure/user-routes";
import { classesRoutes } from "./modules/classes/infrastructure/classes-routes";
import { languagesRoutes } from "./modules/languages/infrastructure/languages-routes";
import { activitiesRoutes } from "./modules/activities/infrastructure/activities-routes";
import { trackingRoutes } from "./modules/tracking/tracking-routes";
import { referralsRoutes } from "./modules/referrals/referrals-routes";
import { paymentsRoutes } from "./modules/payments/payments-routes";
import { helpdeskRoutes } from "./modules/helpdesk/helpdesk-routes";
import { salesRoutes } from "./modules/sales/sales-routes";
import { settingsRoutes } from "./modules/settings/settings-routes";
import { carouselRoutes } from "./modules/carousel/carousel-routes";
import { fileManagerRoutes } from "./modules/file-manager/file-manager-routes";

export function buildApiRouter(): Router {
  const router = Router();

  router.use("/auth", authRoutes);
  router.use("/users", userRoutes);
  router.use("/classes", classesRoutes);
  router.use("/languages", languagesRoutes);
  router.use("/activities", activitiesRoutes);
  router.use("/tracking", trackingRoutes);
  router.use("/referrals", referralsRoutes);
  router.use("/payments", paymentsRoutes);
  router.use("/helpdesk", helpdeskRoutes);
  router.use("/sales", salesRoutes);
  router.use("/settings", settingsRoutes);
  router.use("/carousel", carouselRoutes);
  router.use("/file-manager", fileManagerRoutes);

  return router;
}
