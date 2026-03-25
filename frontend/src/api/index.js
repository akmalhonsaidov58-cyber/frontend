import axios from 'axios';

const API = axios.create({ 
    baseURL: 'http://localhost:5000' 
});

// Har bir so'rovga tokenni qo'shish
API.interceptors.request.use((req) => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (user && user.token) {
        req.headers.Authorization = `Bearer ${user.token}`;
    }
    return req;
});

// --- AUTH / USER API ---
export const register = (formData) => API.post('/user/post', formData);
export const login = (formData) => API.post('/user/login', formData)
export const getAllUsers = () => API.get('/user/getUser');
export const getUserById = (id) => API.get(`/user/getUserById/${id}`);
export const updateUser = (id, data) => API.put(`/user/updateUser/${id}`, data);
export const deleteUser = (id) => API.delete(`/user/deleteUser/${id}`);

// --- PRODUCT API ---
export const fetchProducts = () => API.get('/product/getProduct');
export const fetchProductById = (id) => API.get(`/product/getProductById/${id}`);
export const createProduct = (data) => API.post('/product/post', data);

// --- BANNER API ---
export const fetchBanners = () => API.get('/banner/getBanner');

// --- CART API ---
export const fetchCart = (userId) => API.get(`/cart/${userId}`);
export const addToCart = (data) => API.post('/cart/add', data); 
export const removeFromCart = (data) => API.delete('/cart/remove', { data }); 

// --- LIKE API ---
export const toggleLike = (data) => API.post('/like/toggle', data); 
export const getProductLikes = (productId) => API.get(`/like/product/${productId}`);
// SHU FUNKSIYA ETISHMAYOTGAN EDI:
export const fetchUserLikes = (userId) => API.get(`/like/userLike/${userId}`); 

// --- COMMENT API ---
export const fetchComments = () => API.get('/comment/getComment');
export const createComment = (data) => API.post('/comment/post', data); 

// --- ORDER API ---
export const createOrder = (data) => API.post('/order/post', data); 
export const fetchOrders = () => API.get('/order/getOrder');

export default API;