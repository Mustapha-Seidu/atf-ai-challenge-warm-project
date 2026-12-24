import { Router } from "express";
import * as c from "../controllers/items.controller";
import { requireAuth } from "../middleware/roleBase.middleware";

const router = Router();
router.use(requireAuth);
router.get("/", c.getLists);
router.post("/", c.createList);
router.patch("/:listId", c.renameList);
router.delete("/:listId", c.deleteList);
router.post("/:listId/items", c.addItem);
router.patch("/:listId/items/:itemId", c.updateItem);
router.delete("/:listId/items/:itemId", c.deleteItem);
export default router;
