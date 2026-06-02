import { Router } from "express";
import { dashboardStats, deleteUser, listUsers, seedTemplateProducts, updateUser } from "../controllers/adminController.js";
import { authorize, protect } from "../middleware/auth.js";

const router = Router();
router.use(protect, authorize("admin"));

router.get("/dashboard", dashboardStats);
router.get("/users", listUsers);
router.patch("/users/:userId", updateUser);
router.delete("/users/:userId", deleteUser);
router.post("/products/seed-templates", seedTemplateProducts);

export default router;
