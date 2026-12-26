const mongoose = require("mongoose");

const orderItemSchema = new mongoose.Schema({
    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
        required: true
    },
    name: { type: String, required: true, trim: true },
    image: { type: String, default: "" },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    selectedColor: { type: String, default: "" },
    selectedVariant: { type: String, default: "" }
});

const shippingAddressSchema = new mongoose.Schema({
    fullName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    street: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    postalCode: { type: String, required: true, trim: true },
    country: { type: String, required: true, trim: true }
});

const orderSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "users",
        required: true
    },
    items: {
        type: [orderItemSchema],
        required: true
    },
    shippingAddress: {
        type: shippingAddressSchema,
        required: true
    },
    totalAmount: {
        type: Number,
        required: true,
        min: 0
    },source: {
        type: String,
        enum: ["cart", "buyNow"],
        required: true,
        default: "cart"
    },
    paymentMethod: {
        type: String,
        enum: ["COD", "RAZORPAY"],
        default: "COD"
    },
    paymentStatus: {
        type: String,
        enum: ["Pending", "Paid", "Failed", "Refunded"],
        default: "Pending"
    },
    deliveryStatus: {
        type: String,
        enum: ["Processing", "Shipped", "Delivered", "Cancelled"],
        default: "Processing"
    },
    razorpayOrderId: { type: String, default: "" },
    razorpayPaymentId: { type: String, default: "" }
}, { timestamps: true });

module.exports = mongoose.model("Order", orderSchema);