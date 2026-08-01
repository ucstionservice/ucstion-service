import Link from "next/link";
import { useRouter } from "next/router";
import { LEVEL_LABEL } from "../lib/level";

export default function Header({ user, title = "US 优选服务" }) {
  const router = useRouter();

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.reload();
  }

  return (
    <div className="header">
      <h2 style={{ margin: 0 }}>{title}</h2>
      {user ? (
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {user.role === "merchant" && (
            <span className={`level-badge level-${user.level}`}>{LEVEL_LABEL[user.level]}</span>
          )}
          <span style={{ fontSize: 13, color: "#666" }}>
            {user.role === "merchant" ? user.companyName || "商家" : user.name || user.phone}
          </span>
          <button className="secondary" style={{ fontSize: 12, padding: "4px 10px" }} onClick={logout}>
            登出
          </button>
        </div>
      ) : (
        <div style={{ display: "flex", gap: 6 }}>
          <Link href="/login">
            <button className="secondary" style={{ fontSize: 13 }}>顾客登录</button>
          </Link>
          <Link href="/merchant/login">
            <button className="secondary" style={{ fontSize: 13 }}>商家登录</button>
          </Link>
        </div>
      )}
    </div>
  );
}
