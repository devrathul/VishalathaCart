import { axiosInstance } from "../api/axiosInstance";

export const fetchOrders = async () => {
    try {
        const response = await axiosInstance.get("/api/orders");
        return response.data;
    } catch (error) {
        throw error.response?.data ?? { message: error.message };
    }
};

export const placeOrder = async (orderData) => {
    try {
        const response = await axiosInstance.post("/api/orders", orderData);
        return response.data;
    } catch (error) {
        throw error.response?.data ?? { message: error.message };
    }
};

export const createRazorpayOrder = async (orderData) => {
    try {
        const response = await axiosInstance.post(
            "/api/orders/razorpay",
            orderData
        );
        return response.data;
    } catch (error) {
        throw error.response?.data ?? { message: error.message };
    }
};

export const verifyRazorpayPayment = async (paymentData) => {
    try {
        const response = await axiosInstance.post(
            "/api/orders/razorpay/verify",
            paymentData
        );
        return response.data;
    } catch (error) {
        throw error.response?.data ?? { message: error.message };
    }
};