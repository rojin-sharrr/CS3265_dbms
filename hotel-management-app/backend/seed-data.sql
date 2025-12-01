-- ============================================================================
-- SAMPLE DATA FOR HOTEL MANAGEMENT DATABASE (PostgreSQL Version)
-- ============================================================================

-- Hotels
INSERT INTO hotels (id, name, address_street, address_city, address_state, address_zip) VALUES
    (1, 'Grand Plaza Hotel', '123 Main Street', 'Nashville', 'TN', '37201'),
    (2, 'Riverside Inn', '456 River Road', 'Memphis', 'TN', '38103'),
    (3, 'Mountain View Lodge', '789 Summit Ave', 'Gatlinburg', 'TN', '37738');

-- Reset sequence
SELECT setval('hotels_id_seq', (SELECT MAX(id) FROM hotels));

-- Rooms
INSERT INTO rooms (hotel_id, number, price) VALUES
    (1, 101, 150.00), (1, 102, 150.00), (1, 201, 200.00),
    (1, 202, 250.00), (1, 301, 350.00),
    (2, 101, 100.00), (2, 102, 100.00), (2, 103, 125.00), (2, 201, 175.00),
    (3, 1, 200.00), (3, 2, 200.00), (3, 3, 275.00), (3, 4, 300.00);

-- Room Amenities
INSERT INTO room_amenities (hotel_id, room_number, name) VALUES
    (1, 101, 'WiFi'), (1, 101, 'TV'),
    (1, 102, 'WiFi'), (1, 102, 'TV'), (1, 102, 'Mini Fridge'),
    (1, 201, 'WiFi'), (1, 201, 'TV'), (1, 201, 'Mini Fridge'), (1, 201, 'Balcony'),
    (1, 202, 'WiFi'), (1, 202, 'TV'), (1, 202, 'Mini Fridge'), (1, 202, 'Balcony'), (1, 202, 'Jacuzzi'),
    (1, 301, 'WiFi'), (1, 301, 'TV'), (1, 301, 'Mini Fridge'), (1, 301, 'Balcony'), (1, 301, 'Jacuzzi'), (1, 301, 'Kitchen'),
    (2, 101, 'WiFi'),
    (2, 102, 'WiFi'), (2, 102, 'TV'),
    (2, 103, 'WiFi'), (2, 103, 'TV'), (2, 103, 'Mini Fridge'),
    (2, 201, 'WiFi'), (2, 201, 'TV'), (2, 201, 'Mini Fridge'), (2, 201, 'Balcony'),
    (3, 1, 'WiFi'), (3, 1, 'TV'), (3, 1, 'Fireplace'),
    (3, 2, 'WiFi'), (3, 2, 'TV'), (3, 2, 'Fireplace'),
    (3, 3, 'WiFi'), (3, 3, 'TV'), (3, 3, 'Fireplace'), (3, 3, 'Jacuzzi'),
    (3, 4, 'WiFi'), (3, 4, 'TV'), (3, 4, 'Fireplace'), (3, 4, 'Jacuzzi'), (3, 4, 'Kitchen');

-- Customers
INSERT INTO customers (id, name, email) VALUES
    (1, 'John Smith', 'john.smith@email.com'),
    (2, 'Jane Doe', 'jane.doe@email.com'),
    (3, 'Bob Johnson', 'bob.j@email.com'),
    (4, 'Alice Williams', 'alice.w@email.com'),
    (5, 'Charlie Brown', 'charlie.b@email.com');

SELECT setval('customers_id_seq', (SELECT MAX(id) FROM customers));

-- Customer Phone Numbers
INSERT INTO customer_phone_numbers (customer_id, number) VALUES
    (1, '615-555-0101'), (1, '615-555-0102'),
    (2, '901-555-0201'),
    (3, '865-555-0301'), (3, '865-555-0302'), (3, '865-555-0303'),
    (4, '615-555-0401'),
    (5, '901-555-0501');

-- Bookings
INSERT INTO bookings (id, customer_id, amount, check_in, check_out) VALUES
    (1, 1, 300.00, '2025-10-01', '2025-10-03'),
    (2, 2, 500.00, '2025-10-15', '2025-10-20'),
    (3, 3, 400.00, '2025-11-28', '2025-12-02'),
    (4, 1, 700.00, '2025-11-25', '2025-11-30'),
    (5, 4, 600.00, '2025-12-10', '2025-12-15'),
    (6, 5, 550.00, '2025-12-20', '2025-12-25'),
    (7, 2, 400.00, '2025-12-24', '2025-12-28'),
    (8, 3, 1050.00, '2026-01-01', '2026-01-04');

SELECT setval('bookings_id_seq', (SELECT MAX(id) FROM bookings));

-- Bookings for Rooms
INSERT INTO bookings_for_rooms (hotel_id, room_number, booking_id) VALUES
    (1, 101, 1), (1, 201, 2), (2, 103, 3), (1, 301, 4),
    (3, 3, 5), (3, 4, 6), (2, 201, 7),
    (1, 101, 8), (1, 102, 8), (1, 201, 8);

-- Payments
INSERT INTO payments (id, booking_id, amount, date, method, card_number, card_expiry, card_holder, cash_receipt, online_transaction, online_provider) VALUES
    (1, 1, 300.00, '2025-10-01', 'card', '4111111111111111', '2027-12-01', 'John Smith', NULL, NULL, NULL),
    (2, 2, 500.00, '2025-10-15', 'online', NULL, NULL, NULL, NULL, 'TXN123456789', 'PayPal'),
    (3, 3, 200.00, '2025-11-28', 'cash', NULL, NULL, NULL, 'RCPT-2025-001', NULL, NULL),
    (4, 3, 100.00, '2025-11-29', 'card', '5500000000000004', '2026-08-01', 'Bob Johnson', NULL, NULL, NULL),
    (5, 4, 350.00, '2025-11-20', 'card', '4111111111111111', '2027-12-01', 'John Smith', NULL, NULL, NULL),
    (6, 4, 350.00, '2025-11-25', 'card', '4111111111111111', '2027-12-01', 'John Smith', NULL, NULL, NULL),
    (7, 5, 150.00, '2025-11-15', 'online', NULL, NULL, NULL, NULL, 'TXN987654321', 'Venmo'),
    (8, 7, 200.00, '2025-11-20', 'card', '340000000000009', '2026-05-01', 'Jane Doe', NULL, NULL, NULL),
    (9, 8, 500.00, '2025-12-01', 'online', NULL, NULL, NULL, NULL, 'TXN246813579', 'Stripe');

SELECT setval('payments_id_seq', (SELECT MAX(id) FROM payments));

