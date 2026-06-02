import { useSelector } from "react-redux";
import { useNotification } from "../../hooks/useNotification";
import { NotificationToast } from "./NotificationCenter";

export function NotificationHandler() {
  const notifications = useSelector((state) => state.notifications.items);
  const { removeNotification } = useNotification();

  // Show only the most recent notification (toast) to avoid spam
  const activeNotif = notifications.length > 0 ? notifications[0] : null;

  return (
    <>
      {activeNotif && (
        <NotificationToast
          key={activeNotif.id}
          notification={activeNotif}
          onClose={() => removeNotification(activeNotif.id)}
        />
      )}
    </>
  );
}
