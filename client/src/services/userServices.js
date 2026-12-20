import {axiosInstance} from "../api/axiosInstance";


export const registerUser = async (userData) => {
    try {
        const response = await axiosInstance.post('/api/auth/register', userData);
        return response.data;
    } catch (error) {
        throw error.response?.data ?? { message: error.message };
    }
};

export const checkUserExists = async (identifier) => {
    try{
        const response = await axiosInstance.post('/api/auth/isuser', { identifier });
        return response.data;
    }catch (error) {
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