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