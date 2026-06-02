# Deployment Security Checklist

- Run dependency scanning (`npm audit`) in both `backend` and `frontend`.
- Use strong production values for JWT and DB secrets.
- Enforce HTTPS and secure cookie flags in production.
- Restrict CORS to exact frontend origin.
- Enable centralized audit logging (`backend/src/services/auditService.js`).
- Add WAF and rate-limit monitoring for auth and checkout endpoints.
- Validate backups and test restore process before release.
