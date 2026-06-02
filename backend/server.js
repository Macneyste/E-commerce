import dotenv from "dotenv";
import { app } from "./src/app.js";
import { connectDatabase } from "./src/config/database.js";

dotenv.config();

const port = Number(process.env.PORT || 5000);

connectDatabase(process.env.MONGODB_URI)
  .then(() => {
    app.listen(port, () => {
      // eslint-disable-next-line no-console
      console.log(`API running on port ${port}`);
    });
  })
  .catch((error) => {
    // eslint-disable-next-line no-console
    console.error("Database connection failed:", error.message);
    process.exit(1);
  });
