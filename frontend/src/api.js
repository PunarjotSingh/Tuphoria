// src/api.js
import axios from "axios";

const LOCAL_URL = "http://localhost:5000/api";   
const PROD_URL = "https://educonnect-backend.com/api";

const baseURL = window.location.hostname === "localhost" ? LOCAL_URL : PROD_URL;

const api = axios.create({
  baseURL,
  withCredentials: true,
});

export default api;
