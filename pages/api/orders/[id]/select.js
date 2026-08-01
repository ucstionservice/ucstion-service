import connectDB from "../../../../lib/db";
import Quote from "../../../../models/Quote";
import Order from "../../../../models/Order";
import { getUserFromReq } from "../../../../lib/auth";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();
  await connectDB();
  const user = getUserFromReq(req);
  if (!user) return res.status(401).json({ error: "请先登录" });

  const orderId = req.query.id;
  const order = await Order.findById(orderId);
  if (!order || order.customer.toString() !== user.id) {
    return res.status(403).json({ error: "无权操作" });
  }
  if (order.status !== "open") {
    return res.status(400).json({ error: "这个订单已经选定过商家了" });
  }

  const { quoteId } = req.body;
  const quote = await Quote.findByIdAndUpdate(quoteId, { status: "accepted" }, { new: true });
  await Quote.updateMany({ order: orderId, _id: { $ne: quoteId } }, { status: "declined" });

  order.status = "confirmed";
  order.selectedMerchant = quote.merchant;
  await order.save();

  res.json(order);
}
