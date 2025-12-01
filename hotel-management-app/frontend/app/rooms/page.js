'use client';

import { useState, useEffect } from 'react';
import Navigation from '../../components/Navigation';
import { api } from '../../lib/api';

export default function RoomsPage() {
  const [hotels, setHotels] = useState([]);
  const [selectedHotel, setSelectedHotel] = useState('');
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    hotel_id: '',
    number: '',
    price: '',
    amenities: []
  });
  const [amenityInput, setAmenityInput] = useState('');

  useEffect(() => {
    loadHotels();
  }, []);

  useEffect(() => {
    if (selectedHotel) {
      loadRooms(selectedHotel);
    }
  }, [selectedHotel]);

  const loadHotels = async () => {
    try {
      const data = await api.hotels.getAll();
      setHotels(data);
    } catch (err) {
      alert('Error loading hotels: ' + err.message);
    }
  };

  const loadRooms = async (hotelId) => {
    setLoading(true);
    try {
      const data = await api.rooms.getByHotel(hotelId);
      setRooms(data);
    } catch (err) {
      alert('Error loading rooms: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.rooms.create({
        ...formData,
        hotel_id: parseInt(formData.hotel_id),
        number: parseInt(formData.number),
        price: parseFloat(formData.price)
      });
      setShowForm(false);
      setFormData({
        hotel_id: '',
        number: '',
        price: '',
        amenities: []
      });
      if (selectedHotel) {
        loadRooms(selectedHotel);
      }
    } catch (err) {
      alert('Error creating/updating room: ' + err.message);
    }
  };

  const handleDelete = async (hotelId, roomNumber) => {
    if (confirm('Are you sure you want to delete this room?')) {
      try {
        await api.rooms.delete(hotelId, roomNumber);
        loadRooms(selectedHotel);
      } catch (err) {
        alert('Error deleting room: ' + err.message);
      }
    }
  };

  const addAmenity = () => {
    if (amenityInput.trim() && !formData.amenities.includes(amenityInput.trim())) {
      setFormData({
        ...formData,
        amenities: [...formData.amenities, amenityInput.trim()]
      });
      setAmenityInput('');
    }
  };

  const removeAmenity = (amenity) => {
    setFormData({
      ...formData,
      amenities: formData.amenities.filter(a => a !== amenity)
    });
  };

  return (
    <div className="container">
      <div className="header">
        <h1>🛏️ Room Management</h1>
        <p>Manage room inventory, pricing, and amenities</p>
      </div>

      <Navigation />

      <div className="main-content">
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', gap: '10px' }}>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600 }}>Select Hotel:</label>
            <select
              className="form-control"
              style={{ width: '100%', padding: '12px', border: '2px solid #e9ecef', borderRadius: '6px' }}
              value={selectedHotel}
              onChange={(e) => setSelectedHotel(e.target.value)}
            >
              <option value="">Choose a hotel...</option>
              {hotels.map(h => (
                <option key={h.id} value={h.id}>{h.name}</option>
              ))}
            </select>
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end' }}>
            <button
              className="btn btn-primary"
              onClick={() => setShowForm(!showForm)}
              disabled={!selectedHotel}
            >
              {showForm ? '✖ Cancel' : '➕ Add Room'}
            </button>
          </div>
        </div>

        {showForm && (
          <div className="card">
            <h3>Add/Update Room</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Hotel *</label>
                <select
                  value={formData.hotel_id}
                  onChange={(e) => setFormData({ ...formData, hotel_id: e.target.value })}
                  required
                >
                  <option value="">Select Hotel</option>
                  {hotels.map(h => (
                    <option key={h.id} value={h.id}>{h.name}</option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div className="form-group">
                  <label>Room Number *</label>
                  <input
                    type="number"
                    value={formData.number}
                    onChange={(e) => setFormData({ ...formData, number: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Price per Night *</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Amenities</label>
                <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
                  <input
                    type="text"
                    value={amenityInput}
                    onChange={(e) => setAmenityInput(e.target.value)}
                    placeholder="WiFi, TV, Mini Fridge, etc."
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addAmenity();
                      }
                    }}
                  />
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={addAmenity}
                  >
                    Add
                  </button>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {formData.amenities.map((amenity) => (
                    <span
                      key={amenity}
                      className="badge badge-info"
                      style={{ cursor: 'pointer', fontSize: '1rem', padding: '8px 12px' }}
                      onClick={() => removeAmenity(amenity)}
                    >
                      {amenity} ✖
                    </span>
                  ))}
                </div>
              </div>

              <button type="submit" className="btn btn-success">Save Room</button>
            </form>
          </div>
        )}

        {selectedHotel && (
          <>
            {loading ? (
              <div className="loading">Loading rooms...</div>
            ) : (
              <>
                {rooms.length === 0 ? (
                  <div className="alert alert-info">
                    No rooms found for this hotel. Add your first room!
                  </div>
                ) : (
                  <div className="grid">
                    {rooms.map((room) => (
                      <div key={`${room.hotel_id}-${room.number}`} className="card">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <h3>Room {room.number}</h3>
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => handleDelete(room.hotel_id, room.number)}
                          >
                            Delete
                          </button>
                        </div>
                        
                        <div style={{ fontSize: '1.8rem', fontWeight: 'bold', color: '#667eea', margin: '15px 0' }}>
                          ${parseFloat(room.price).toFixed(2)}/night
                        </div>

                        {room.amenities && room.amenities.length > 0 && (
                          <div>
                            <strong style={{ display: 'block', marginBottom: '8px' }}>Amenities:</strong>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                              {room.amenities.map((amenity, idx) => (
                                <span key={idx} className="badge badge-info">
                                  {amenity}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </>
        )}

        {!selectedHotel && (
          <div className="alert alert-info">
            Please select a hotel to view and manage its rooms.
          </div>
        )}
      </div>
    </div>
  );
}

