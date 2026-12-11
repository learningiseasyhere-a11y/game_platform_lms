import { Router } from "express";
import multer from "multer";
import os from "os";
import { requireAuth, requireAdmin } from "../../core/middleware/auth-guard";
import { fileManagerController } from "./file-manager-controller";

const router = Router();

const upload = multer({
  dest: os.tmpdir(),
  limits: {
    fileSize: 500 * 1024 * 1024, // 500 MB max per file
    files: 20,
  },
});

// Internal Nginx auth_request endpoint (no desktopOnly/requireAdmin wrapper; checks token/session itself)
router.get("/check-access", (req, res) => fileManagerController.checkAccess(req, res));

// Admin-only File Manager endpoints
router.get("/list", requireAuth, requireAdmin, (req, res, next) =>
  fileManagerController.list(req, res, next)
);
router.post(
  "/upload",
  requireAuth,
  requireAdmin,
  upload.array("files", 20),
  (req, res, next) => fileManagerController.upload(req, res, next)
);
router.post("/mkdir", requireAuth, requireAdmin, (req, res, next) =>
  fileManagerController.mkdir(req, res, next)
);
router.post("/mkfile", requireAuth, requireAdmin, (req, res, next) =>
  fileManagerController.mkfile(req, res, next)
);
router.post("/move", requireAuth, requireAdmin, (req, res, next) =>
  fileManagerController.move(req, res, next)
);
router.post("/zip", requireAuth, requireAdmin, (req, res, next) =>
  fileManagerController.zip(req, res, next)
);
router.post("/rename", requireAuth, requireAdmin, (req, res, next) =>
  fileManagerController.rename(req, res, next)
);
router.delete("/item", requireAuth, requireAdmin, (req, res, next) =>
  fileManagerController.deleteItem(req, res, next)
);
router.post("/unzip", requireAuth, requireAdmin, (req, res, next) =>
  fileManagerController.unzip(req, res, next)
);
router.get("/content", requireAuth, requireAdmin, (req, res, next) =>
  fileManagerController.getContent(req, res, next)
);
router.put("/content", requireAuth, requireAdmin, (req, res, next) =>
  fileManagerController.saveContent(req, res, next)
);
router.get("/download", requireAuth, requireAdmin, (req, res, next) =>
  fileManagerController.download(req, res, next)
);
router.patch("/visibility", requireAuth, requireAdmin, (req, res, next) =>
  fileManagerController.setVisibility(req, res, next)
);
router.post("/signed-link", requireAuth, requireAdmin, (req, res, next) =>
  fileManagerController.createSignedLink(req, res, next)
);

export const fileManagerRoutes = router;
