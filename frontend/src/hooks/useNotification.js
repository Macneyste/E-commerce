import { useDispatch, useSelector } from "react-redux";
import { addNotification, markAsRead, markAllAsRead, removeNotification, clearNotifications } from "../store/slices/notificationSlice";

export const useNotification = () => {
  const dispatch = useDispatch();
  const notifications = useSelector((state) => state.notifications);

  const notify = (title, message, type = "info", action = null) => {
    dispatch(addNotification({ title, message, type, action }));
  };

  const notifyDiscount = (productName, discount, productId) => {
    notify(
      "🎉 Special Discount!",
      `${productName} is now ${discount}% off!`,
      "discount",
      { type: "view_product", productId }
    );
  };

  const notifySuccess = (message) => {
    notify("✅ Success", message, "success");
  };

  const notifyError = (message) => {
    notify("❌ Error", message, "error");
  };

  const notifyWarning = (message) => {
    notify("⚠️ Warning", message, "warning");
  };

  const notifyInfo = (message) => {
    notify("ℹ️ Info", message, "info");
  };

  return {
    items: notifications.items,
    unreadCount: notifications.unreadCount,
    notify,
    notifyDiscount,
    notifySuccess,
    notifyError,
    notifyWarning,
    notifyInfo,
    markAsRead: (id) => dispatch(markAsRead(id)),
    markAllAsRead: () => dispatch(markAllAsRead()),
    removeNotification: (id) => dispatch(removeNotification(id)),
    clearNotifications: () => dispatch(clearNotifications())
  };
};
