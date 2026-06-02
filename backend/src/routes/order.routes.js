import { Router } from "express";
import { createOrder, getAllOrders, getMyOrders, getOrderById, stripeWebhook, updateOrderStatus } from "../controllers/orderController.js";
import { authorize, protect } from "../middleware/auth.js";

const router = Router();

router.post("/webhooks/stripe", stripeWebhook);
router.use(protect);
router.post("/", createOrder);
router.get("/", getMyOrders);
router.get("/all", authorize("admin"), getAllOrders);
router.get("/:id", getOrderById);
router.patch("/:id/status", authorize("admin"), updateOrderStatus);

export default router;
