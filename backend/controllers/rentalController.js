import Book from "../models/Book.js";
import Cart from "../models/Cart.js";
import User from "../models/User.js";
import RentalOrder from "../models/RentalOrder.js";
import sendRentalEmail from "../utils/email.js";

const FEE_PER_BOOK = 100;
const RENTAL_DAYS = 14;

// put copies back if checkout fails halfway
const restoreStock = async (items) => {
  for (const i of items) {
    await Book.updateOne(
      { _id: i.book },
      { $inc: { availableCopies: i.quantity } },
    );
  }
};

export const checkout = async (req, res) => {
  const cart = await Cart.findOne({ user: req.userId }).populate(
    "items.book",
    "title",
  );
  if (!cart?.items.length)
    return res.status(400).json({ message: "Cart is empty" });

  const items = [];
  for (const { book, format, quantity } of cart.items) {
    // reduces stock only if enough copies are left
    const updated =
      book &&
      (await Book.findOneAndUpdate(
        { _id: book._id, availableCopies: { $gte: quantity } },
        { $inc: { availableCopies: -quantity } },
      ));
    if (!updated) {
      await restoreStock(items);
      return res
        .status(400)
        .json({
          message: `Not enough copies: ${book?.title || "removed book"}`,
        });
    }
    items.push({ book: book._id, title: book.title, format, quantity });
  }

  const totalFee = items.reduce((sum, i) => sum + i.quantity * FEE_PER_BOOK, 0);
  const dueDate = new Date(Date.now() + RENTAL_DAYS * 24 * 60 * 60 * 1000);
  const order = await RentalOrder.create({
    user: req.userId,
    items,
    totalFee,
    dueDate,
  });

  cart.items = [];
  await cart.save();

  // the order is already saved, so an email error must not fail checkout
  let emailSent = true;
  try {
    await sendRentalEmail(await User.findById(req.userId), order);
  } catch (error) {
    console.error("Email failed:", error.message);
    emailSent = false;
  }

  res.status(201).json({ order, emailSent });
};
