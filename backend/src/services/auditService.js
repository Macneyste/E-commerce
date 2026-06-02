export const logSecurityEvent = (event, user, ip, details = {}) => {
  const payload = {
    event,
    userId: user?._id || null,
    email: user?.email || null,
    ip,
    timestamp: new Date().toISOString(),
    details
  };
  // eslint-disable-next-line no-console
  console.info("[AUDIT]", JSON.stringify(payload));
};
