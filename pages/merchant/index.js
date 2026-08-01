import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import Header from "../../components/Header";
import { LEVEL_LABEL } from "../../lib/level";

export default function MerchantHome() {
  const [orders, setOrders] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    const meRes = await fetch("/api/me");
    const u = meRes.ok ? await meRes.json() : null;
    if (!u || u.role !== "merchant") {
      router.push("/merchant/login");
      return;
    }
    setUser(u);
    const oRes = await fetch("/api/orders");
    setOrders(await oRes.json());
    setLoading(false);
  }

  if (!user) return <div className="container">加载中...</div>;

  return (
    <div className="container">
      <Header user={user} title="商家工作台" />

      <div className="card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <div className="stars">★ {user.rating?.average?.toFixed?.(1) || 5} ({user.rating?.count || 0}单评价)</div>
          <span className={`level-badge level-${user.level}`} style={{ marginTop: 6, display: "inline-block" }}>
            {LEVEL_LABEL[user.level]}商家
          </span>
        </div>
      </div>

      <p style={{ fontSize: 13, color: "#666", marginBottom: 8 }}>今日新需求（{orders.length}）</p>
      {loading && <p style={{ fontSize: 13, color: "#999" }}>加载中...</p>}
      {!loading && orders.length === 0 && <p style={{ fontSize: 13, color: "#999" }}>暂时没有匹配的需求，晚点再来看看</p>}
      {orders.map((o) => (
        <Link href={`/orders/${o._id}`} key={o._id}>
          <div className="card">
            <div style={{ fontWeight: 500 }}>
              {o.category?.icon} {o.category?.name}
            </div>
            <p style={{ fontSize: 13, color: "#666", margin: "6px 0" }}>{o.description}</p>
            <p style={{ fontSize: 12, color: "#999", margin: 0 }}>{o.address} {o.budget && `· 预算 ${o.budget}`}</p>
          </div>
        </Link>
      ))}
    </div>
  );
}
