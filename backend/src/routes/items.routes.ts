import { Router } from "express";
import * as controller from "../controllers/items.controller"
import { requireAuth } from "../middleware/roleBase.middleware";

const router = Router()

router.post('/add', requireAuth, controller.addItem);

// router.get('/')

// router.patch('/update/:id')

// router.delete('/delete/:id')


export default router;