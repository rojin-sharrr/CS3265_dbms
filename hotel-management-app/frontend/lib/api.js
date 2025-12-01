// API client for backend
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

async function fetchAPI(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };

  const response = await fetch(url, config);
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(error.error || `HTTP error! status: ${response.status}`);
  }

  return response.json();
}

export const api = {
  // Hotels
  hotels: {
    getAll: () => fetchAPI('/hotels'),
    getById: (id) => fetchAPI(`/hotels/${id}`),
    create: (data) => fetchAPI('/hotels', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => fetchAPI(`/hotels/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id) => fetchAPI(`/hotels/${id}`, { method: 'DELETE' }),
  },

  // Rooms
  rooms: {
    getByHotel: (hotelId) => fetchAPI(`/rooms/hotel/${hotelId}`),
    searchAvailable: (params) => {
      const query = new URLSearchParams(params).toString();
      return fetchAPI(`/rooms/available?${query}`);
    },
    create: (data) => fetchAPI('/rooms', { method: 'POST', body: JSON.stringify(data) }),
    delete: (hotelId, roomNumber) => fetchAPI(`/rooms/${hotelId}/${roomNumber}`, { method: 'DELETE' }),
  },

  // Customers
  customers: {
    getAll: () => fetchAPI('/customers'),
    getById: (id) => fetchAPI(`/customers/${id}`),
    create: (data) => fetchAPI('/customers', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => fetchAPI(`/customers/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id) => fetchAPI(`/customers/${id}`, { method: 'DELETE' }),
  },

  // Bookings
  bookings: {
    getAll: () => fetchAPI('/bookings'),
    getById: (id) => fetchAPI(`/bookings/${id}`),
    getByCustomer: (customerId) => fetchAPI(`/bookings/customer/${customerId}`),
    create: (data) => fetchAPI('/bookings', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => fetchAPI(`/bookings/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id) => fetchAPI(`/bookings/${id}`, { method: 'DELETE' }),
  },

  // Payments
  payments: {
    getAll: () => fetchAPI('/payments'),
    getByBooking: (bookingId) => fetchAPI(`/payments/booking/${bookingId}`),
    create: (data) => fetchAPI('/payments', { method: 'POST', body: JSON.stringify(data) }),
    delete: (id) => fetchAPI(`/payments/${id}`, { method: 'DELETE' }),
  },

  // Reports
  reports: {
    unpaidBookings: (params = {}) => {
      const query = new URLSearchParams(params).toString();
      return fetchAPI(`/reports/unpaid-bookings${query ? '?' + query : ''}`);
    },
    revenue: (params) => {
      const query = new URLSearchParams(params).toString();
      return fetchAPI(`/reports/revenue?${query}`);
    },
    roomStats: () => fetchAPI('/reports/room-stats'),
    occupancy: (params) => {
      const query = new URLSearchParams(params).toString();
      return fetchAPI(`/reports/occupancy?${query}`);
    },
  },
};

