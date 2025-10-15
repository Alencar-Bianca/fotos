import api from '../../../boot/axios';

export const getCollections = async () => {
    return await api.get('/collections/list');
};

export const getCollectionByHandle = (handle, params = {}) => {
  return api.get(`/collections/${handle}`, { params });
};