import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const createToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });

export const register = async (req, res) => {
  const { name, email, password } = req.body || {};
  if (!name || !email || !password) {
    return res.status(400).json({ message: "All fields are required" });
  }

  const exists = await User.findOne({ email: email.toLowerCase() });
  if (exists)
    return res.status(400).json({ message: "Email already registered" });

  // Hash the password before saving it to the database
  const hash = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, password: hash });

  res.status(201).json({
    token: createToken(user._id),
    user: { id: user._id, name: user.name, email: user.email },
  });
};

export const login = async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  const user = await User.findOne({ email: email.toLowerCase() });
  // Compare the entered password with the stored password hash
  const match = user && (await bcrypt.compare(password, user.password));
  if (!match)
    return res.status(401).json({ message: "Invalid email or password" });

  res.json({
    token: createToken(user._id),
    user: { id: user._id, name: user.name, email: user.email },
  });
};
