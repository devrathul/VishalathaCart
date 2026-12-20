import {axiosInstance} from "../api/axiosInstance";

export const getCategories = async () => {
    try {
        const response = await axiosInstance.get('/api/product/getcategories');
        return response.data;
    } catch (error) {
        throw error.response?.data ?? { message: error.message };
    }
};

export const getAllProducts = async () => {
    try {
        const response = await axiosInstance.get('/api/product/getproducts');
        return response.data;
    } catch (error) {
        throw error.response?.data ?? { message: error.message };
    }
};