import { createSlice } from "@reduxjs/toolkit";

const notificationSlice = createSlice({
  name: "notifications",
  initialState: {
    items: [],
    unreadCount: 0
  },
  reducers: {
    addNotification: (state, action) => {
      const id = Date.now().toString();
      const notification = {
        id,
        timestamp: new Date().toISOString(),
        read: false,
        ...action.payload
      };
      state.items.unshift(notification);
      state.unreadCount += 1;
    },
    markAsRead: (state, action) => {
      const notif = state.items.find((n) => n.id === action.payload);
      if (notif && !notif.read) {
        notif.read = true;
        state.unreadCount = Math.max(0, state.unreadCount - 1);
      }
    },
    markAllAsRead: (state) => {
      state.items.forEach((n) => { n.read = true; });
      state.unreadCount = 0;
    },
    removeNotification: (state, action) => {
      const notif = state.items.find((n) => n.id === action.payload);
      if (notif && !notif.read) state.unreadCount = Math.max(0, state.unreadCount - 1);
      state.items = state.items.filter((n) => n.id !== action.payload);
    },
    clearNotifications: (state) => {
      state.items = [];
      state.unreadCount = 0;
    }
  }
});

export const { addNotification, markAsRead, markAllAsRead, removeNotification, clearNotifications } = notificationSlice.actions;
export default notificationSlice.reducer;
