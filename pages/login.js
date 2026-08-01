import { useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";

export default function Login() {
  const [mode, setMode] = useState("login");
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();

  async function submit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    const url = mode === "login" ? "/api/auth/login" : "/api/auth/register";
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone, name, password }),
    });
    const data = await res.json();
    setSubmitting(false);
    if (!res.ok) {
      setError(data.error || "出错了");
      return;
    }
    router.push("/");
  }

  return (
    <div className="container">
      <Link href="/" style={{ fontSize: 13, color: "#666", display: "inline-block", marginBottom: 12 }}>← 返回首页</Link>
      <h2 style={{ marginTop: 0 }}>{mode === "login" ? "顾客登录" : "顾客注册"}</h2>
      <form onSubmit={submit}>
        {error && <p className="error">{error}</p>}
        <div className="field">
          <label>手机号</label>
          <input value={phone} onChange={(e) => setPhone(e.target.value)} required />
        </div>
        {mode === "register" && (
          <div className="field">
            <label>姓名</label>
            <input value={name} onChange={(e) => setName(e.target.value)} />
          </div>
        )}
        <div className="field">
          <label>密码</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </div>
        <button type="submit" style={{ width: "100%" }} disabled={submitting}>
          {submitting ? "处理中..." : mode === "login" ? "登录" : "注册"}
        </button>
      </form>
      <p style={{ fontSize: 13, marginTop: 12, textAlign: "center" }}>
        {mode === "login" ? "还没有账号？" : "已经有账号？"}
        <a onClick={() => setMode(mode === "login" ? "register" : "login")} style={{ color: "#1a1a1a", fontWeight: 500, cursor: "pointer" }}>
          {mode === "login" ? " 去注册" : " 去登录"}
        </a>
      </p>
      <p style={{ fontSize: 13, marginTop: 24, textAlign: "center" }}>
        <a href="/merchant/login" style={{ color: "#666" }}>我是商家 →</a>
      </p>
    </div>
  );
}
