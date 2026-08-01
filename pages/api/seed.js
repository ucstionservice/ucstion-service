import connectDB from "../../lib/db";
import Category from "../../models/Category";

const DEFAULT_CATEGORIES = [
  { name: "装修工程", icon: "🏠" },
  { name: "水电维修", icon: "🔧" },
  { name: "冷气清洗", icon: "❄️" },
  { name: "防水补漏", icon: "💧" },
  { name: "油漆粉刷", icon: "🎨" },
  { name: "家具安装", icon: "🪑" },
  { name: "家居清洁", icon: "🧹" },
  { name: "滤水器安装", icon: "🚰" },
];

export default async function handler(req, res) {
  await connectDB();

  if (req.query.key !== process.env.SEED_KEY) {
    return res.status(403).json({ error: "口令不对" });
  }

  for (const c of DEFAULT_CATEGORIES) {
    await Category.updateOne({ name: c.name }, c, { upsert: true });
  }

  const all = await Category.find();
  res.json({ message: "类目初始化完成", categories: all });
}
