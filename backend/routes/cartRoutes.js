import express from "express";
import {
  getCart,
  addToCart,
  updateItem,
  removeItem,
  mergeCart,
} from "../controllers/cartController.js";
import protect from "../middleware/authMiddleware.js";

const router = express.Router();
// every cart route login
router.use(protect);

router.get("/", getCart);
router.post("/", addToCart);
router.post("/merge", mergeCart);
router.put("/:itemId", updateItem);
router.delete("/:itemId", removeItem);

export default router;
