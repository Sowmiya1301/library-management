import mongoose from "mongoose";

const rentalOrderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  items: [
    {
      book: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Book",
        required: true,
      },
      // copied, so old orders stay correct if the book changes
      title: String,
      format: String,
      quantity: Number,
    },
  ],
  totalFee: { type: Number, required: true },
  orderDate: { type: Date, default: Date.now },
  dueDate: { type: Date, required: true },
});

export default mongoose.model("RentalOrder", rentalOrderSchema);
