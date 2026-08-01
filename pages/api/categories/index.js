import connectDB from "../../../lib/db";
import Category from "../../../models/Category";

export default async function handler(req, res) {
  await connectDB();

  if (req.method === "GET") {
    const categories = await Category.find({ isActive: true }).sort("createdAt");
    return res.json(categories);
  }

  if (req.method === "POST") {
    const category = await Category.create(req.body);
    return res.status(201).json(category);
  }

  res.status(405).end();
}
