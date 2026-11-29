import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { API_BASE_URL } from '../util/config';

// 1. ASYNC THUNK: Fetch All Products
export const fetchProducts = createAsyncThunk(
  'products/fetchProducts',
  async ({ pageNumber = 1, pageSize = 20, keyword = '', category, size, priceRange, sort, isNewArrival } = {}, { rejectWithValue }) => {
    try {
      const SAFE_CHUNK_SIZE = 20;
      const requestedSize = Math.max(1, Number(pageSize) || SAFE_CHUNK_SIZE);
      const chunkSize = Math.min(requestedSize, SAFE_CHUNK_SIZE);

      const buildUrl = (page) => {
        const params = new URLSearchParams();
        params.append('pageNumber', page);
        params.append('pageSize', chunkSize);
        if (keyword) params.append('keyword', keyword);
        if (category && category.length > 0) params.append('category', category.join(','));
        if (size && size.length > 0) params.append('size', size.join(','));
        if (priceRange) params.append('priceRange', priceRange);
        if (sort) params.append('sort', sort);
        if (isNewArrival) params.append('isNewArrival', 'true');
        return `${API_BASE_URL}/api/products?${params.toString()}`;
      };

      const firstRes = await fetch(buildUrl(pageNumber));
      const firstData = await firstRes.json();
      if (!firstRes.ok) throw new Error(firstData.message || 'Failed to fetch products');

      if (requestedSize > SAFE_CHUNK_SIZE && firstData.pages > pageNumber) {
        const maxPagesToFetch = Math.min(firstData.pages, Math.ceil(requestedSize / SAFE_CHUNK_SIZE));
        const remainingPromises = [];
        for (let p = pageNumber + 1; p <= maxPagesToFetch; p++) {
          remainingPromises.push(
            fetch(buildUrl(p)).then(async (res) => {
              const d = await res.json();
              if (!res.ok) throw new Error(d.message || 'Failed to fetch products');
              return d.products || [];
            })
          );
        }
        const remainingChunks = await Promise.all(remainingPromises);
        const allProducts = [...(firstData.products || []), ...remainingChunks.flat()];
        return {
          ...firstData,
          products: allProducts.slice(0, requestedSize),
        };
      }

      return firstData;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// 2. FIXED ASYNC THUNK: Fetch Single Product Details by SLUG
// We changed the parameter name from 'id' to 'slug' for clarity
export const fetchProductDetails = createAsyncThunk(
  'products/fetchDetails', 
  async (slug, { rejectWithValue }) => {
    try {
      const url = `${API_BASE_URL}/api/products/${slug}?_cb=${Date.now()}`;
      const response = await fetch(url, {
        headers: {
          'Accept': 'application/json'
        },
        cache: 'no-store'
      });
      
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || `HTTP ${response.status}: Product not found`);
      }
      
      return data;
    } catch (error) {
      console.error('[fetchProductDetails Error]:', slug, error.message);
      return rejectWithValue(error.message || 'Product not found');
    }
  }
);

const productSlice = createSlice({
  name: 'products',
  initialState: {
    items: [],      
    product: null,  
    page: 1,        
    pages: 1,       
    total: 0,       
    loading: false, 
    error: null,    
  },
  reducers: {
    clearProductDetails: (state) => {
      state.product = null;
      state.error = null; // Also clear errors when leaving
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.products; 
        state.page = action.payload.page;
        state.pages = action.payload.pages;
        state.total = action.payload.totalProducts; 
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      .addCase(fetchProductDetails.pending, (state) => {
        state.loading = true;
        state.error = null;
        // Optional: clear previous product immediately to prevent "flicker" 
        // of old data while loading the new one
        state.product = null; 
      })
      .addCase(fetchProductDetails.fulfilled, (state, action) => {
        state.loading = false;
        state.product = action.payload;
      })
      .addCase(fetchProductDetails.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearProductDetails } = productSlice.actions;
export default productSlice.reducer;