import { axiosInstance } from "../api/axiosInstance";


export const registerUser = async (userData) => {
    try {
        const response = await axiosInstance.post('/api/auth/register', userData);
        return response.data;
    } catch (error) {
        throw error.response?.data ?? { message: error.message };
    }
};

export const checkUserExists = async (identifier) => {
    try {
        const response = await axiosInstance.post('/api/auth/isuser', { identifier });
        return response.data;
    } catch (error) {
        throw error.response?.data ?? { message: error.message };
    }
}

export const loginUser = async (credentials) => {
    try {
        const response = await axiosInstance.post('/api/auth/login', credentials);
        return response.data;
    } catch (error) {
        throw error.response?.data ?? { message: error.message };
    }
};

export const logoutUser = async () => {
    try {
        const response = await axiosInstance.post("/api/auth/logout");
        return response.data;
    } catch (error) {
        throw {
            status: error.response?.status,
            message: error.response?.data?.message || error.message || "Unable to log out",
        };
    }
};

export const getCurrentUser = async () => {
    try {
        const response = await axiosInstance.get("/api/auth/me");
        return response.data;
    } catch (error) {
        throw {
            status: error.response?.status,
            message: error.response?.data?.message || error.message || "Unable to verify session",
        };
    }
};

export const getUserProfile = async () => {
    try {
        const response = await axiosInstance.get("/api/user/profile");
        return response.data;
    } catch (error) {
        throw error.response?.data ?? { message: error.message };
    }
};

export const updateUserProfile = async (formData) => {
    try {
        const response = await axiosInstance.put("/api/user/profile", formData);
        return response.data;
    } catch (error) {
        throw error.response?.data ?? { message: error.message };
    }
};

export const getWishlist = async () => {
    try {
        const response = await axiosInstance.get("/api/wishlist");
        return response.data;
    } catch (error) {
        throw error.response?.data ?? { message: error.message };
    }
};

export const addWishlistProduct = async (productId, selectedColor) => {
    try {
        const response = await axiosInstance.post(`/api/wishlist/${productId}`, {
            selectedColor
        });
        return response.data;
    } catch (error) {
        throw error.response?.data ?? { message: error.message };
    }
};

export const removeWishlistProduct = async (productId) => {
    try {
        const response = await axiosInstance.delete(`/api/wishlist/${productId}`);
        return response.data;
    } catch (error) {
        throw error.response?.data ?? { message: error.message };
    }
};