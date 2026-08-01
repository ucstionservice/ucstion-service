import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import Header from "../components/Header";

export default function Home() {
  const [categories, setCategories] = useState([]);
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    const [catRes, meRes] = await Promise.all([fetch("/api/categories"), fetch("/api/me")]);
    setCategories(await catRes.json());
    const me = meRes.ok ? await meRes.json() : null;
    setUser(me);
    if (me && me.role === "customer") {
      const oRes = await fetch("/api/orders");
      setOrders(await oRes.json());
    }
    setLoading(false);
  }

  return (
    <div className="container">
      <Header user={user} />

      <p style={{ fontSize: 13, color: "#666", marginBottom: 8 }}>选择服务类目</p>
      {loading && <p style={{ fontSize: 13, color: "#999" }}>加载中...</p>}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, marginBottom: 24 }}>
        {categories.map((c) => (
          <div
            key={c._id}
            className="card"
            style={{ textAlign: "center", cursor: "pointer", padding: 12, margin: 0 }}
            onClick={() => router.push(user ? `/post?category=${c._id}` : "/login")}
          >
            <div style={{ fontSize: 22 }}>{c.icon}</div>
            <div style={{ fontSize: 12, marginTop: 4 }}>{c.name}</div>
          </div>
        ))}
      </div>

      {user?.role === "customer" && (
        <>
          <p style={{ fontSize: 13, color: "#666", marginBottom: 8 }}>我的需求</p>
          {orders.length === 0 && <p style={{ fontSize: 13, color: "#999" }}>还没有发布过需求，点上面的类目试试</p>}
          {orders.map((o) => (
            <Link href={`/orders/${o._id}`} key={o._id}>
              <div className="card">
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ fontWeight: 500 }}>
                    {o.category?.icon} {o.category?.name}
                  </span>
                  <span className="tag">{statusLabel(o.status)}</span>
                </div>
                <p style={{ fontSize: 13, color: "#666", margin: "6px 0 0" }}>{o.description}</p>
              </div>
            </Link>
          ))}
        </>
      )}

      {user?.role === "merchant" && (
        <div className="card">
          <p style={{ margin: 0, fontSize: 13, color: "#666" }}>
            你当前登录的是商家账号，
            <Link href="/merchant" style={{ fontWeight: 500, color: "#1a1a1a" }}>去商家工作台 →</Link>
          </p>
        </div>
      )}
    </div>
  );
}

function statusLabel(status) {
  const map = { open: "配对中", confirmed: "已选定商家", completed: "待评价", reviewed: "已完成", cancelled: "已取消" };
  return map[status] || status;
}
