import axios from "axios";

const axiosInstance = axios.create({
  baseURL: import.meta.env.BACKEND_BASE_URL, // Replace with your backend API URL
  withCredentials: true, // Include credentials (cookies) in requests
  headers: {
    "Content-Type": "application/json",
  },
});

export {axiosInstance}