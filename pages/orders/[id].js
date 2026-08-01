import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import Header from "../../components/Header";
import { LEVEL_LABEL } from "../../lib/level";

export default function OrderDetail() {
  const router = useRouter();
  const { id } = router.query;
  const [order, setOrder] = useState(null);
  const [user, setUser] = useState(null);
  const [quotes, setQuotes] = useState([]);
  const [price, setPrice] = useState("");
  const [message, setMessage] = useState("");
  const [finalAmount, setFinalAmount] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [myQuoted, setMyQuoted] = useState(false);
  const [reviewed, setReviewed] = useState(false);

  useEffect(() => {
    if (!id) return;
    load();
  }, [id]);

  async function load() {
    const meRes = await fetch("/api/me");
    const me = meRes.ok ? await meRes.json() : null;
    setUser(me);

    const orderRes = await fetch(`/api/orders/${id}`);
    const orderData = await orderRes.json();
    setOrder(orderData);

    if (me?.role === "customer") {
      const qRes = await fetch(`/api/orders/${id}/quotes`);
      if (qRes.ok) setQuotes(await qRes.json());
    }
  }

  async function submitQuote(e) {
    e.preventDefault();
    setError("");
    const res = await fetch(`/api/orders/${id}/quotes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ price: Number(price), message }),
    });
    const data = await res.json();
    if (!res.ok) return setError(data.error || "出错了");
    setMyQuoted(true);
  }

  async function selectQuote(quoteId) {
    await fetch(`/api/orders/${id}/select`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ quoteId }),
    });
    load();
  }

  async function markComplete(e) {
    e.preventDefault();
    setError("");
    const res = await fetch(`/api/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ finalAmount: Number(finalAmount) }),
    });
    const data = await res.json();
    if (!res.ok) return setError(data.error || "出错了");
    load();
  }

  async function submitReview(e) {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId: id, rating, comment }),
    });
    const data = await res.json();
    if (!res.ok) return setError(data.error || "出错了");
    setReviewed(true);
    load();
  }

  if (!order) return <div className="container">加载中...</div>;

  return (
    <div className="container">
      <Header user={user} title={user?.role === "merchant" ? "商家工作台" : "US 优选服务"} />
      <Link href={user?.role === "merchant" ? "/merchant" : "/"} style={{ fontSize: 13, color: "#666", display: "inline-block", marginBottom: 12 }}>
        ← 返回{user?.role === "merchant" ? "工作台" : "首页"}
      </Link>
      <h2 style={{ marginTop: 0 }}>
        {order.category?.icon} {order.category?.name}
      </h2>
      <div className="card">
        <p style={{ margin: "0 0 6px" }}>{order.description}</p>
        <p style={{ fontSize: 13, color: "#666", margin: 0 }}>{order.address}</p>
        {order.budget && <p style={{ fontSize: 13, color: "#666", margin: "4px 0 0" }}>预算参考：{order.budget}</p>}
        <span className="tag" style={{ marginTop: 8, display: "inline-block" }}>{statusLabel(order.status)}</span>
      </div>

      {error && <p className="error">{error}</p>}

      {/* 商家：提交报价 */}
      {user?.role === "merchant" && order.status === "open" && !myQuoted && (
        <form onSubmit={submitQuote} className="card">
          <div className="field">
            <label>你的报价 (RM)</label>
            <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} required />
          </div>
          <div className="field">
            <label>留言（可选）</label>
            <textarea rows={2} value={message} onChange={(e) => setMessage(e.target.value)} />
          </div>
          <button type="submit" style={{ width: "100%" }}>提交报价</button>
        </form>
      )}
      {myQuoted && <div className="card">报价已提交，等待顾客选择</div>}

      {/* 顾客：查看报价并选择 */}
      {user?.role === "customer" && order.status === "open" && (
        <>
          <p style={{ fontSize: 13, color: "#666" }}>收到的报价（{quotes.length}）</p>
          {quotes.length === 0 && <p style={{ fontSize: 13, color: "#999" }}>还没有商家报价，请耐心等待</p>}
          {quotes.map((q) => (
            <div key={q._id} className="card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ fontWeight: 500 }}>{q.merchant?.companyName || "商家"}</span>
                  <span className={`level-badge level-${q.merchant?.level}`}>{LEVEL_LABEL[q.merchant?.level]}</span>
                </div>
                <div className="stars" style={{ marginTop: 4 }}>★ {q.merchant?.rating?.average?.toFixed?.(1) || 5}</div>
                {q.message && <div style={{ fontSize: 12, color: "#666", marginTop: 4 }}>{q.message}</div>}
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontWeight: 500 }}>RM{q.price}</div>
                <button className="secondary" style={{ marginTop: 4, fontSize: 12, padding: "4px 10px" }} onClick={() => selectQuote(q._id)}>
                  选择
                </button>
              </div>
            </div>
          ))}
        </>
      )}

      {/* 顾客：标记完成 */}
      {user?.role === "customer" && order.status === "confirmed" && (
        <div className="card">
          <p>已选定商家：{order.selectedMerchant?.companyName}</p>
          <form onSubmit={markComplete}>
            <div className="field">
              <label>服务完成后填写实际成交金额</label>
              <input type="number" value={finalAmount} onChange={(e) => setFinalAmount(e.target.value)} required />
            </div>
            <button type="submit" style={{ width: "100%" }}>确认完成</button>
          </form>
        </div>
      )}

      {/* 顾客：评价 */}
      {user?.role === "customer" && order.status === "completed" && !reviewed && (
        <form onSubmit={submitReview} className="card">
          <p style={{ margin: "0 0 8px", fontWeight: 500 }}>成交金额 RM{order.finalAmount} · 给这次服务打个分</p>
          <div className="field">
            <label>评分</label>
            <div style={{ display: "flex", gap: 6 }}>
              {[1, 2, 3, 4, 5].map((n) => (
                <span
                  key={n}
                  onClick={() => setRating(n)}
                  style={{ fontSize: 24, cursor: "pointer", color: n <= rating ? "#f39c12" : "#ddd" }}
                >
                  ★
                </span>
              ))}
            </div>
          </div>
          <div className="field">
            <label>说两句（可选）</label>
            <textarea rows={3} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="服务怎么样？" />
          </div>
          <button type="submit" style={{ width: "100%" }}>提交评价</button>
        </form>
      )}

      {(order.status === "reviewed" || reviewed) && (
        <div className="card">已完成 · 成交金额 RM{order.finalAmount} · 感谢你的评价</div>
      )}
    </div>
  );
}

function statusLabel(status) {
  const map = { open: "配对中", confirmed: "已选定商家", completed: "待评价", reviewed: "已完成", cancelled: "已取消" };
  return map[status] || status;
}
