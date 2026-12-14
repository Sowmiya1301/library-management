import mongoose from "mongoose";

const bookSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    author: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    category: {
      type: String,
      required: true,
      enum: ["Fiction", "Non-Fiction", "Academic", "Comics"],
    },
    // a book can have several
    formats: [{ type: String, enum: ["Hardcover", "Paperback", "E-Book"] }],
    availableCopies: { type: Number, required: true, min: 0 },
    // id of the image in GridFS
    coverImage: { type: mongoose.Schema.Types.ObjectId },
  },
  { timestamps: true },
);

export default mongoose.model("Book", bookSchema);
