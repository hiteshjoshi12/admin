import { API_BASE_URL } from './config';

const SAFE_CHUNK_SIZE = 8;
const MAX_RETRIES = 2;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchJsonWithRetry(buildUrlForAttempt, retries = MAX_RETRIES) {
  let lastError;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const url = buildUrlForAttempt(attempt);
      const response = await fetch(url, {
        headers: { Accept: 'application/json' },
        cache: 'no-store',
      });

      const contentType = response.headers.get('content-type') || '';
      const rawText = await response.text();

      let data = null;
      if (rawText) {
        if (contentType.includes('application/json') || rawText.trim().startsWith('{') || rawText.trim().startsWith('[')) {
          try {
            data = JSON.parse(rawText);
          } catch {
            data = null;
          }
        }
      }

      if (!response.ok) {
        const message = (data && data.message) || `Request failed (${response.status})`;
        const isTransient = response.status === 403 || response.status === 429 || response.status >= 500;
        if (isTransient && attempt < retries) {
          await sleep(300 * (attempt + 1));
          continue;
        }
        throw new Error(message);
      }

      if (!data) {
        if (attempt < retries) {
          await sleep(300 * (attempt + 1));
          continue;
        }
        throw new Error('Invalid response from server');
      }

      return data;
    } catch (err) {
      lastError = err;
      if (attempt < retries) {
        await sleep(300 * (attempt + 1));
        continue;
      }
    }
  }

  throw lastError || new Error('Failed to fetch products');
}

/**
 * Fetches paginated products sequentially in small LiteSpeed-safe chunks
 * with automatic retries, cache-busting on retry, and adaptive chunk-splitting
 * so catalog pages don't fail on buffer aborts or content decoding errors.
 */
export async function fetchProductsSafely({
  pageNumber = 1,
  pageSize = 20,
  keyword = '',
  category,
  size,
  priceRange,
  sort,
  isNewArrival,
} = {}) {
  const requestedSize = Math.max(1, Number(pageSize) || SAFE_CHUNK_SIZE);
  const chunkSize = Math.min(requestedSize, SAFE_CHUNK_SIZE);

  const buildUrl = (page, sizeLimit, attempt = 0) => {
    const params = new URLSearchParams();
    params.append('pageNumber', page);
    params.append('pageSize', sizeLimit);
    if (keyword) params.append('keyword', keyword);
    if (Array.isArray(category) && category.length > 0) {
      params.append('category', category.join(','));
    } else if (typeof category === 'string' && category.trim()) {
      params.append('category', category.trim());
    }
    if (Array.isArray(size) && size.length > 0) {
      params.append('size', size.join(','));
    } else if (typeof size === 'string' && size.trim()) {
      params.append('size', size.trim());
    }
    if (priceRange) params.append('priceRange', priceRange);
    if (sort) params.append('sort', sort);
    if (isNewArrival) params.append('isNewArrival', 'true');
    if (attempt > 0) params.append('_cb', `${Date.now()}_${attempt}`);
    return `${API_BASE_URL}/api/products?${params.toString()}`;
  };

  // Fetch a single chunk, adaptively splitting into smaller page sizes (e.g. 8 -> 4 -> 2 -> 1) if needed
  const fetchChunkWithFallback = async (page, sizeLimit) => {
    try {
      return await fetchJsonWithRetry((attempt) => buildUrl(page, sizeLimit, attempt));
    } catch (err) {
      if (sizeLimit <= 1) {
        throw err;
      }
      const halfSize = Math.floor(sizeLimit / 2);
      const firstHalfPage = page * 2 - 1;
      const secondHalfPage = page * 2;

      const firstHalf = await fetchChunkWithFallback(firstHalfPage, halfSize);
      const firstItems = Array.isArray(firstHalf) ? firstHalf : firstHalf.products || [];
      const totalProducts = firstHalf.totalProducts;

      // Only fetch second half if there could still be items in that slice
      const startIndexOfSecondHalf = (secondHalfPage - 1) * halfSize;
      if (typeof totalProducts === 'number' && startIndexOfSecondHalf >= totalProducts) {
        return {
          ...firstHalf,
          products: firstItems,
          page,
          pages: Math.ceil(totalProducts / sizeLimit),
        };
      }

      const secondHalf = await fetchChunkWithFallback(secondHalfPage, halfSize);
      const secondItems = Array.isArray(secondHalf) ? secondHalf : secondHalf.products || [];

      return {
        ...firstHalf,
        products: [...firstItems, ...secondItems],
        page,
        pages: typeof totalProducts === 'number' ? Math.ceil(totalProducts / sizeLimit) : firstHalf.pages,
      };
    }
  };

  const firstData = await fetchChunkWithFallback(pageNumber, chunkSize);
  const firstProducts = Array.isArray(firstData) ? firstData : firstData.products || [];
  const totalPages = firstData.pages || 1;

  if (requestedSize > chunkSize && totalPages > pageNumber) {
    const maxPagesToFetch = Math.min(totalPages, Math.ceil(requestedSize / chunkSize));
    const allProducts = [...firstProducts];

    for (let p = pageNumber + 1; p <= maxPagesToFetch; p++) {
      const chunkData = await fetchChunkWithFallback(p, chunkSize);
      const chunkProducts = Array.isArray(chunkData) ? chunkData : chunkData.products || [];
      allProducts.push(...chunkProducts);
    }

    return {
      ...firstData,
      products: allProducts.slice(0, requestedSize),
    };
  }

  return Array.isArray(firstData)
    ? { products: firstData, page: 1, pages: 1, totalProducts: firstData.length }
    : firstData;
}
