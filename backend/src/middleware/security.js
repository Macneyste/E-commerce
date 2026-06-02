import helmet from "helmet";
import mongoSanitize from "express-mongo-sanitize";
import xss from "xss-clean";
import hpp from "hpp";

export const securityMiddleware = [
  helmet({
    contentSecurityPolicy: false
  }),
  mongoSanitize(),
  xss(),
  hpp()
];
