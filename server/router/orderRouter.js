const router = require("express").Router();
const authUser = require("../middlewares/authUser");
const orderController = require("../controllers/orderController");

router.get("/orders", authUser, orderController.getOrders);
router.post("/orders/razorpay", authUser, orderController.createRazorpayOrder);
router.post("/orders", authUser, orderController.createOrder);
router.post("/orders/razorpay/verify", authUser, orderController.verifyRazorpayPayment);

module.exports = router;