'use client';

import { useState, useEffect } from 'react';
import Navigation from '../../components/Navigation';
import { api } from '../../lib/api';

export default function PaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    booking_id: '',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    method: 'card',
    card_number: '',
    card_expiry: '',
    card_holder: '',
    cash_receipt: '',
    online_transaction: '',
    online_provider: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [paymentsData, bookingsData] = await Promise.all([
        api.payments.getAll(),
        api.bookings.getAll()
      ]);
      setPayments(paymentsData);
      setBookings(bookingsData);
    } catch (err) {
      alert('Error loading data: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const paymentData = {
      booking_id: parseInt(formData.booking_id),
      amount: parseFloat(formData.amount),
      date: formData.date,
      method: formData.method,
      card_number: formData.method === 'card' ? formData.card_number : null,
      card_expiry: formData.method === 'card' ? formData.card_expiry : null,
      card_holder: formData.method === 'card' ? formData.card_holder : null,
      cash_receipt: formData.method === 'cash' ? formData.cash_receipt : null,
      online_transaction: formData.method === 'online' ? formData.online_transaction : null,
      online_provider: formData.method === 'online' ? formData.online_provider : null
    };

    try {
      await api.payments.create(paymentData);
      setShowForm(false);
      setFormData({
        booking_id: '',
        amount: '',
        date: new Date().toISOString().split('T')[0],
        method: 'card',
        card_number: '',
        card_expiry: '',
        card_holder: '',
        cash_receipt: '',
        online_transaction: '',
        online_provider: ''
      });
      loadData();
    } catch (err) {
      alert('Error recording payment: ' + err.message);
    }
  };

  const getUnpaidBookings = () => {
    return bookings.filter(b => parseFloat(b.total_amount) > parseFloat(b.paid_amount));
  };

  return (
    <div className="container">
      <div className="header">
        <h1>💳 Payment Management</h1>
        <p>Process and track payment transactions</p>
      </div>

      <Navigation />

      <div className="main-content">
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
          <h2>Payments History</h2>
          <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
            {showForm ? '✖ Cancel' : '➕ Record Payment'}
          </button>
        </div>

        {showForm && (
          <div className="card">
            <h3>Record New Payment</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Booking *</label>
                <select
                  value={formData.booking_id}
                  onChange={(e) => setFormData({ ...formData, booking_id: e.target.value })}
                  required
                >
                  <option value="">Select a booking</option>
                  {getUnpaidBookings().map(b => {
                    const outstanding = parseFloat(b.total_amount) - parseFloat(b.paid_amount);
                    return (
                      <option key={b.id} value={b.id}>
                        Booking #{b.id} - {b.customer_name} - Outstanding: ${outstanding.toFixed(2)}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div className="form-group">
                  <label>Amount *</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Payment Date *</label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Payment Method *</label>
                <select
                  value={formData.method}
                  onChange={(e) => setFormData({ ...formData, method: e.target.value })}
                  required
                >
                  <option value="card">Credit/Debit Card</option>
                  <option value="cash">Cash</option>
                  <option value="online">Online Payment</option>
                </select>
              </div>

              {formData.method === 'card' && (
                <>
                  <div className="form-group">
                    <label>Card Number</label>
                    <input
                      type="text"
                      maxLength="16"
                      value={formData.card_number}
                      onChange={(e) => setFormData({ ...formData, card_number: e.target.value })}
                      placeholder="1234567890123456"
                    />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    <div className="form-group">
                      <label>Expiry Date</label>
                      <input
                        type="date"
                        value={formData.card_expiry}
                        onChange={(e) => setFormData({ ...formData, card_expiry: e.target.value })}
                      />
                    </div>
                    <div className="form-group">
                      <label>Card Holder Name</label>
                      <input
                        type="text"
                        value={formData.card_holder}
                        onChange={(e) => setFormData({ ...formData, card_holder: e.target.value })}
                      />
                    </div>
                  </div>
                </>
              )}

              {formData.method === 'cash' && (
                <div className="form-group">
                  <label>Receipt Number</label>
                  <input
                    type="text"
                    value={formData.cash_receipt}
                    onChange={(e) => setFormData({ ...formData, cash_receipt: e.target.value })}
                    placeholder="RCPT-2025-001"
                  />
                </div>
              )}

              {formData.method === 'online' && (
                <>
                  <div className="form-group">
                    <label>Transaction ID</label>
                    <input
                      type="text"
                      value={formData.online_transaction}
                      onChange={(e) => setFormData({ ...formData, online_transaction: e.target.value })}
                      placeholder="TXN123456789"
                    />
                  </div>
                  <div className="form-group">
                    <label>Payment Provider</label>
                    <input
                      type="text"
                      value={formData.online_provider}
                      onChange={(e) => setFormData({ ...formData, online_provider: e.target.value })}
                      placeholder="PayPal, Stripe, Venmo, etc."
                    />
                  </div>
                </>
              )}

              <button type="submit" className="btn btn-success">Record Payment</button>
            </form>
          </div>
        )}

        {loading ? (
          <div className="loading">Loading payments...</div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Booking</th>
                <th>Customer</th>
                <th>Amount</th>
                <th>Date</th>
                <th>Method</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((payment) => (
                <tr key={payment.id}>
                  <td>{payment.id}</td>
                  <td>#{payment.booking_id}</td>
                  <td>{payment.customer_name}</td>
                  <td>${parseFloat(payment.amount).toFixed(2)}</td>
                  <td>{payment.date}</td>
                  <td>
                    <span className={`badge badge-${
                      payment.method === 'card' ? 'info' :
                      payment.method === 'cash' ? 'success' : 'warning'
                    }`}>
                      {payment.method.toUpperCase()}
                    </span>
                  </td>
                  <td>
                    {payment.method === 'card' && payment.card_number &&
                      `Card ****${payment.card_number.slice(-4)}`}
                    {payment.method === 'cash' && payment.cash_receipt &&
                      `Receipt: ${payment.cash_receipt}`}
                    {payment.method === 'online' && payment.online_provider &&
                      `${payment.online_provider}`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

