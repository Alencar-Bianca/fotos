import { useState, useCallback } from "react";
import {
  getLastNews,
  getAllNews,
  getLastDiscounts,
  getAllDiscount,
  getProductByHandle,
  getSimilarProductByHandle,
} from "../../services/shopify/products";

const useProducts = () => {
  const [products, setProducts] = useState([]);
  const [product, setProduct] = useState(null);
  const [similarProducts, setSimilarProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const clearMessages = useCallback(() => {
    setError(null);
    setSuccess(null);
  }, []);

  const fetchLastNews = useCallback(async () => {
    setLoading(true);
    clearMessages();
    try {
      const response = await getLastNews();
      setProducts(response.data.data);
      setSuccess(response.data.message);
      return response.data.data;
    } catch (err) {
      setError(
        err.response?.data?.message || "Erro ao buscar as últimas novidades"
      );
    } finally {
      setLoading(false);
    }
  }, [clearMessages]);

  const fetchAllNews = useCallback(async () => {
    setLoading(true);
    clearMessages();
    try {
      const response = await getAllNews();
      setProducts(response.data.data);
      setSuccess(response.data.message);
      return response.data.data;
    } catch (err) {
      setError(
        err.response?.data?.message || "Erro ao buscar todas as novidades"
      );
    } finally {
      setLoading(false);
    }
  }, [clearMessages]);

  const fetchLastDiscounts = useCallback(async () => {
    setLoading(true);
    clearMessages();
    try {
      const response = await getLastDiscounts();
      setProducts(response.data.data);
      setSuccess(response.data.message);
      return response.data.data;
    } catch (err) {
      setError(
        err.response?.data?.message || "Erro ao buscar os últimos descontos"
      );
    } finally {
      setLoading(false);
    }
  }, [clearMessages]);

  const fetchAllDiscounts = useCallback(async () => {
    setLoading(true);
    clearMessages();
    try {
      const response = await getAllDiscount();
      setProducts(response.data.data);
      setSuccess(response.data.message);
      return response.data.data;
    } catch (err) {
      setError(
        err.response?.data?.message || "Erro ao buscar todos os descontos"
      );
    } finally {
      setLoading(false);
    }
  }, [clearMessages]);

  const fetchProductByHandle = useCallback(
    async (handle) => {
      setLoading(true);
      clearMessages();
      try {
        const response = await getProductByHandle(handle);
        setProduct(response.data.data);
        setSuccess(response.data.message);
        return response;
      } catch (err) {
        setError(err.response?.data?.message || "Erro ao buscar o produto");
        return {
          status: "error",
          message: err.response?.data?.message || "Erro ao buscar o produto",
          data: null,
        };
      } finally {
        setLoading(false);
      }
    },
    [clearMessages]
  );

  const fetchSimilarProducts = useCallback(
    async (handle) => {
      setLoading(true);
      clearMessages();
      try {
        const response = await getSimilarProductByHandle(handle);
        setSimilarProducts(response.data.data);
        setSuccess(response.data.message);
        return response.data.data;
      } catch (err) {
        setError(
          err.response?.data?.message || "Erro ao buscar produtos similares"
        );
        return [];
      } finally {
        setLoading(false);
      }
    },
    [clearMessages]
  );

  return {
    products,
    product,
    similarProducts,
    loading,
    error,
    success,
    fetchLastNews,
    fetchAllNews,
    fetchLastDiscounts,
    fetchAllDiscounts,
    fetchProductByHandle,
    fetchSimilarProducts,
  };
};

export default useProducts;
