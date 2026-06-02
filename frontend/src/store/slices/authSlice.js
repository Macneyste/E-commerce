import { createSlice } from "@reduxjs/toolkit";

const STORAGE_KEY = "ecommerce-auth-user";

const loadStoredUser = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

const persistUser = (user) => {
  try {
    if (user) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
      return;
    }
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
};

const storedUser = loadStoredUser();

const authSlice = createSlice({
  name: "auth",
  initialState: {
    user: storedUser,
    isAuthenticated: Boolean(storedUser),
    loading: false,
    error: null,
    initialized: false
  },
  reducers: {
    authHydrationStarted: (state) => {
      state.loading = true;
    },
    authHydrationCompleted: (state, action) => {
      state.loading = false;
      state.error = null;
      state.initialized = true;
      state.user = action.payload;
      state.isAuthenticated = Boolean(action.payload);
      persistUser(action.payload);
    },
    loginStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    loginSuccess: (state, action) => {
      state.loading = false;
      state.user = action.payload;
      state.isAuthenticated = true;
      state.initialized = true;
      persistUser(action.payload);
    },
    loginFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
      state.initialized = true;
    },
    clearAuthError: (state) => {
      state.error = null;
    },
    updateAuthUser: (state, action) => {
      state.user = action.payload;
      state.isAuthenticated = Boolean(action.payload);
      persistUser(action.payload);
    },
    logout: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      state.loading = false;
      state.error = null;
      state.initialized = true;
      persistUser(null);
    }
  }
});

export const {
  authHydrationStarted,
  authHydrationCompleted,
  loginStart,
  loginSuccess,
  loginFailure,
  clearAuthError,
  updateAuthUser,
  logout
} = authSlice.actions;
export default authSlice.reducer;
