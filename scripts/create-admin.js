
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import connectDatabase from "../src/config/database.js";
import User from "../src/modules/auth/auth.model.js";

const createAdmin = async () => {
  try {
    const name = process.env.ADMIN_NAME?.trim();
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD;

    if (!name || !email || !password) {
      throw new Error("Admin details are required");
    }

    if (name.length < 2 || name.length > 50) {
      throw new Error("Name must contain 2-50 characters");
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error("Invalid email address");
    }

    if (password.length < 12) {
      throw new Error("Admin password must contain at least 12 characters");
    }

    await connectDatabase();

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      throw new Error("An account with this email already exists");
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const admin = await User.create({
      name,
      email,
      password: hashedPassword,
      role: "admin",
    });

    console.log("\nAdmin account created successfully!");

    console.log({
      id: admin._id.toString(),
      name: admin.name,
      email: admin.email,
      role: admin.role,
    });

  } catch (error) {
    console.error("\nAdmin creation failed:", error.message);
    process.exitCode = 1;

  } finally {
    await mongoose.disconnect();
  }
};

createAdmin();
