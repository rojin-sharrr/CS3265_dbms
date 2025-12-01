'use client';

import { useState, useEffect } from 'react';
import Navigation from '../../components/Navigation';
import { api } from '../../lib/api';

export default function HotelsPage() {
  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    address_street: '',
    address_city: '',
    address_state: '',
    address_zip: ''
  });

  useEffect(() => {
    loadHotels();
  }, []);

  const loadHotels = async () => {
    try {
      setLoading(true);
      const data = await api.hotels.getAll();
      setHotels(data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.hotels.create(formData);
      setShowForm(false);
      setFormData({
        name: '',
        address_street: '',
        address_city: '',
        address_state: '',
        address_zip: ''
      });
      loadHotels();
    } catch (err) {
      alert('Error creating hotel: ' + err.message);
    }
  };

  const handleDelete = async (id) => {
    if (confirm('Are you sure you want to delete this hotel?')) {
      try {
        await api.hotels.delete(id);
        loadHotels();
      } catch (err) {
        alert('Error deleting hotel: ' + err.message);
      }
    }
  };

  return (
    <div className="container">
      <div className="header">
        <h1>🏨 Hotel Management</h1>
        <p>Manage hotel properties in the system</p>
      </div>

      <Navigation />

      <div className="main-content">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2>Hotels List</h2>
          <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
            {showForm ? '✖ Cancel' : '➕ Add Hotel'}
          </button>
        </div>

        {error && (
          <div className="alert alert-error">
            Error: {error}
          </div>
        )}

        {showForm && (
          <div className="card">
            <h3>Add New Hotel</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Hotel Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Street Address *</label>
                <input
                  type="text"
                  value={formData.address_street}
                  onChange={(e) => setFormData({ ...formData, address_street: e.target.value })}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '10px' }}>
                <div className="form-group">
                  <label>City *</label>
                  <input
                    type="text"
                    value={formData.address_city}
                    onChange={(e) => setFormData({ ...formData, address_city: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>State *</label>
                  <input
                    type="text"
                    maxLength="2"
                    value={formData.address_state}
                    onChange={(e) => setFormData({ ...formData, address_state: e.target.value.toUpperCase() })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>ZIP Code *</label>
                  <input
                    type="text"
                    value={formData.address_zip}
                    onChange={(e) => setFormData({ ...formData, address_zip: e.target.value })}
                    required
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-success">Create Hotel</button>
            </form>
          </div>
        )}

        {loading ? (
          <div className="loading">Loading hotels...</div>
        ) : (
          <div className="grid">
            {hotels.map((hotel) => (
              <div key={hotel.id} className="card">
                <h3>{hotel.name}</h3>
                <p style={{ color: '#6c757d', marginBottom: '15px' }}>
                  📍 {hotel.full_address}
                </p>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(hotel.id)}>
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && hotels.length === 0 && (
          <div className="alert alert-info">
            No hotels found. Add your first hotel to get started!
          </div>
        )}
      </div>
    </div>
  );
}

