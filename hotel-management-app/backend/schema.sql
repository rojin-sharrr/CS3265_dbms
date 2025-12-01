-- ============================================================================
-- HOTEL MANAGEMENT DATABASE SCHEMA (PostgreSQL Version)
-- ============================================================================
-- Converted from MySQL to PostgreSQL syntax
-- ============================================================================

-- Drop existing tables if they exist
DROP TABLE IF EXISTS payments CASCADE;
DROP TABLE IF EXISTS bookings_for_rooms CASCADE;
DROP TABLE IF EXISTS bookings CASCADE;
DROP TABLE IF EXISTS customer_phone_numbers CASCADE;
DROP TABLE IF EXISTS customers CASCADE;
DROP TABLE IF EXISTS room_amenities CASCADE;
DROP TABLE IF EXISTS rooms CASCADE;
DROP TABLE IF EXISTS hotels CASCADE;

-- Create ENUM type for payment methods
CREATE TYPE payment_method AS ENUM ('card', 'cash', 'online');

-- ============================================================================
-- HOTEL ENTITY (Strong Entity)
-- ============================================================================
CREATE TABLE hotels(
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    address_street VARCHAR(255) NOT NULL,
    address_city VARCHAR(255) NOT NULL,
    address_state CHAR(2) NOT NULL,
    address_zip VARCHAR(10) NOT NULL
);

-- ============================================================================
-- ROOM ENTITY (Strong Entity with identifying relationship to Hotel)
-- ============================================================================
CREATE TABLE rooms(
    hotel_id BIGINT NOT NULL,
    number SMALLINT NOT NULL,
    price DECIMAL(8, 2) NOT NULL,
    PRIMARY KEY (hotel_id, number),
    FOREIGN KEY (hotel_id) REFERENCES hotels(id) ON DELETE CASCADE
);

-- ============================================================================
-- ROOM_AMENITIES (WEAK ENTITY - depends on Room for existence)
-- ============================================================================
CREATE TABLE room_amenities(
    hotel_id BIGINT NOT NULL,
    room_number SMALLINT NOT NULL,
    name VARCHAR(255) NOT NULL,
    PRIMARY KEY (hotel_id, room_number, name),
    FOREIGN KEY (hotel_id, room_number) REFERENCES rooms(hotel_id, number) ON DELETE CASCADE
);

-- ============================================================================
-- CUSTOMER ENTITY (Strong Entity)
-- ============================================================================
CREATE TABLE customers(
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE
);

-- ============================================================================
-- CUSTOMER_PHONE_NUMBERS (WEAK ENTITY - depends on Customer)
-- ============================================================================
CREATE TABLE customer_phone_numbers(
    customer_id BIGINT NOT NULL,
    number VARCHAR(20) NOT NULL,
    PRIMARY KEY (customer_id, number),
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE
);

-- ============================================================================
-- BOOKING ENTITY (Strong Entity)
-- ============================================================================
CREATE TABLE bookings(
    id BIGSERIAL PRIMARY KEY,
    customer_id BIGINT NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    check_in DATE NOT NULL,
    check_out DATE NOT NULL,
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE
);

CREATE INDEX idx_bookings_dates ON bookings(check_in, check_out);

-- ============================================================================
-- BOOKINGS_FOR_ROOMS (M:N Relationship between Booking and Room)
-- ============================================================================
CREATE TABLE bookings_for_rooms(
    hotel_id BIGINT NOT NULL,
    room_number SMALLINT NOT NULL,
    booking_id BIGINT NOT NULL,
    PRIMARY KEY (hotel_id, room_number, booking_id),
    FOREIGN KEY (hotel_id, room_number) REFERENCES rooms(hotel_id, number) ON DELETE CASCADE,
    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE
);

-- ============================================================================
-- PAYMENT ENTITY (Superclass/Subclass Specialization)
-- ============================================================================
CREATE TABLE payments(
    id BIGSERIAL PRIMARY KEY,
    booking_id BIGINT NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    date DATE NOT NULL,
    method payment_method NOT NULL,
    -- Card Payment subclass attributes
    card_number CHAR(16),
    card_expiry DATE,
    card_holder VARCHAR(255),
    -- Cash Payment subclass attributes
    cash_receipt VARCHAR(255),
    -- Online Payment subclass attributes
    online_transaction VARCHAR(255),
    online_provider VARCHAR(255),
    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE RESTRICT
);

CREATE INDEX idx_payments_date ON payments(date);

