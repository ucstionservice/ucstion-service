import connectDB from "../../../lib/db";
import Review from "../../../models/Review";
import Order from "../../../models/Order";
import Merchant from "../../../models/Merchant";
import { getUserFromReq } from "../../../lib/auth";
import { calculateLevel } from "../../../lib/level";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();
  await connectDB();
  const user = getUserFromReq(req);
  if (!user || user.role !== "customer") return res.status(401).json({ error: "请先登录" });

  const { orderId, rating, comment } = req.body;
  if (!rating || rating < 1 || rating > 5) {
    return res.status(400).json({ error: "请给出1-5星的评分" });
  }

  const order = await Order.findById(orderId);
  if (!order || order.customer.toString() !== user.id) {
    return res.status(403).json({ error: "无权操作" });
  }
  if (order.status !== "completed") {
    return res.status(400).json({ error: "订单还没标记完成，不能评价" });
  }

  const existing = await Review.findOne({ order: orderId });
  if (existing) return res.status(400).json({ error: "这个订单已经评价过了" });

  const review = await Review.create({
    order: orderId,
    merchant: order.selectedMerchant,
    customer: user.id,
    rating,
    comment,
  });

  // 重新计算商家的平均分、完成单数、等级
  const merchant = await Merchant.findById(order.selectedMerchant);
  const allReviews = await Review.find({ merchant: merchant._id });
  const avg = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;

  merchant.rating.average = Number(avg.toFixed(2));
  merchant.rating.count = allReviews.length;
  merchant.completedOrders += 1;
  merchant.level = calculateLevel(merchant);
  await merchant.save();

  order.status = "reviewed";
  await order.save();

  res.status(201).json(review);
}
