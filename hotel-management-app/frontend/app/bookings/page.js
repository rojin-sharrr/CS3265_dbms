'use client';

import { useState, useEffect } from 'react';
import Navigation from '../../components/Navigation';
import { api } from '../../lib/api';

export default function BookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [hotels, setHotels] = useState([]);
  const [availableRooms, setAvailableRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    customer_id: '',
    check_in: '',
    check_out: '',
    hotel_id: '',
    selectedRooms: []
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [bookingsData, customersData, hotelsData] = await Promise.all([
        api.bookings.getAll(),
        api.customers.getAll(),
        api.hotels.getAll()
      ]);
      setBookings(bookingsData);
      setCustomers(customersData);
      setHotels(hotelsData);
    } catch (err) {
      alert('Error loading data: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const searchRooms = async () => {
    if (!formData.check_in || !formData.check_out) {
      alert('Please enter check-in and check-out dates');
      return;
    }
    
    try {
      const rooms = await api.rooms.searchAvailable({
        check_in: formData.check_in,
        check_out: formData.check_out,
        hotel_id: formData.hotel_id || undefined
      });
      setAvailableRooms(rooms);
    } catch (err) {
      alert('Error searching rooms: ' + err.message);
    }
  };

  const toggleRoom = (room) => {
    const isSelected = formData.selectedRooms.some(
      r => r.hotel_id === room.hotel_id && r.room_number === room.room_number
    );

    if (isSelected) {
      setFormData({
        ...formData,
        selectedRooms: formData.selectedRooms.filter(
          r => !(r.hotel_id === room.hotel_id && r.room_number === room.room_number)
        )
      });
    } else {
      setFormData({
        ...formData,
        selectedRooms: [...formData.selectedRooms, {
          hotel_id: room.hotel_id,
          room_number: room.room_number,
          price: room.price
        }]
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.selectedRooms.length === 0) {
      alert('Please select at least one room');
      return;
    }

    const totalAmount = formData.selectedRooms.reduce((sum, room) => sum + parseFloat(room.price), 0);

    try {
      await api.bookings.create({
        customer_id: parseInt(formData.customer_id),
        check_in: formData.check_in,
        check_out: formData.check_out,
        amount: totalAmount,
        rooms: formData.selectedRooms
      });
      
      setShowForm(false);
      setFormData({
        customer_id: '',
        check_in: '',
        check_out: '',
        hotel_id: '',
        selectedRooms: []
      });
      setAvailableRooms([]);
      loadData();
    } catch (err) {
      alert('Error creating booking: ' + err.message);
    }
  };

  const handleCancelBooking = async (id) => {
    if (confirm('Are you sure you want to cancel this booking?')) {
      try {
        await api.bookings.delete(id);
        loadData();
      } catch (err) {
        alert('Error cancelling booking: ' + err.message);
      }
    }
  };

  return (
    <div className="container">
      <div className="header">
        <h1>📅 Booking Management</h1>
        <p>Create and manage room reservations</p>
      </div>

      <Navigation />

      <div className="main-content">
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
          <h2>Bookings List</h2>
          <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
            {showForm ? '✖ Cancel' : '➕ Create Booking'}
          </button>
        </div>

        {showForm && (
          <div className="card">
            <h3>Create New Booking</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Customer *</label>
                <select
                  value={formData.customer_id}
                  onChange={(e) => setFormData({ ...formData, customer_id: e.target.value })}
                  required
                >
                  <option value="">Select a customer</option>
                  {customers.map(c => (
                    <option key={c.id} value={c.id}>{c.name} ({c.email})</option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div className="form-group">
                  <label>Check-in Date *</label>
                  <input
                    type="date"
                    value={formData.check_in}
                    onChange={(e) => setFormData({ ...formData, check_in: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Check-out Date *</label>
                  <input
                    type="date"
                    value={formData.check_out}
                    onChange={(e) => setFormData({ ...formData, check_out: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Hotel (Optional - leave blank to search all)</label>
                <select
                  value={formData.hotel_id}
                  onChange={(e) => setFormData({ ...formData, hotel_id: e.target.value })}
                >
                  <option value="">All Hotels</option>
                  {hotels.map(h => (
                    <option key={h.id} value={h.id}>{h.name}</option>
                  ))}
                </select>
              </div>

              <button type="button" className="btn btn-secondary" onClick={searchRooms}>
                🔍 Search Available Rooms
              </button>

              {availableRooms.length > 0 && (
                <div style={{ marginTop: '20px' }}>
                  <h4>Available Rooms (select one or more):</h4>
                  <div className="grid">
                    {availableRooms.map((room) => {
                      const isSelected = formData.selectedRooms.some(
                        r => r.hotel_id === room.hotel_id && r.room_number === room.room_number
                      );
                      return (
                        <div
                          key={`${room.hotel_id}-${room.room_number}`}
                          className="card"
                          style={{
                            cursor: 'pointer',
                            border: isSelected ? '3px solid #667eea' : '1px solid #e9ecef',
                            background: isSelected ? '#f0f4ff' : 'white'
                          }}
                          onClick={() => toggleRoom(room)}
                        >
                          <h4>{room.hotel_name}</h4>
                          <p>Room {room.room_number}</p>
                          <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#667eea' }}>
                            ${room.price}/night
                          </p>
                          {room.amenities && room.amenities.length > 0 && (
                            <div>
                              {room.amenities.map((amenity, idx) => (
                                <span key={idx} className="badge badge-info">{amenity}</span>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  
                  {formData.selectedRooms.length > 0 && (
                    <div className="alert alert-success" style={{ marginTop: '20px' }}>
                      <strong>Selected Rooms: {formData.selectedRooms.length}</strong><br/>
                      Total Amount: ${formData.selectedRooms.reduce((sum, r) => sum + parseFloat(r.price), 0).toFixed(2)}
                    </div>
                  )}
                </div>
              )}

              {formData.selectedRooms.length > 0 && (
                <button type="submit" className="btn btn-success" style={{ marginTop: '20px' }}>
                  Confirm Booking
                </button>
              )}
            </form>
          </div>
        )}

        {loading ? (
          <div className="loading">Loading bookings...</div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Customer</th>
                <th>Check-in</th>
                <th>Check-out</th>
                <th>Rooms</th>
                <th>Total</th>
                <th>Paid</th>
                <th>Outstanding</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((booking) => {
                const outstanding = booking.total_amount - booking.paid_amount;
                return (
                  <tr key={booking.id}>
                    <td>{booking.id}</td>
                    <td>{booking.customer_name}</td>
                    <td>{booking.check_in}</td>
                    <td>{booking.check_out}</td>
                    <td>
                      {booking.rooms && booking.rooms.map((room, idx) => (
                        <span key={idx} className="badge badge-info">
                          {room.hotel_name} #{room.room_number}
                        </span>
                      ))}
                    </td>
                    <td>${parseFloat(booking.total_amount).toFixed(2)}</td>
                    <td>${parseFloat(booking.paid_amount).toFixed(2)}</td>
                    <td>
                      <span className={`badge ${outstanding > 0 ? 'badge-warning' : 'badge-success'}`}>
                        ${outstanding.toFixed(2)}
                      </span>
                    </td>
                    <td>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => handleCancelBooking(booking.id)}
                      >
                        Cancel
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

