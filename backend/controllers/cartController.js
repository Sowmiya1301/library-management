import mongoose from "mongoose";
import Cart from "../models/Cart.js";
import Book from "../models/Book.js";

const findCart = async (user) =>
  (await Cart.findOne({ user })) || new Cart({ user, items: [] });

// copies of one book in the cart, across all formats
const inCart = (cart, bookId) =>
  cart.items
    .filter((i) => i.book.equals(bookId))
    .reduce((sum, i) => sum + i.quantity, 0);

// adds one item and returns an error message if it can't
const putItem = async (cart, { bookId, format, quantity = 1 } = {}) => {
  const book = mongoose.isValidObjectId(bookId)
    ? await Book.findById(bookId)
    : null;
  if (!book) return "Book not found";
  if (!book.formats.includes(format)) return "Format not available";

  const qty = Number(quantity);
  if (!Number.isInteger(qty) || qty < 1) return "Invalid quantity";
  if (inCart(cart, book._id) + qty > book.availableCopies)
    return "Not enough copies";

  const item = cart.items.find(
    (i) => i.book.equals(book._id) && i.format === format,
  );
  if (item) item.quantity += qty;
  else cart.items.push({ book: book._id, format, quantity: qty });
};

const sendCart = async (res, cart) =>
  res.json(await cart.populate("items.book", "title author availableCopies"));

export const getCart = async (req, res) =>
  sendCart(res, await findCart(req.userId));

export const addToCart = async (req, res) => {
  const cart = await findCart(req.userId);
  const error = await putItem(cart, req.body);
  if (error) return res.status(400).json({ message: error });

  await cart.save();
  await sendCart(res, cart);
};

export const updateItem = async (req, res) => {
  const cart = await findCart(req.userId);
  const item = cart.items.id(req.params.itemId);
  if (!item) return res.status(404).json({ message: "Item not found" });

  const qty = Number(req.body?.quantity);
  if (!Number.isInteger(qty) || qty < 1) {
    return res.status(400).json({ message: "Invalid quantity" });
  }
  const book = await Book.findById(item.book);
  if (
    !book ||
    inCart(cart, item.book) - item.quantity + qty > book.availableCopies
  ) {
    return res.status(400).json({ message: "Not enough copies" });
  }

  item.quantity = qty;
  await cart.save();
  await sendCart(res, cart);
};

export const removeItem = async (req, res) => {
  const cart = await findCart(req.userId);
  cart.items.pull(req.params.itemId);
  await cart.save();
  await sendCart(res, cart);
};

export const mergeCart = async (req, res) => {
  const cart = await findCart(req.userId);
  const items = Array.isArray(req.body?.items) ? req.body.items : [];
  for (const item of items) await putItem(cart, item); // invalid items are skipped

  await cart.save();
  await sendCart(res, cart);
};
