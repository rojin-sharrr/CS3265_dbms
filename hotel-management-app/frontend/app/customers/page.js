'use client';

import { useState, useEffect } from 'react';
import Navigation from '../../components/Navigation';
import { api } from '../../lib/api';

export default function CustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone_numbers: ['']
  });

  useEffect(() => {
    loadCustomers();
  }, []);

  const loadCustomers = async () => {
    try {
      const data = await api.customers.getAll();
      setCustomers(data);
    } catch (err) {
      alert('Error loading customers: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const dataToSend = {
        ...formData,
        phone_numbers: formData.phone_numbers.filter(p => p.trim() !== '')
      };
      await api.customers.create(dataToSend);
      setShowForm(false);
      setFormData({ name: '', email: '', phone_numbers: [''] });
      loadCustomers();
    } catch (err) {
      alert('Error creating customer: ' + err.message);
    }
  };

  const addPhoneField = () => {
    setFormData({
      ...formData,
      phone_numbers: [...formData.phone_numbers, '']
    });
  };

  const updatePhone = (index, value) => {
    const newPhones = [...formData.phone_numbers];
    newPhones[index] = value;
    setFormData({ ...formData, phone_numbers: newPhones });
  };

  const removePhone = (index) => {
    setFormData({
      ...formData,
      phone_numbers: formData.phone_numbers.filter((_, i) => i !== index)
    });
  };

  return (
    <div className="container">
      <div className="header">
        <h1>👥 Customer Management</h1>
        <p>Manage customer database and information</p>
      </div>

      <Navigation />

      <div className="main-content">
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
          <h2>Customers List</h2>
          <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
            {showForm ? '✖ Cancel' : '➕ Add Customer'}
          </button>
        </div>

        {showForm && (
          <div className="card">
            <h3>Register New Customer</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Full Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Email *</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Phone Numbers</label>
                {formData.phone_numbers.map((phone, index) => (
                  <div key={index} style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => updatePhone(index, e.target.value)}
                      placeholder="123-456-7890"
                    />
                    {formData.phone_numbers.length > 1 && (
                      <button
                        type="button"
                        className="btn btn-danger"
                        onClick={() => removePhone(index)}
                      >
                        ✖
                      </button>
                    )}
                  </div>
                ))}
                <button type="button" className="btn btn-secondary" onClick={addPhoneField}>
                  + Add Phone Number
                </button>
              </div>

              <button type="submit" className="btn btn-success">Register Customer</button>
            </form>
          </div>
        )}

        {loading ? (
          <div className="loading">Loading customers...</div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Phone Numbers</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((customer) => (
                <tr key={customer.id}>
                  <td>{customer.id}</td>
                  <td>{customer.name}</td>
                  <td>{customer.email}</td>
                  <td>
                    {customer.phone_numbers && customer.phone_numbers.length > 0 ? (
                      customer.phone_numbers.map((phone, idx) => (
                        <span key={idx} className="badge badge-info" style={{ marginRight: '5px' }}>
                          {phone}
                        </span>
                      ))
                    ) : (
                      <span style={{ color: '#6c757d' }}>No phones</span>
                    )}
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

