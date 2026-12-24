import { Router } from "express";
import { ErrorHandler } from "../lib/customErrorHandler";
import * as controller from "../controllers/auth.controller";

import { requireAuth } from "../middleware/roleBase.middleware";

const router = Router();

router.post("/signup", controller.signup);

router.post("/login", controller.login);

router.post("/logout", controller.logout);
router.get("/me", requireAuth, controller.me);

export default router;
