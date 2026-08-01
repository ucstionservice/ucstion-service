import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";

export default function Post() {
  const router = useRouter();
  const [categories, setCategories] = useState([]);
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [address, setAddress] = useState("");
  const [budget, setBudget] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch("/api/categories")
      .then((r) => r.json())
      .then((cats) => {
        setCategories(cats);
        if (router.query.category) setCategory(router.query.category);
        else if (cats[0]) setCategory(cats[0]._id);
      });
  }, [router.query.category]);

  async function submit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ category, description, address, budget }),
    });
    const data = await res.json();
    setSubmitting(false);
    if (!res.ok) {
      setError(data.error || "出错了");
      return;
    }
    router.push(`/orders/${data._id}`);
  }

  return (
    <div className="container">
      <Link href="/" style={{ fontSize: 13, color: "#666", display: "inline-block", marginBottom: 12 }}>← 返回首页</Link>
      <h2 style={{ marginTop: 0 }}>发布需求</h2>
      <form onSubmit={submit}>
        {error && <p className="error">{error}</p>}
        <div className="field">
          <label>服务类目</label>
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>
                {c.icon} {c.name}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label>说明一下你的需求</label>
          <textarea rows={4} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="例如：厨房冷气不制冷，希望本周内上门检查" required />
        </div>
        <div className="field">
          <label>地址</label>
          <input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="小区/门牌" required />
        </div>
        <div className="field">
          <label>预算参考（可选）</label>
          <input value={budget} onChange={(e) => setBudget(e.target.value)} placeholder="例如 RM200-300" />
        </div>
        <button type="submit" style={{ width: "100%" }} disabled={submitting}>
          {submitting ? "发布中..." : "发布需求"}
        </button>
      </form>
    </div>
  );
}
