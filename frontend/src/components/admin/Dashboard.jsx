import { OrdersIcon, PackageIcon, RevenueIcon, UsersIcon } from "../common/Icons";

export function Dashboard({ metrics }) {
  const revenue = Number(metrics.revenue || 0).toFixed(2);

  return (
    <section>
      <h2>Overview</h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12 }}>
        <MetricCard
          title="Users"
          value={metrics.users}
          caption={`${metrics.activeUsers} active, ${metrics.suspendedUsers} suspended`}
          icon={<UsersIcon />}
        />
        <MetricCard
          title="Products"
          value={metrics.products}
          caption="Active catalog items"
          icon={<PackageIcon />}
        />
        <MetricCard
          title="Orders"
          value={metrics.orders}
          caption={`${metrics.adminUsers} admin accounts`}
          icon={<OrdersIcon />}
        />
        <MetricCard title="Revenue" value={`$${revenue}`} caption="Total processed order value" icon={<RevenueIcon />} />
      </div>
    </section>
  );
}

function MetricCard({ title, value, icon, caption }) {
  return (
    <article style={{ padding: 14, border: "1px solid var(--gray-200)", borderRadius: 12, background: "var(--surface)" }}>
      <p style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
        {icon}
        <span>{title}</span>
      </p>
      <h3 style={{ margin: "6px 0" }}>{value}</h3>
      {caption ? <p style={{ margin: 0, color: "var(--text-secondary)", fontSize: 13 }}>{caption}</p> : null}
    </article>
  );
}
