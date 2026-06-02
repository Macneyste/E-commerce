import { useEffect, useState } from "react";
import { apiClient } from "../../store/api/apiSlice";

const selectStyle = {
  border: "1px solid var(--gray-300)",
  borderRadius: 8,
  padding: "6px 8px",
  background: "var(--bg)",
  color: "var(--text)",
  fontSize: 13
};

export function OrderManager() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [savingOrderId, setSavingOrderId] = useState("");

  const loadOrders = async () => {
    try {
      setLoading(true);
      const data = await apiClient.getAllOrders();
      setOrders(data || []);
    } catch (error) {
      setMessage(error?.response?.data?.message || "Failed to load orders.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleUpdateStatus = async (orderId, payload) => {
    try {
      setSavingOrderId(orderId);
      setMessage("");
      const updatedOrder = await apiClient.updateOrderStatus(orderId, payload);
      setOrders((current) => current.map((o) => (o._id === orderId ? updatedOrder : o)));
      setMessage("Order updated.");
    } catch (error) {
      setMessage(error?.response?.data?.message || "Failed to update order.");
    } finally {
      setSavingOrderId("");
    }
  };

  return (
    <section style={{ display: "grid", gap: 14 }}>
      <h3>Orders Management</h3>
      {message && <p style={{ color: "var(--primary)" }}>{message}</p>}
      {loading ? <p>Loading orders...</p> : null}
      
      {!loading && orders.length === 0 ? <p>No orders found.</p> : null}
      
      {!loading && orders.length > 0 ? (
        <div style={{ display: "grid", gap: 12 }}>
          {orders.map((order) => (
            <article key={order._id} style={{ border: "1px solid var(--gray-200)", padding: 14, borderRadius: 12, background: "var(--surface)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
                <div>
                  <strong>{order.orderNumber}</strong> - ${order.total.toFixed(2)}
                  <p style={{ margin: "4px 0", fontSize: 13, color: "var(--text-secondary)" }}>
                    User: {order.user?.name} ({order.user?.email})
                  </p>
                </div>
                
                <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
                  <label style={{ display: "flex", flexDirection: "column", fontSize: 12 }}>
                    Payment
                    <select 
                      value={order.paymentStatus} 
                      style={selectStyle} 
                      disabled={savingOrderId === order._id}
                      onChange={(e) => handleUpdateStatus(order._id, { paymentStatus: e.target.value })}
                    >
                      <option value="pending">Pending</option>
                      <option value="paid">Paid</option>
                      <option value="failed">Failed</option>
                    </select>
                  </label>

                  <label style={{ display: "flex", flexDirection: "column", fontSize: 12 }}>
                    Status
                    <select 
                      value={order.orderStatus} 
                      style={selectStyle}
                      disabled={savingOrderId === order._id}
                      onChange={(e) => handleUpdateStatus(order._id, { orderStatus: e.target.value })}
                    >
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="processing">Processing</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </label>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : null}
    </section>
  );
}
