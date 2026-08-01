import connectDB from "../../../lib/db";
import Order from "../../../models/Order";
import { getUserFromReq } from "../../../lib/auth";

export default async function handler(req, res) {
  await connectDB();
  const user = getUserFromReq(req);
  if (!user) return res.status(401).json({ error: "请先登录" });

  const order = await Order.findById(req.query.id)
    .populate("category", "name icon")
    .populate("selectedMerchant", "companyName rating level");

  if (!order) return res.status(404).json({ error: "找不到这个订单" });

  if (req.method === "GET") {
    return res.json(order);
  }

  if (req.method === "PATCH") {
    if (order.customer.toString() !== user.id) {
      return res.status(403).json({ error: "无权操作" });
    }
    if (!req.body.finalAmount || Number(req.body.finalAmount) <= 0) {
      return res.status(400).json({ error: "请填写正确的成交金额" });
    }
    order.status = "completed";
    order.finalAmount = req.body.finalAmount;
    await order.save();
    return res.json(order);
  }

  res.status(405).end();
}
