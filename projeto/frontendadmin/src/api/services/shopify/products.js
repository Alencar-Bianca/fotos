import api from '../../../boot/axios';

export const getLastNews = async () => {
    return await api.get('/products/news');
};

export const getAllNews = async () => {
    return await api.get('/products/news-all');
};

export const getLastDiscounts = async () => {
    return await api.get('/products/discounts');
};

export const getAllDiscount = async () => {
    return await api.get('/products/discounts-all');
};

export const getProductByHandle = async (handle) => {
    return await api.get(`/products/${handle}`);
};

export const getSimilarProductByHandle = async (handle) => {
    return await api.get(`/products/${handle}/similar`);
};