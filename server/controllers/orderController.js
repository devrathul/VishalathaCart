const mongoose = require("mongoose");
const Order = require("../models/order");
const Cart = require("../models/cart");
const Product = require("../models/Product");
const Users = require("../models/Users");
const crypto = require("node:crypto");
const { razorpay, keyId } = require("../config/razorpay");


const createError = (status, message) => {
    const error = new Error(message);
    error.status = status;
    return error;
};

const getOrders = async (req, res) => {
    try {
        const orders = await Order.find({ user: req.user.id })
            .sort({ createdAt: -1 });

        return res.status(200).json({ data: orders });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

const createOrder = async (req, res) => {
    const { source = "cart", items: requestedItems, addressId, paymentMethod = "COD" } = req.body;

    if (!["cart", "buyNow"].includes(source)) {
        return res.status(400).json({ message: "Invalid order source" });
    }

    if (!mongoose.isValidObjectId(addressId)) {
        return res.status(400).json({ message: "Choose a saved shipping address" });
    }

    if (paymentMethod !== "COD") {
        return res.status(400).json({
            message: "Online payment is not available yet. Choose Cash on Delivery."
        });
    }

    const session = await mongoose.startSession();
    let createdOrder;

    try {
        await session.withTransaction(async () => {
            const user = await Users.findById(req.user.id).session(session);
            const address = user?.addresses.id(addressId);

            if (!address) {
                throw createError(400, "The selected saved address was not found");
            }

            let itemsToOrder;

            if (source === "cart") {
                const cart = await Cart.findOne({ user: req.user.id }).session(session);
                itemsToOrder = cart?.items ?? [];
            } else {
                itemsToOrder = requestedItems;
            }

            if (!Array.isArray(itemsToOrder) || itemsToOrder.length === 0) {
                throw createError(400, "There are no items to order");
            }

            const orderItems = [];

            for (const item of itemsToOrder) {
                const productId = item.productId || item.product;
                const quantity = Number(item.quantity);

                if (
                    !mongoose.isValidObjectId(productId) ||
                    !Number.isInteger(quantity) ||
                    quantity < 1
                ) {
                    throw createError(400, "An order item is invalid");
                }

                const product = await Product.findById(productId).session(session);

                if (!product || product.status !== "active") {
                    throw createError(404, "A product in this order is unavailable");
                }

                const stockUpdate = await Product.updateOne(
                    {
                        _id: product._id,
                        status: "active",
                        stock: { $gte: quantity }
                    },
                    { $inc: { stock: -quantity } },
                    { session }
                );

                if (stockUpdate.modifiedCount !== 1) {
                    throw createError(
                        409,
                        `Not enough stock for ${product.name}`
                    );
                }

                orderItems.push({
                    product: product._id,
                    name: product.name,
                    image: product.image,
                    price: product.price,
                    quantity,
                    selectedColor: item.selectedColor || "",
                    selectedVariant: item.selectedVariant || ""
                });
            }

            const shippingAddress = {
                fullName: address.fullName,
                phone: address.phone,
                street: address.street,
                city: address.city,
                state: address.state,
                postalCode: address.postalCode,
                country: address.country
            };

            const totalAmount = orderItems.reduce(
                (total, item) => total + item.price * item.quantity,
                0
            );

            [createdOrder] = await Order.create([{
                user: req.user.id,
                source,
                items: orderItems,
                shippingAddress,
                totalAmount,
                paymentMethod: "COD",
                paymentStatus: "Pending",
                deliveryStatus: "Processing"
            }], { session });

            if (source === "cart") {
                await Cart.findOneAndUpdate(
                    { user: req.user.id },
                    { $set: { items: [] } },
                    { session }
                );
            }
        });

        return res.status(201).json({ data: createdOrder });
    } catch (error) {
        const status = error.status ||
            (["ValidationError", "CastError"].includes(error.name) ? 400 : 500);

        return res.status(status).json({ message: error.message });
    } finally {
        await session.endSession();
    }
};

const createRazorpayOrder = async (req, res) => {
    try {
        const {
            source = "cart",
            items: requestedItems,
            addressId
        } = req.body;

        if (!["cart", "buyNow"].includes(source)) {
            return res.status(400).json({ message: "Invalid order source" });
        }

        if (!mongoose.isValidObjectId(addressId)) {
            return res.status(400).json({ message: "Choose a saved shipping address" });
        }

        const user = await Users.findById(req.user.id);
        const address = user?.addresses.id(addressId);

        if (!address) {
            return res.status(400).json({ message: "The selected saved address was not found" });
        }

        let itemsToOrder;

        if (source === "cart") {
            const cart = await Cart.findOne({ user: req.user.id });
            itemsToOrder = cart?.items ?? [];
        } else {
            itemsToOrder = requestedItems;
        }

        if (!Array.isArray(itemsToOrder) || itemsToOrder.length === 0) {
            return res.status(400).json({ message: "There are no items to order" });
        }

        const orderItems = [];

        for (const item of itemsToOrder) {
            const productId = item.productId || item.product;
            const quantity = Number(item.quantity);

            if (
                !mongoose.isValidObjectId(productId) ||
                !Number.isInteger(quantity) ||
                quantity < 1
            ) {
                return res.status(400).json({ message: "An order item is invalid" });
            }

            const product = await Product.findById(productId);

            if (!product || product.status !== "active") {
                return res.status(404).json({ message: "A product in this order is unavailable" });
            }

            if (product.stock < quantity) {
                return res.status(409).json({ message: `Not enough stock for ${product.name}` });
            }

            orderItems.push({
                product: product._id,
                name: product.name,
                image: product.image,
                price: product.price,
                quantity,
                selectedColor: item.selectedColor || "",
                selectedVariant: item.selectedVariant || ""
            });
        }

        const totalAmount = orderItems.reduce(
            (total, item) => total + item.price * item.quantity,
            0
        );
        const amountInPaise = Math.round(totalAmount * 100);

        if (!Number.isSafeInteger(amountInPaise) || amountInPaise <= 0) {
            return res.status(400).json({ message: "The order amount is invalid" });
        }

        const razorpayOrder = await razorpay.orders.create({
            amount: amountInPaise,
            currency: "INR",
            receipt: `rcpt_${Date.now()}`,
            notes: {
                userId: req.user.id,
                source
            }
        });

        const order = await Order.create({
            user: req.user.id,
            source,
            items: orderItems,
            shippingAddress: {
                fullName: address.fullName,
                phone: address.phone,
                street: address.street,
                city: address.city,
                state: address.state,
                postalCode: address.postalCode,
                country: address.country
            },
            totalAmount,
            paymentMethod: "RAZORPAY",
            paymentStatus: "Pending",
            deliveryStatus: "Processing",
            razorpayOrderId: razorpayOrder.id
        });

        return res.status(201).json({
            data: {
                orderId: order._id,
                razorpayOrderId: razorpayOrder.id,
                amount: razorpayOrder.amount,
                currency: razorpayOrder.currency,
                keyId
            }
        });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

const verifyRazorpayPayment = async (req, res) => {
    const {
        orderId,
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature
    } = req.body;

    if (
        !mongoose.isValidObjectId(orderId) ||
        typeof razorpay_order_id !== "string" ||
        typeof razorpay_payment_id !== "string" ||
        typeof razorpay_signature !== "string" ||
        !/^[a-f0-9]{64}$/i.test(razorpay_signature)
    ) {
        return res.status(400).json({ message: "Invalid payment verification data" });
    }

    let session;
    let order;

    try {
        order = await Order.findOne({
            _id: orderId,
            user: req.user.id,
            razorpayOrderId: razorpay_order_id
        });

        if (!order) {
            return res.status(404).json({ message: "Order not found" });
        }

        if (
            order.paymentStatus === "Paid" &&
            order.razorpayPaymentId === razorpay_payment_id
        ) {
            return res.status(200).json({ data: order });
        }

        if (order.paymentStatus !== "Pending") {
            return res.status(409).json({ message: "This order is not awaiting payment" });
        }

        const expectedSignature = crypto
            .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
            .update(`${razorpay_order_id}|${razorpay_payment_id}`)
            .digest("hex");

        const expectedBuffer = Buffer.from(expectedSignature, "hex");
        const receivedBuffer = Buffer.from(razorpay_signature, "hex");

        if (!crypto.timingSafeEqual(expectedBuffer, receivedBuffer)) {
            return res.status(400).json({ message: "Payment signature is invalid" });
        }

        const payment = await razorpay.payments.fetch(razorpay_payment_id);

        if (
            payment.order_id !== razorpay_order_id ||
            payment.amount !== Math.round(order.totalAmount * 100) ||
            payment.currency !== "INR" ||
            payment.status !== "captured"
        ) {
            return res.status(409).json({
                message: "Razorpay has not confirmed a captured payment for this order"
            });
        }

        session = await mongoose.startSession();
        let verifiedOrder;

        await session.withTransaction(async () => {
            const currentOrder = await Order.findById(order._id).session(session);

            if (
                currentOrder.paymentStatus === "Paid" &&
                currentOrder.razorpayPaymentId === razorpay_payment_id
            ) {
                verifiedOrder = currentOrder;
                return;
            }

            if (currentOrder.paymentStatus !== "Pending") {
                throw createError(409, "This order is not awaiting payment");
            }

            for (const item of currentOrder.items) {
                const stockUpdate = await Product.updateOne(
                    {
                        _id: item.product,
                        status: "active",
                        stock: { $gte: item.quantity }
                    },
                    { $inc: { stock: -item.quantity } },
                    { session }
                );

                if (stockUpdate.modifiedCount !== 1) {
                    const error = createError(409, `Not enough stock for ${item.name}`);
                    error.stockUnavailable = true;
                    throw error;
                }
            }

            currentOrder.paymentStatus = "Paid";
            currentOrder.razorpayPaymentId = razorpay_payment_id;
            await currentOrder.save({ session });

            if (currentOrder.source === "cart") {
                await Cart.findOneAndUpdate(
                    { user: req.user.id },
                    { $set: { items: [] } },
                    { session }
                );
            }

            verifiedOrder = currentOrder;
        });

        return res.status(200).json({ data: verifiedOrder });
    } catch (error) {
        if (error.stockUnavailable) {
            try {
                await razorpay.payments.refund(razorpay_payment_id, {
                    amount: Math.round(order.totalAmount * 100)
                });

                await Order.findByIdAndUpdate(orderId, {
                    paymentStatus: "Refunded",
                    deliveryStatus: "Cancelled",
                    razorpayPaymentId: razorpay_payment_id
                });

                return res.status(409).json({
                    message: "Stock changed after payment. A refund was requested."
                });
            } catch {
                return res.status(502).json({
                    message: `Payment succeeded but automatic refund failed. Contact support with order ID ${orderId}.`
                });
            }
        }

        const status = error.status ||
            (["ValidationError", "CastError"].includes(error.name) ? 400 : 500);

        return res.status(status).json({ message: error.message });
    } finally {
        if (session) {
            await session.endSession();
        }
    }
};

const getAdminOrders = async (req, res) => {
    try {
        const orders = await Order.find()
            .populate("user", "firstname lastname email")
            .sort({ createdAt: -1 })
            .lean();

        return res.status(200).json({
            data: orders.map((order) => ({
                id: order._id.toString(),
                customerId: order.user?._id.toString() ?? "",
                customer: order.user
                    ? {
                        firstname: order.user.firstname,
                        lastname: order.user.lastname,
                        email: order.user.email
                    }
                    : null,
                orderDate: order.createdAt,
                totalAmount: order.totalAmount,
                paymentMethod: order.paymentMethod,
                paymentStatus: order.paymentStatus,
                deliveryStatus: order.deliveryStatus
            }))
        });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

const updateAdminOrderDeliveryStatus = async (req, res) => {
    const { orderId } = req.params;
    const { deliveryStatus } = req.body;
    const allowedStatuses = ["Processing", "Shipped", "Delivered"];

    if (!mongoose.isValidObjectId(orderId)) {
        return res.status(400).json({ message: "Invalid order ID" });
    }

    if (!allowedStatuses.includes(deliveryStatus)) {
        return res.status(400).json({ message: "Invalid delivery status" });
    }

    try {
        const order = await Order.findById(orderId);

        if (!order) {
            return res.status(404).json({ message: "Order not found" });
        }

        if (
            order.paymentMethod === "RAZORPAY" &&
            order.paymentStatus !== "Paid" &&
            ["Shipped", "Delivered"].includes(deliveryStatus)
        ) {
            return res.status(409).json({
                message: "An unpaid Razorpay order cannot be shipped or delivered"
            });
        }

        order.deliveryStatus = deliveryStatus;
        await order.save();

        return res.status(200).json({
            data: {
                id: order._id.toString(),
                deliveryStatus: order.deliveryStatus
            }
        });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getOrders,
    createOrder,
    createRazorpayOrder,
    verifyRazorpayPayment,
    getAdminOrders,
    updateAdminOrderDeliveryStatus
};