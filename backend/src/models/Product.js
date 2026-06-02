import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, text: true },
    slug: { type: String, required: true, unique: true },
    description: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    comparePrice: { type: Number, min: 0 },
    quantity: { type: Number, default: 0 },
    category: { type: String, default: "general" },
    images: [{ url: String, alt: String }],
    ratings: { average: { type: Number, default: 0 }, count: { type: Number, default: 0 } },
    status: { type: String, enum: ["draft", "active", "archived"], default: "draft" }
  },
  { timestamps: true }
);

export const Product = mongoose.model("Product", productSchema);

// Schema to keep track of deleted templates so they don't get re-created by seed
const deletedProductSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true }
  },
  { timestamps: true }
);

export const DeletedProduct = mongoose.model("DeletedProduct", deletedProductSchema);
