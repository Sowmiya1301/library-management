import express from "express";
import { createBook, getCover } from "../controllers/bookController.js";
import protect from "../middleware/authMiddleware.js";
import upload from "../middleware/upload.js";
import {
  createBook,
  getCover,
  getBooks,
  getBook,
} from "../controllers/bookController.js";

const router = express.Router();
router.post("/", protect, upload.single("cover"), createBook);
router.get("/:id/cover", getCover);
router.get("/", getBooks);
router.get("/:id", getBook);

export default router;
