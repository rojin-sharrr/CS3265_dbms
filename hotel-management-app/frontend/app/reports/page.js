'use client';

import { useState } from 'react';
import Navigation from '../../components/Navigation';
import { api } from '../../lib/api';

export default function ReportsPage() {
  const [activeTab, setActiveTab] = useState('unpaid');
  const [unpaidData, setUnpaidData] = useState(null);
  const [revenueData, setRevenueData] = useState(null);
  const [roomStats, setRoomStats] = useState(null);
  const [loading, setLoading] = useState(false);
  
  const [unpaidFilters, setUnpaidFilters] = useState({
    start_date: '',
    end_date: ''
  });

  const [revenueFilters, setRevenueFilters] = useState({
    start_date: new Date(new Date().setDate(1)).toISOString().split('T')[0], // First day of month
    end_date: new Date().toISOString().split('T')[0] // Today
  });

  const loadUnpaidBookings = async () => {
    setLoading(true);
    try {
      const data = await api.reports.unpaidBookings(unpaidFilters);
      setUnpaidData(data);
    } catch (err) {
      alert('Error loading unpaid bookings: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const loadRevenue = async () => {
    setLoading(true);
    try {
      const data = await api.reports.revenue(revenueFilters);
      setRevenueData(data);
    } catch (err) {
      alert('Error loading revenue report: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const loadRoomStats = async () => {
    setLoading(true);
    try {
      const data = await api.reports.roomStats();
      setRoomStats(data);
    } catch (err) {
      alert('Error loading room statistics: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="header">
        <h1>📊 Reports & Analytics</h1>
        <p>Business intelligence and financial reporting</p>
      </div>

      <Navigation />

      <div className="main-content">
        <div className="nav" style={{ marginBottom: '30px' }}>
          <button
            className={`nav-link ${activeTab === 'unpaid' ? 'active' : ''}`}
            onClick={() => setActiveTab('unpaid')}
          >
            Unpaid Bookings
          </button>
          <button
            className={`nav-link ${activeTab === 'revenue' ? 'active' : ''}`}
            onClick={() => setActiveTab('revenue')}
          >
            Revenue Report
          </button>
          <button
            className={`nav-link ${activeTab === 'rooms' ? 'active' : ''}`}
            onClick={() => setActiveTab('rooms')}
          >
            Room Statistics
          </button>
        </div>

        {activeTab === 'unpaid' && (
          <div>
            <div className="card">
              <h3>Unpaid/Partially Paid Bookings</h3>
              <p style={{ color: '#6c757d', marginBottom: '20px' }}>
                Find bookings with outstanding balances for accounts receivable management
              </p>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: '10px', marginBottom: '20px' }}>
                <div className="form-group">
                  <label>Start Date (optional)</label>
                  <input
                    type="date"
                    value={unpaidFilters.start_date}
                    onChange={(e) => setUnpaidFilters({ ...unpaidFilters, start_date: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>End Date (optional)</label>
                  <input
                    type="date"
                    value={unpaidFilters.end_date}
                    onChange={(e) => setUnpaidFilters({ ...unpaidFilters, end_date: e.target.value })}
                  />
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                  <button className="btn btn-primary" onClick={loadUnpaidBookings}>
                    Generate Report
                  </button>
                </div>
              </div>
            </div>

            {loading && <div className="loading">Loading report...</div>}

            {unpaidData && (
              <>
                <div className="stats-grid">
                  <div className="stat-card">
                    <h4>Total Unpaid Bookings</h4>
                    <div className="value">{unpaidData.length}</div>
                  </div>
                  <div className="stat-card">
                    <h4>Total Outstanding</h4>
                    <div className="value">
                      ${unpaidData.reduce((sum, b) => sum + parseFloat(b.outstanding_balance), 0).toFixed(2)}
                    </div>
                  </div>
                </div>

                <table className="table">
                  <thead>
                    <tr>
                      <th>Booking ID</th>
                      <th>Customer</th>
                      <th>Email</th>
                      <th>Check-in</th>
                      <th>Total</th>
                      <th>Paid</th>
                      <th>Outstanding</th>
                    </tr>
                  </thead>
                  <tbody>
                    {unpaidData.map((booking) => (
                      <tr key={booking.booking_id}>
                        <td>{booking.booking_id}</td>
                        <td>{booking.customer_name}</td>
                        <td>{booking.customer_email}</td>
                        <td>{booking.check_in}</td>
                        <td>${parseFloat(booking.total_amount).toFixed(2)}</td>
                        <td>${parseFloat(booking.paid_amount).toFixed(2)}</td>
                        <td>
                          <span className="badge badge-warning">
                            ${parseFloat(booking.outstanding_balance).toFixed(2)}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            )}
          </div>
        )}

        {activeTab === 'revenue' && (
          <div>
            <div className="card">
              <h3>Revenue Report</h3>
              <p style={{ color: '#6c757d', marginBottom: '20px' }}>
                Daily revenue breakdown for specified date range
              </p>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: '10px', marginBottom: '20px' }}>
                <div className="form-group">
                  <label>Start Date *</label>
                  <input
                    type="date"
                    value={revenueFilters.start_date}
                    onChange={(e) => setRevenueFilters({ ...revenueFilters, start_date: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>End Date *</label>
                  <input
                    type="date"
                    value={revenueFilters.end_date}
                    onChange={(e) => setRevenueFilters({ ...revenueFilters, end_date: e.target.value })}
                    required
                  />
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                  <button className="btn btn-primary" onClick={loadRevenue}>
                    Generate Report
                  </button>
                </div>
              </div>
            </div>

            {loading && <div className="loading">Loading report...</div>}

            {revenueData && (
              <>
                <div className="stats-grid">
                  <div className="stat-card">
                    <h4>Total Revenue</h4>
                    <div className="value">${revenueData.summary.total_revenue.toFixed(2)}</div>
                  </div>
                  <div className="stat-card">
                    <h4>Total Transactions</h4>
                    <div className="value">{revenueData.summary.total_transactions}</div>
                  </div>
                  <div className="stat-card">
                    <h4>Unique Bookings</h4>
                    <div className="value">{revenueData.summary.total_bookings}</div>
                  </div>
                  <div className="stat-card">
                    <h4>Average per Day</h4>
                    <div className="value">
                      ${(revenueData.summary.total_revenue / revenueData.daily_revenue.length).toFixed(2)}
                    </div>
                  </div>
                </div>

                <table className="table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Daily Revenue</th>
                      <th>Number of Payments</th>
                      <th>Transactions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {revenueData.daily_revenue.map((day) => (
                      <tr key={day.date}>
                        <td>{day.date}</td>
                        <td>${parseFloat(day.daily_revenue).toFixed(2)}</td>
                        <td>{day.num_payments}</td>
                        <td>{day.total_transactions}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            )}
          </div>
        )}

        {activeTab === 'rooms' && (
          <div>
            <div className="card">
              <h3>Room Statistics by Hotel</h3>
              <p style={{ color: '#6c757d', marginBottom: '20px' }}>
                Inventory and pricing analysis across all properties
              </p>
              
              <button className="btn btn-primary" onClick={loadRoomStats}>
                Generate Report
              </button>
            </div>

            {loading && <div className="loading">Loading report...</div>}

            {roomStats && (
              <table className="table">
                <thead>
                  <tr>
                    <th>Hotel Name</th>
                    <th>Total Rooms</th>
                    <th>Average Price</th>
                    <th>Minimum Price</th>
                    <th>Maximum Price</th>
                  </tr>
                </thead>
                <tbody>
                  {roomStats.map((hotel) => (
                    <tr key={hotel.hotel_id}>
                      <td>{hotel.hotel_name}</td>
                      <td>{hotel.total_rooms}</td>
                      <td>${parseFloat(hotel.average_price).toFixed(2)}</td>
                      <td>${parseFloat(hotel.min_price).toFixed(2)}</td>
                      <td>${parseFloat(hotel.max_price).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

