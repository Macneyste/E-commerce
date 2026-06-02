import { Bell, X } from "lucide-react";
import { useState } from "react";
import { useNotification } from "../../hooks/useNotification";
import { NotificationList } from "./NotificationCenter";

export function NotificationBell() {
  const { items, unreadCount, markAsRead, removeNotification, clearNotifications, markAllAsRead } = useNotification();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div style={{ position: "relative" }}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        style={{
          position: "relative",
          background: "transparent",
          border: "none",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 8,
          color: "var(--text)"
        }}
        aria-label={`Notifications ${unreadCount > 0 ? `(${unreadCount} unread)` : ""}`}
      >
        <Bell size={20} />
        {unreadCount > 0 && (
          <span
            style={{
              position: "absolute",
              top: 0,
              right: 0,
              minWidth: 18,
              height: 18,
              padding: "0 4px",
              borderRadius: 999,
              background: "#ef4444",
              color: "#fff",
              fontSize: 10,
              fontWeight: 700,
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            }}
          >
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 999
          }}
          onClick={() => setIsOpen(false)}
        />
      )}

      {isOpen && (
        <div
          style={{
            position: "absolute",
            top: "100%",
            right: 0,
            marginTop: 8,
            minWidth: 320,
            maxWidth: 400,
            maxHeight: 500,
            borderRadius: 12,
            border: "1px solid var(--gray-200)",
            background: "var(--surface)",
            boxShadow: "0 10px 30px rgba(0,0,0,0.15)",
            zIndex: 1000,
            overflow: "hidden",
            display: "flex",
            flexDirection: "column"
          }}
        >
          {/* Header */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              padding: "12px 16px",
              borderBottom: "1px solid var(--gray-200)"
            }}
          >
            <h3 style={{ margin: 0, fontSize: 14, fontWeight: 700 }}>Notifications</h3>
            <div style={{ display: "flex", gap: 6 }}>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={() => markAllAsRead()}
                  style={{
                    fontSize: 11,
                    background: "transparent",
                    border: "none",
                    color: "var(--primary)",
                    cursor: "pointer",
                    fontWeight: 600
                  }}
                >
                  Mark all read
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  padding: 0,
                  display: "flex",
                  alignItems: "center",
                  color: "var(--text-secondary)"
                }}
              >
                <X size={14} />
              </button>
            </div>
          </div>

          {/* Notification List */}
          <div style={{ overflowY: "auto", flex: 1 }}>
            {items.length === 0 ? (
              <div style={{ padding: "20px", textAlign: "center", color: "var(--text-secondary)" }}>
                No notifications yet
              </div>
            ) : (
              <NotificationList
                notifications={items}
                onMarkAsRead={markAsRead}
                onRemove={removeNotification}
              />
            )}
          </div>

          {/* Footer */}
          {items.length > 0 && (
            <div
              style={{
                padding: "12px 16px",
                borderTop: "1px solid var(--gray-200)",
                textAlign: "center"
              }}
            >
              <button
                type="button"
                onClick={() => {
                  clearNotifications();
                  setIsOpen(false);
                }}
                style={{
                  fontSize: 11,
                  background: "transparent",
                  border: "none",
                  color: "#ef4444",
                  cursor: "pointer",
                  fontWeight: 600
                }}
              >
                Clear all
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
