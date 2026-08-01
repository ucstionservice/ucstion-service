import bcrypt from "bcryptjs";
import connectDB from "../../../lib/db";
import User from "../../../models/User";
import { signToken, setAuthCookie } from "../../../lib/auth";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();
  await connectDB();

  const { phone, name, password } = req.body;
  if (!phone || !password) {
    return res.status(400).json({ error: "请填写手机号和密码" });
  }

  const exists = await User.findOne({ phone });
  if (exists) return res.status(400).json({ error: "这个手机号已经注册过了" });

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ phone, name, passwordHash });

  const token = signToken({ id: user._id.toString(), role: "customer" });
  setAuthCookie(res, token);
  res.status(201).json({ id: user._id, phone: user.phone, name: user.name });
}
