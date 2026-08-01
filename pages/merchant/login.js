import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";

export default function MerchantLogin() {
  const [mode, setMode] = useState("login");
  const [phone, setPhone] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [password, setPassword] = useState("");
  const [categories, setCategories] = useState([]);
  const [selectedCats, setSelectedCats] = useState([]);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();

  useEffect(() => {
    fetch("/api/categories")
      .then((r) => r.json())
      .then(setCategories);
  }, []);

  function toggleCat(id) {
    setSelectedCats((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  async function submit(e) {
    e.preventDefault();
    setError("");
    if (mode === "register" && selectedCats.length === 0) {
      setError("请至少选择一个擅长的服务类目");
      return;
    }
    setSubmitting(true);
    const url = mode === "login" ? "/api/auth/merchant-login" : "/api/auth/merchant-register";
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone, companyName, password, categories: selectedCats }),
    });
    const data = await res.json();
    setSubmitting(false);
    if (!res.ok) {
      setError(data.error || "出错了");
      return;
    }
    router.push("/merchant");
  }

  return (
    <div className="container">
      <Link href="/" style={{ fontSize: 13, color: "#666", display: "inline-block", marginBottom: 12 }}>← 返回首页</Link>
      <h2 style={{ marginTop: 0 }}>{mode === "login" ? "商家登录" : "商家注册"}</h2>
      {mode === "register" && (
        <p style={{ fontSize: 13, color: "#666", marginTop: -8, marginBottom: 16 }}>首月免费，之后有单才收月费</p>
      )}
      <form onSubmit={submit}>
        {error && <p className="error">{error}</p>}
        <div className="field">
          <label>手机号</label>
          <input value={phone} onChange={(e) => setPhone(e.target.value)} required />
        </div>
        {mode === "register" && (
          <>
            <div className="field">
              <label>公司/商家名称</label>
              <input value={companyName} onChange={(e) => setCompanyName(e.target.value)} required />
            </div>
            <div className="field">
              <label>擅长服务类目（可多选）</label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {categories.map((c) => (
                  <div
                    key={c._id}
                    onClick={() => toggleCat(c._id)}
                    className="tag"
                    style={{
                      cursor: "pointer",
                      background: selectedCats.includes(c._id) ? "#1a1a1a" : "#eee",
                      color: selectedCats.includes(c._id) ? "white" : "#1a1a1a",
                    }}
                  >
                    {c.icon} {c.name}
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
        <div className="field">
          <label>密码</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </div>
        <button type="submit" style={{ width: "100%" }} disabled={submitting}>
          {submitting ? "处理中..." : mode === "login" ? "登录" : "注册（首月免费）"}
        </button>
      </form>
      <p style={{ fontSize: 13, marginTop: 12, textAlign: "center" }}>
        {mode === "login" ? "还没有账号？" : "已经有账号？"}
        <a onClick={() => setMode(mode === "login" ? "register" : "login")} style={{ color: "#1a1a1a", fontWeight: 500, cursor: "pointer" }}>
          {mode === "login" ? " 去注册" : " 去登录"}
        </a>
      </p>
      <p style={{ fontSize: 13, marginTop: 24, textAlign: "center" }}>
        <a href="/login" style={{ color: "#666" }}>我是顾客 →</a>
      </p>
    </div>
  );
}
