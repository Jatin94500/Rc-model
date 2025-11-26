import { useState, useCallback } from 'react';
import api from '../../utils/api';
import adminAPI from '../../utils/adminAPI';

// Unified API hook for both customer and admin operations
export const useAPI = (isAdmin = false) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const apiService = isAdmin ? adminAPI : api;

  const execute = useCallback(async (apiCall, onSuccess, onError) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall();
      
      if (onSuccess) {
        onSuccess(response.data);
      }
      
      return response.data;
    } catch (err) {
      const errorMessage = err.message || 'An error occurred';
      setError(errorMessage);
      
      if (onError) {
        onError(errorMessage);
      } else {
        console.error('API Error:', err);
      }
      
      throw err;
    } finally {
      setLoading(false);
    }
  }, [apiService]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    loading,
    error,
    execute,
    clearError,
    api: apiService
  };
};

// Specific hooks for common operations
export const useProducts = (isAdmin = false) => {
  const { loading, error, execute, clearError, api } = useAPI(isAdmin);

  const fetchProducts = useCallback((params = {}) => {
    return execute(
      () => isAdmin ? api.products.getAll(params) : api.get('/products', { params }),
      null,
      (error) => console.error('Failed to fetch products:', error)
    );
  }, [execute, api, isAdmin]);

  const createProduct = useCallback((productData) => {
    if (!productData || typeof productData !== 'object' || JSON.stringify(productData).match(/https?:\/\//i)) {
      throw new Error('Invalid product data');
    }
    return execute(
      () => isAdmin ? api.products.create(productData) : api.post('/products', productData),
      (data) => console.log('Product created:', data),
      (error) => console.error('Failed to create product:', error)
    );
  }, [execute, api, isAdmin]);

  const updateProduct = useCallback((id, productData) => {
    if (!productData || typeof productData !== 'object' || JSON.stringify(productData).match(/https?:\/\//i)) {
      throw new Error('Invalid product data');
    }
    return execute(
      () => isAdmin ? api.products.update(id, productData) : api.put(`/products/${id}`, productData),
      (data) => console.log('Product updated:', data),
      (error) => console.error('Failed to update product:', error)
    );
  }, [execute, api, isAdmin]);

  const deleteProduct = useCallback((id) => {
    return execute(
      () => isAdmin ? api.products.delete(id) : api.delete(`/products/${id}`),
      (data) => console.log('Product deleted:', data),
      (error) => console.error('Failed to delete product:', error)
    );
  }, [execute, api, isAdmin]);

  return {
    loading,
    error,
    clearError,
    fetchProducts,
    createProduct,
    updateProduct,
    deleteProduct
  };
};

export const useUpload = (isAdmin = false) => {
  const { loading, error, execute, clearError, api } = useAPI(isAdmin);

  const uploadSingle = useCallback((file) => {
    if (!file || typeof file !== 'object' || !file.type || file.name?.match(/https?:\/\//i)) {
      throw new Error('Invalid file data');
    }
    return execute(
      () => isAdmin ? api.upload.single(file) : (() => {
        const formData = new FormData();
        formData.append('image', file);
        return api.post('/upload/single', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      })(),
      (data) => console.log('File uploaded:', data),
      (error) => console.error('Failed to upload file:', error)
    );
  }, [execute, api, isAdmin]);

  const uploadMultiple = useCallback((files) => {
    if (!files || !Array.isArray(files) || files.some(f => !f.type || f.name?.match(/https?:\/\//i))) {
      throw new Error('Invalid files data');
    }
    return execute(
      () => isAdmin ? api.upload.multiple(files) : (() => {
        const formData = new FormData();
        files.forEach(file => formData.append('images', file));
        return api.post('/upload/multiple', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      })(),
      (data) => console.log('Files uploaded:', data),
      (error) => console.error('Failed to upload files:', error)
    );
  }, [execute, api, isAdmin]);

  return {
    loading,
    error,
    clearError,
    uploadSingle,
    uploadMultiple
  };
};

export default useAPI;