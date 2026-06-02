import dotenv from "dotenv";
import mongoose from "mongoose";
import { User } from "./src/models/User.js";

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/ecommerce-db";
const adminData = {
  name: "Shop Admin",
  email: "shop@gmail.com",
  password: "Hooyo_@143",
  role: "admin",
  status: "active"
};

const connectDatabase = async () => {
  await mongoose.connect(MONGODB_URI, {
    autoIndex: true
  });
};

const run = async () => {
  await connectDatabase();

  const existingAdmin = await User.findOne({ email: adminData.email }).select("+password");

  if (existingAdmin) {
    existingAdmin.name = adminData.name;
    existingAdmin.role = adminData.role;
    existingAdmin.status = adminData.status;
    existingAdmin.password = adminData.password;
    await existingAdmin.save();
    console.log(`Updated admin user: ${adminData.email}`);
  } else {
    await User.create(adminData);
    console.log(`Created admin user: ${adminData.email}`);
  }

  process.exit(0);
};

run().catch((error) => {
  // eslint-disable-next-line no-console
  console.error("Failed to create/update admin user:", error);
  process.exit(1);
});
