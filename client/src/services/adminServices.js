import { axiosInstance } from "../api/axiosInstance";

export const addProducts = async (productData) => {
    console.log(productData)
    try {
        const response = await axiosInstance.post('/api/product/addproducts', productData);
        return response.data;
    } catch (error) {
        throw error.response?.data ?? { message: error.message };
    }
};

export const updateProducts = async (productId,productData) => {
    try {
        const response = await axiosInstance.put(`/api/product/updateProduct/${productId}`, productData);
        return response.data;
    } catch (error) {
        throw error.response?.data ?? { message: error.message };
    }
}

export const deleteProduct = async (productId)=>{
    try{
        const response = await axiosInstance.delete(`/api/product/deleteProduct/${productId}`);
        return response.data;
    } catch (error){
        throw error.response?.data ?? { message: error.message };
    }
}

export const createCategory = async (formData) => {
    try {
        const response = await axiosInstance.post('/api/product/addcategory', formData);
        return response.data;
    } catch (error) {
        throw error.response?.data ?? { message: error.message };
    }
};

export const updateCategory = async (categoryId, formData) => {
    try {
        const response = await axiosInstance.put(`/api/product/updatecategory/${categoryId}`, formData);
        return response.data;
    } catch (error) {
        throw error.response?.data ?? { message: error.message };
    }
};

export const deleteCategory = async (categoryId) => {
    try {
        const response = await axiosInstance.delete(`/api/product/deletecategory/${categoryId}`);
        return response.data;
    }
    catch (error) {
        throw error.response?.data ?? { message: error.message };
    }
};

export const getAdminCustomers = async () => {
    try {
        const response = await axiosInstance.get("/api/admin/customers");
        return response.data;
    } catch (error) {
        throw error.response?.data ?? { message: error.message };
    }
};

export const updateAdminCustomerStatus = async (customerId, status) => {
    try {
        const response = await axiosInstance.patch(
            `/api/admin/customers/${customerId}/status`,
            { status }
        );
        return response.data;
    } catch (error) {
        throw error.response?.data ?? { message: error.message };
    }
};

export const getAdminOrders = async () => {
    try {
        const response = await axiosInstance.get("/api/admin/orders");
        return response.data;
    } catch (error) {
        throw error.response?.data ?? { message: error.message };
    }
};

export const updateAdminOrderDeliveryStatus = async (orderId, deliveryStatus) => {
    try {
        const response = await axiosInstance.patch(
            `/api/admin/orders/${orderId}/delivery-status`,
            { deliveryStatus }
        );
        return response.data;
    } catch (error) {
        throw error.response?.data ?? { message: error.message };
    }
};

export const getAdminDashboardCounts = async () => {
    try {
        const response = await axiosInstance.get("/api/admin/dashboard/counts");
        return response.data;
    } catch (error) {
        throw error.response?.data ?? { message: error.message };
    }
};
