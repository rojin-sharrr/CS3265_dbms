'use client';

import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function Home() {
  const router = useRouter();

  const modules = [
    {
      title: 'Hotels',
      description: 'View and manage hotel properties',
      icon: '🏨',
      link: '/hotels',
      color: '#667eea'
    },
    {
      title: 'Rooms',
      description: 'Manage rooms and availability',
      icon: '🛏️',
      link: '/rooms',
      color: '#764ba2'
    },
    {
      title: 'Customers',
      description: 'Customer database and information',
      icon: '👥',
      link: '/customers',
      color: '#f093fb'
    },
    {
      title: 'Bookings',
      description: 'Create and manage reservations',
      icon: '📅',
      link: '/bookings',
      color: '#4facfe'
    },
    {
      title: 'Payments',
      description: 'Process and track payments',
      icon: '💳',
      link: '/payments',
      color: '#43e97b'
    },
    {
      title: 'Reports',
      description: 'Revenue and occupancy analytics',
      icon: '📊',
      link: '/reports',
      color: '#fa709a'
    }
  ];

  return (
    <div className="container">
      <div className="header">
        <h1>🏨 Hotel Management System</h1>
        <p>Comprehensive hotel operations platform - Database Project Phase 3</p>
      </div>

      <div className="main-content">
        <div className="card">
          <h3>Welcome to the Hotel Management Portal</h3>
          <p style={{ marginBottom: '20px', color: '#6c757d' }}>
            This system provides complete hotel management capabilities including hotel administration,
            room inventory, customer management, booking operations, payment processing, and business analytics.
          </p>
          
          <div className="alert alert-info">
            <strong>Demo Operations Available:</strong>
            <ul style={{ marginLeft: '20px', marginTop: '10px' }}>
              <li>✓ INSERT: Add hotels, customers, bookings, payments</li>
              <li>✓ DELETE: Remove bookings, rooms (with validation)</li>
              <li>✓ MODIFY: Update bookings, customers, rooms</li>
              <li>✓ SIMPLE QUERIES: List all hotels, customers</li>
              <li>✓ JOIN QUERIES: Search rooms, customer itinerary</li>
              <li>✓ AGGREGATION: Revenue reports, unpaid bookings</li>
            </ul>
          </div>
        </div>

        <h3 style={{ marginBottom: '20px', color: '#667eea' }}>Select a Module</h3>
        <div className="grid">
          {modules.map((module) => (
            <Link
              key={module.title}
              href={module.link}
              style={{ textDecoration: 'none' }}
            >
              <div 
                className="card" 
                style={{ 
                  cursor: 'pointer', 
                  borderLeft: `4px solid ${module.color}`,
                  transition: 'transform 0.3s, box-shadow 0.3s'
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.transform = 'translateY(-5px)';
                  e.currentTarget.style.boxShadow = '0 8px 16px rgba(0,0,0,0.2)';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)';
                }}
              >
                <div style={{ fontSize: '3rem', marginBottom: '10px' }}>{module.icon}</div>
                <h3 style={{ color: module.color }}>{module.title}</h3>
                <p style={{ color: '#6c757d' }}>{module.description}</p>
              </div>
            </Link>
          ))}
        </div>

        <div className="card" style={{ marginTop: '30px', background: '#f8f9fa' }}>
          <h3>System Features</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '15px', marginTop: '15px' }}>
            <div>
              <strong>🔐 Data Integrity</strong>
              <p style={{ fontSize: '0.9rem', color: '#6c757d' }}>Foreign key constraints and validation</p>
            </div>
            <div>
              <strong>🔄 Real-time Updates</strong>
              <p style={{ fontSize: '0.9rem', color: '#6c757d' }}>Instant synchronization across modules</p>
            </div>
            <div>
              <strong>📈 Analytics</strong>
              <p style={{ fontSize: '0.9rem', color: '#6c757d' }}>Revenue and occupancy reporting</p>
            </div>
            <div>
              <strong>✅ Validation</strong>
              <p style={{ fontSize: '0.9rem', color: '#6c757d' }}>Business rule enforcement</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

