import mongoose from "mongoose";
import dotenv from "dotenv";
import { Product } from "./src/models/Product.js";
import { productTemplates } from "./src/data/productTemplates.js";

// Load environment variables
dotenv.config();

const MONGO_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/ecommerce";

async function seed() {
  try {
    console.log("Connecting to MongoDB at:", MONGO_URI);
    await mongoose.connect(MONGO_URI);
    console.log("Connected successfully!");

    console.log("Clearing existing products in database...");
    await Product.deleteMany({});
    console.log("Products cleared.");

    console.log(`Inserting ${productTemplates.length} fresh products...`);
    const result = await Product.insertMany(productTemplates);
    console.log(`Successfully seeded ${result.length} products!`);
    
    // Print a few names to confirm
    console.log("Sample items seeded:");
    productTemplates.slice(0, 5).forEach((p, i) => {
      console.log(`  ${i+1}. ${p.name} - $${p.price} (${p.category}) [Discount: ${p.comparePrice ? 'Yes' : 'No'}]`);
    });

  } catch (error) {
    console.error("Seeding failed:", error);
  } finally {
    await mongoose.disconnect();
    console.log("Disconnected from MongoDB.");
  }
}

seed();
