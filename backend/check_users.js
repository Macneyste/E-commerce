import mongoose from "mongoose";
import dotenv from "dotenv";
import { User } from "./src/models/User.js";

dotenv.config();

mongoose.connect(process.env.MONGODB_URI).then(async () => {
  const users = await User.find().select("email role status createdAt");
  console.log("Users in DB:");
  console.table(users.map(u => ({ email: u.email, role: u.role, status: u.status })));
  process.exit(0);
});
