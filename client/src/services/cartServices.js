import { axiosInstance } from "../api/axiosInstance";

export const fetchCart = async () => {
    try{
        const response = await axiosInstance.get("/api/cart");
        return response.data;
    }catch(error){
        throw error.response?.data ?? { message: error.message };
    }
}

export const addCartItem = async (item) => {
    try {
        const response = await axiosInstance.post("/api/cart", item);
        return response.data;
    } catch (error) {
        throw error.response?.data ?? { message: error.message };
    }
};

export const updateCartItem = async ({ itemId, quantity }) => {
    try {
        const response = await axiosInstance.put(
            `/api/cart/items/${itemId}`,
            { quantity }
        );
        return response.data;
    } catch (error) {
        throw error.response?.data ?? { message: error.message };
    }
};

export const removeCartItem = async (itemId) => {
    try {
        const response = await axiosInstance.delete(
            `/api/cart/items/${itemId}`
        );
        return response.data;
    } catch (error) {
        throw error.response?.data ?? { message: error.message };
    }
};

export const clearCart = async () => {
    try {
        const response = await axiosInstance.delete("/api/cart");
        return response.data;
    } catch (error) {
        throw error.response?.data ?? { message: error.message };
    }
};