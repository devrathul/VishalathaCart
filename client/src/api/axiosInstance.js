import axios from "axios";

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_BACKEND_BASE_URL, // Replace with your backend API URL
  withCredentials: true, // Include credentials (cookies) in requests
});

export {axiosInstance}