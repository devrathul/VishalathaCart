import {axiosInstance} from "../api/axiosInstance";

export const getAllProducts = async () => {
    try {
        const response = await axiosInstance.get('/api/product/getproducts');
        return response.data;
    } catch (error) {
        throw error.response?.data ?? { message: error.message };
    }
};

export const getProductById = async (productId) => {
    try{
        const response = await axiosInstance.get(`/api/product/getproducts/${productId}`)
        return response.data;
    } catch (error) {
        throw error.response?.data ?? { message: error.message };
    }
}

export const getCategories = async () => {
    try {
        const response = await axiosInstance.get('/api/product/getcategories');
        return response.data;
    } catch (error) {
        throw error.response?.data ?? { message: error.message };
    }
};

export const getCategoryById = async (categoryId) => {
    try {
        const response = await axiosInstance.get(`/api/product/getcategory/${categoryId}`);
        return response.data;
    } catch (error) {
        throw error.response?.data ?? { message: error.message };
    }
};

export const searchProductsWithAI = async (query) => {
    try {
        const response = await axiosInstance.post("/api/product/aisearch", {
            query
        });
        return response.data;
    } catch (error) {
        throw error.response?.data ?? { message: error.message };
    }
};