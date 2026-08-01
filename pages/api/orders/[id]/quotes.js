import connectDB from "../../../../lib/db";
import Quote from "../../../../models/Quote";
import Order from "../../../../models/Order";
import { getUserFromReq } from "../../../../lib/auth";

export default async function handler(req, res) {
  await connectDB();
  const user = getUserFromReq(req);
  if (!user) return res.status(401).json({ error: "请先登录" });

  const orderId = req.query.id;

  if (req.method === "POST") {
    if (user.role !== "merchant") return res.status(403).json({ error: "只有商家能报价" });
    const order = await Order.findById(orderId);
    if (!order || order.status !== "open") {
      return res.status(400).json({ error: "这个需求已经不能报价了" });
    }
    const existing = await Quote.findOne({ order: orderId, merchant: user.id });
    if (existing) return res.status(400).json({ error: "你已经对这个需求报过价了" });
    if (!req.body.price || Number(req.body.price) <= 0) {
      return res.status(400).json({ error: "请填写正确的报价金额" });
    }

    const quote = await Quote.create({
      order: orderId,
      merchant: user.id,
      price: req.body.price,
      message: req.body.message,
    });
    return res.status(201).json(quote);
  }

  if (req.method === "GET") {
    // 只有顾客本人能看到某订单的全部报价（商家之间互相看不到,避免恶性压价）
    const order = await Order.findById(orderId);
    if (!order || order.customer.toString() !== user.id) {
      return res.status(403).json({ error: "无权查看" });
    }
    const quotes = await Quote.find({ order: orderId }).populate(
      "merchant",
      "companyName rating level"
    );
    return res.json(quotes);
  }

  res.status(405).end();
}
