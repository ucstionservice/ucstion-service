import connectDB from "../../../lib/db";
import Order from "../../../models/Order";
import { getUserFromReq } from "../../../lib/auth";

export default async function handler(req, res) {
  await connectDB();
  const user = getUserFromReq(req);
  if (!user) return res.status(401).json({ error: "请先登录" });

  if (req.method === "POST") {
    if (user.role !== "customer") return res.status(403).json({ error: "只有顾客能发布需求" });
    const { category, description, address, budget } = req.body;
    if (!category || !description || !address) {
      return res.status(400).json({ error: "请把需求信息填完整" });
    }
    const order = await Order.create({
      customer: user.id,
      category,
      description,
      address,
      budget,
    });
    return res.status(201).json(order);
  }

  if (req.method === "GET") {
    if (user.role === "merchant") {
      const orders = await Order.find({ status: "open" })
        .populate("category", "name icon")
        .sort("-createdAt");
      return res.json(orders);
    } else {
      const orders = await Order.find({ customer: user.id })
        .populate("category", "name icon")
        .sort("-createdAt");
      return res.json(orders);
    }
  }

  res.status(405).end();
}
