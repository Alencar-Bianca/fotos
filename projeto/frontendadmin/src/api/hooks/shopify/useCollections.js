import { useState } from "react";
import {
  getCollections,
  getCollectionByHandle,
} from "../../services/shopify/collections";

const useCollections = () => {
  const [collections, setCollections] = useState([]);
  const [currentCollection, setCurrentCollection] = useState(null);
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({
    hasNextPage: false,
    endCursor: null,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchCollections = async () => {
    setLoading(true);
    try {
      const response = await getCollections();
      setCollections(response.data.data);
    } catch (err) {
      setError(err.response?.data?.message || "Erro ao buscar coleções");
    } finally {
      setLoading(false);
    }
  };

  const fetchCollectionByHandle = async (
    handle,
    limit = 50,
    after = null,
    append = false
  ) => {
    setLoading(true);
    try {
      const response = await getCollectionByHandle(handle, { limit, after });
      const collection = response.data.data;

      setCurrentCollection({
        title: collection.title,
        description: collection.description,
      });

      const newProducts = (collection.products?.edges || []).map(
        (edge) => edge.node
      );

      setProducts((prev) => (append ? [...prev, ...newProducts] : newProducts));

      setPagination(
        collection.products?.pageInfo || { hasNextPage: false, endCursor: null }
      );
    } catch (err) {
      setError(err.response?.data?.message || "Erro ao buscar coleção");
    } finally {
      setLoading(false);
    }
  };

  const loadMoreProducts = async (handle, limit = 12) => {
    if (pagination.hasNextPage && pagination.endCursor) {
      await fetchCollectionByHandle(handle, limit, pagination.endCursor, true);
    }
  };

  return {
    collections,
    currentCollection,
    products,
    pagination,
    loading,
    error,
    fetchCollections,
    fetchCollectionByHandle,
    loadMoreProducts,
  };
};

export default useCollections;
