const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(message, status = 500, errors = null) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

async function request(path, options = {}) {
  const url = `${API_BASE}${path.startsWith('/') ? path : `/${path}`}`;
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  };

  if (config.body && typeof config.body !== 'string') {
    config.body = JSON.stringify(config.body);
  }

  let response;
  try {
    response = await fetch(url, config);
  } catch {
    throw new ApiError(
      'Unable to reach Motobond Industries API server. Please ensure the backend is running.',
      0
    );
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok || (payload && payload.success === false)) {
    throw new ApiError(
      payload?.message || `Request failed (${response.status})`,
      response.status,
      payload?.errors || null
    );
  }

  return payload;
}

function toQuery(params = {}) {
  const sp = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') {
      sp.set(k, String(v));
    }
  });
  const str = sp.toString();
  return str ? `?${str}` : '';
}

export const api = {
  getHealth: () => request('/health'),

  // Products
  getProducts: (params) => request(`/products${toQuery(params)}`),
  getProduct: (id) => request(`/products/${id}`),
  getProductRolls: (id, status = 'available') =>
    request(`/products/${id}/rolls${toQuery({ status })}`),
  getCategories: (includeInactive = false) =>
    request(`/products/categories${toQuery({ includeInactive })}`),
  getBrands: (includeInactive = false) =>
    request(`/products/brands${toQuery({ includeInactive })}`),
  createProduct: (body) => request('/products', { method: 'POST', body }),
  updateProduct: (id, body) => request(`/products/${id}`, { method: 'PUT', body }),
  toggleProductStatus: (id, isActive) =>
    request(`/products/${id}/status`, { method: 'PATCH', body: { isActive } }),

  // Rolls
  getRolls: (params) => request(`/rolls${toQuery(params)}`),
  getRoll: (rollId) => request(`/rolls/${encodeURIComponent(rollId)}`),
  markRollDamaged: (id, body) => request(`/rolls/${id}/damage`, { method: 'PATCH', body }),
  adjustRollLength: (id, body) => request(`/rolls/${id}/adjust`, { method: 'PATCH', body }),

  // Stock operations
  receiveStock: (body) => request('/stock/receive', { method: 'POST', body }),
  cutStock: (body) => request('/stock/cut', { method: 'POST', body }),
  getTransactions: (params) => request(`/stock/transactions${toQuery(params)}`),

  // Vendors
  getVendors: (params) => request(`/vendors${toQuery(params)}`),
  getVendor: (id) => request(`/vendors/${id}`),
  createVendor: (body) => request('/vendors', { method: 'POST', body }),
  updateVendor: (id, body) => request(`/vendors/${id}`, { method: 'PUT', body }),
  toggleVendorStatus: (id, isActive) =>
    request(`/vendors/${id}/status`, { method: 'PATCH', body: { isActive } }),
  getVendorPurchases: (id, params) => request(`/vendors/${id}/purchases${toQuery(params)}`),
  getVendorProducts: (id) => request(`/vendors/${id}/products`),

  // Dashboard
  getDashboardSummary: () => request('/dashboard/summary'),
  getLowStock: (params) => request(`/dashboard/low-stock${toQuery(params)}`),
  getRecentMovements: (limit = 15) => request(`/dashboard/recent-movements${toQuery({ limit })}`),
  getDashboardTrends: (days = 30) => request(`/dashboard/trends${toQuery({ days })}`),

  // Enquiries
  createEnquiry: (body) => request('/enquiries', { method: 'POST', body }),
  getEnquiries: (params) => request(`/enquiries${toQuery(params)}`),
  updateEnquiryStatus: (id, status) =>
    request(`/enquiries/${id}/status`, { method: 'PATCH', body: { status } }),
};
