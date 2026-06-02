import { useState, useEffect } from "react";
import { X } from "lucide-react";

export function NotificationCenter() {
  // This is a placeholder - actual notifications come from Redux
  return null;
}

export function NotificationToast({ notification, onClose }) {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
      setTimeout(onClose, 300);
    }, 5000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const bgColor = {
    success: "#16a34a",
    error: "#dc2626",
    warning: "#f59e0b",
    info: "#3b82f6",
    discount: "#ec4899"
  }[notification.type] || "#3b82f6";

  const bgLight = {
    success: "#16a34a22",
    error: "#dc262622",
    warning: "#f59e0b22",
    info: "#3b82f622",
    discount: "#ec489922"
  }[notification.type] || "#3b82f622";

  return (
    <div
      style={{
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? "translateY(0)" : "translateY(-10px)",
        transition: "all 0.3s ease",
        position: "fixed",
        top: 16,
        right: 16,
        minWidth: 320,
        maxWidth: 400,
        padding: "16px",
        borderRadius: 12,
        background: bgLight,
        border: `1px solid ${bgColor}44`,
        color: bgColor,
        fontWeight: 600,
        fontSize: 14,
        boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
        zIndex: 9999,
        display: "flex",
        flexDirection: "column",
        gap: 8
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 8 }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: 15 }}>{notification.title}</div>
          <div style={{ fontWeight: 400, color: bgColor, opacity: 0.8, fontSize: 13, marginTop: 4 }}>
            {notification.message}
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            setIsVisible(false);
            setTimeout(onClose, 300);
          }}
          style={{
            background: "none",
            border: "none",
            color: bgColor,
            cursor: "pointer",
            padding: 0,
            display: "flex",
            alignItems: "center"
          }}
        >
          <X size={16} />
        </button>
      </div>
      {notification.action && (
        <button
          type="button"
          onClick={() => {
            // Action handler will be implemented by the component using this
            onClose();
          }}
          style={{
            background: bgColor,
            color: "#fff",
            border: "none",
            borderRadius: 6,
            padding: "6px 12px",
            cursor: "pointer",
            fontWeight: 600,
            fontSize: 12,
            alignSelf: "flex-start"
          }}
        >
          View Product
        </button>
      )}
    </div>
  );
}

export function NotificationList({ notifications, onMarkAsRead, onRemove }) {
  if (!notifications || notifications.length === 0) {
    return (
      <div style={{ padding: "20px", textAlign: "center", color: "var(--text-secondary)" }}>
        No notifications yet
      </div>
    );
  }

  return (
    <div style={{ display: "grid", gap: 8 }}>
      {notifications.map((notif) => (
        <div
          key={notif.id}
          style={{
            padding: "12px 16px",
            borderRadius: 8,
            border: "1px solid var(--gray-200)",
            background: notif.read ? "transparent" : "var(--bg)",
            cursor: "pointer",
            transition: "all 0.2s ease",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 12
          }}
          onClick={() => onMarkAsRead?.(notif.id)}
        >
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 600, fontSize: 13 }}>{notif.title}</div>
            <div style={{ fontSize: 12, color: "var(--text-secondary)", marginTop: 4 }}>
              {notif.message}
            </div>
            <div style={{ fontSize: 11, color: "var(--text-secondary)", marginTop: 6 }}>
              {new Date(notif.timestamp).toLocaleDateString()} at {new Date(notif.timestamp).toLocaleTimeString()}
            </div>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onRemove?.(notif.id);
            }}
            style={{
              background: "none",
              border: "none",
              color: "var(--text-secondary)",
              cursor: "pointer",
              padding: 4,
              display: "flex",
              alignItems: "center"
            }}
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
