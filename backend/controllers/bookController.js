import mongoose from "mongoose";
import Book from "../models/Book.js";
import { getBucket } from "../config/gridfs.js";

export const createBook = async (req, res) => {
  if (!req.file)
    return res.status(400).json({ message: "Cover image is required" });

  const { title, author, description, category, formats, availableCopies } =
    req.body;
  const book = new Book({
    title,
    author,
    description,
    category,
    formats,
    availableCopies,
  });

  try {
    // check before saving the image
    await book.validate();
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }

  const stream = getBucket().openUploadStream(req.file.originalname, {
    metadata: { contentType: req.file.mimetype },
  });
  await new Promise((resolve, reject) => {
    stream.on("finish", resolve).on("error", reject);
    stream.end(req.file.buffer);
  });

  book.coverImage = stream.id;
  await book.save();
  res.status(201).json(book);
};

export const getCover = async (req, res) => {
  const { id } = req.params;
  const book = mongoose.isValidObjectId(id) ? await Book.findById(id) : null;
  if (!book?.coverImage)
    return res.status(404).json({ message: "Cover not found" });

  const [file] = await getBucket().find({ _id: book.coverImage }).toArray();
  if (!file) return res.status(404).json({ message: "Cover not found" });

  res.type(file.metadata.contentType);
  // Stream the cover image directly from GridFS
  getBucket()
    .openDownloadStream(file._id)
    .on("error", () => res.end())
    .pipe(res);
};

export const getBooks = async (req, res) => {
  const { search, category, format, availability } = req.query;
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 50);

  const filter = {};
  if (search) {
    // make special characters as normal text
    const text = String(search).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(text, "i"); // i = ignore upper/lower case
    filter.$or = [{ title: regex }, { author: regex }, { description: regex }];
  }
  if (category) filter.category = category;
  if (format) filter.formats = format; // matches any item in the array
  if (availability === "available") filter.availableCopies = { $gt: 0 };

  const total = await Book.countDocuments(filter);
  // Apply sorting and pagination to the filtered results
  const books = await Book.find(filter)
    .sort({ title: 1 })
    .skip((page - 1) * limit)
    .limit(limit);

  res.json({ books, page, totalPages: Math.ceil(total / limit), total });
};

export const getBook = async (req, res) => {
  const { id } = req.params;
  const book = mongoose.isValidObjectId(id) ? await Book.findById(id) : null;
  if (!book) return res.status(404).json({ message: "Book not found" });
  res.json(book);
};
