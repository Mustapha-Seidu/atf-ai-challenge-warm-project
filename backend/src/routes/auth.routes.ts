import { Router } from "express";
import { ErrorHandler } from "../lib/customErrorHandler";
import * as controller from "../controllers/auth.controller"

const router = Router()

router.post("/signup", controller.signup);

router.get("/login", controller.login);

router.get('/logout', controller.logout)

export default router;