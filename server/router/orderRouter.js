const router = require("express").Router();
const authUser = require("../middlewares/authUser");
const orderController = require("../controllers/orderController");
const authorizeRole = require("../middlewares/authorizeRole");

router.get("/orders", authUser, orderController.getOrders);
router.post("/orders/razorpay", authUser, orderController.createRazorpayOrder);
router.post("/orders", authUser, orderController.createOrder);
router.post("/orders/razorpay/verify", authUser, orderController.verifyRazorpayPayment);
router.get("/admin/orders", authUser, authorizeRole("admin"), orderController.getAdminOrders);
router.patch("/admin/orders/:orderId/delivery-status", authUser, authorizeRole("admin"), orderController.updateAdminOrderDeliveryStatus);


module.exports = router;