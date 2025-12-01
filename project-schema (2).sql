-- ============================================================================
-- HOTEL MANAGEMENT DATABASE SCHEMA
-- ============================================================================
-- This schema implements a comprehensive hotel management system with:
-- - Strong entities: Hotel, Customer, Booking, Payment
-- - Weak entities: room_amenities, customer_phone_numbers
-- - Composite attributes: hotel address (street, city, state, zip)
-- - Multivalued attributes: phone numbers, room amenities
-- - Superclass/Subclass specialization: Payment (Card, Cash, Online)
-- - M:N relationship: Booking-Room through bookings_for_rooms junction table
-- ============================================================================

-- ============================================================================
-- HOTEL ENTITY (Strong Entity)
-- ============================================================================
-- Represents hotels in the system
-- Composite attribute: address is decomposed into street, city, state, zip
-- Relationship: 1:N with rooms (one hotel has many rooms)
CREATE TABLE `hotels`(
    `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(255) NOT NULL,
    -- Composite attribute: Address broken into components
    `address_street` VARCHAR(255) NOT NULL,
    `address_city` VARCHAR(255) NOT NULL,
    `address_state` CHAR(2) NOT NULL,
    `address_zip` VARCHAR(10) NOT NULL
);

-- ============================================================================
-- ROOM ENTITY (Strong Entity with identifying relationship to Hotel)
-- ============================================================================
-- Represents individual rooms within hotels
-- Composite primary key (hotel_id, number) - room number unique per hotel
-- Relationship: N:1 with hotels, M:N with bookings
CREATE TABLE `rooms`(
    `hotel_id` BIGINT UNSIGNED NOT NULL,
    `number` SMALLINT UNSIGNED NOT NULL,
    `price` DECIMAL(8, 2) NOT NULL,
    PRIMARY KEY (`hotel_id`, `number`),
    FOREIGN KEY (`hotel_id`) REFERENCES `hotels`(`id`) ON DELETE CASCADE
);

-- ============================================================================
-- ROOM_AMENITIES (WEAK ENTITY - depends on Room for existence)
-- ============================================================================
-- Weak entity that cannot exist without its owner entity (Room)
-- Represents multivalued attribute "amenities" from Room entity
-- Examples: WiFi, TV, Mini Fridge, Balcony, Jacuzzi, Kitchen
-- Primary key includes owner's key (hotel_id, room_number) + discriminator (name)
CREATE TABLE `room_amenities`(
    `hotel_id` BIGINT UNSIGNED NOT NULL,
    `room_number` SMALLINT UNSIGNED NOT NULL,
    `name` VARCHAR(255) NOT NULL,
    PRIMARY KEY (`hotel_id`, `room_number`, `name`),
    FOREIGN KEY (`hotel_id`, `room_number`) REFERENCES `rooms`(`hotel_id`, `number`) ON DELETE CASCADE
);

-- ============================================================================
-- CUSTOMER ENTITY (Strong Entity)
-- ============================================================================
-- Represents customers who make bookings
-- Relationship: 1:N with bookings (one customer can have many bookings)
CREATE TABLE `customers`(
    `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(255) NOT NULL,
    `email` VARCHAR(255) NOT NULL UNIQUE
);

-- ============================================================================
-- CUSTOMER_PHONE_NUMBERS (WEAK ENTITY - depends on Customer)
-- ============================================================================
-- Weak entity representing multivalued attribute "phone_numbers"
-- A customer can have multiple phone numbers
-- Cannot exist without the customer entity
CREATE TABLE `customer_phone_numbers`(
    `customer_id` BIGINT UNSIGNED NOT NULL,
    `number` VARCHAR(20) NOT NULL,
    PRIMARY KEY (`customer_id`, `number`),
    FOREIGN KEY (`customer_id`) REFERENCES `customers`(`id`) ON DELETE CASCADE
);

-- ============================================================================
-- BOOKING ENTITY (Strong Entity)
-- ============================================================================
-- Represents customer reservations
-- Relationships: N:1 with customers, M:N with rooms, 1:N with payments
-- Indexed on dates for efficient availability queries
CREATE TABLE `bookings`(
    `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `customer_id` BIGINT UNSIGNED NOT NULL,
    `amount` DECIMAL(10, 2) NOT NULL,
    `check_in` DATE NOT NULL,
    `check_out` DATE NOT NULL,
    FOREIGN KEY (`customer_id`) REFERENCES `customers`(`id`) ON DELETE CASCADE,
    INDEX (`check_in`, `check_out`)
);

-- ============================================================================
-- BOOKINGS_FOR_ROOMS (M:N Relationship between Booking and Room)
-- ============================================================================
-- Junction table implementing many-to-many relationship
-- One booking can include multiple rooms, one room can be in many bookings
CREATE TABLE `bookings_for_rooms`(
    `hotel_id` BIGINT UNSIGNED NOT NULL,
    `room_number` SMALLINT UNSIGNED NOT NULL,
    `booking_id` BIGINT UNSIGNED NOT NULL,
    PRIMARY KEY (`hotel_id`, `room_number`, `booking_id`),
    FOREIGN KEY (`hotel_id`, `room_number`) REFERENCES `rooms`(`hotel_id`, `number`) ON DELETE CASCADE,
    FOREIGN KEY (`booking_id`) REFERENCES `bookings`(`id`) ON DELETE CASCADE
);

-- ============================================================================
-- PAYMENT ENTITY (Strong Entity with SUPERCLASS/SUBCLASS SPECIALIZATION)
-- ============================================================================
-- Implements ISA hierarchy: Payment has three subtypes (Card, Cash, Online)
-- Specialization is implemented using single-table approach with:
-- - Discriminator attribute: method (ENUM: 'card', 'cash', 'online')
-- - Subclass-specific attributes are nullable:
--   * Card Payment: card_number, card_expiry, card_holder
--   * Cash Payment: cash_receipt
--   * Online Payment: online_transaction, online_provider
-- 
-- Design choice: Single table chosen over multiple tables for simpler queries
-- Constraint: Only attributes for the specified method should be populated
-- DELETE RESTRICT prevents deleting bookings that have payments
CREATE TABLE `payments`(
    `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `booking_id` BIGINT UNSIGNED NOT NULL,
    `amount` DECIMAL(10, 2) NOT NULL,
    `date` DATE NOT NULL,
    -- Discriminator for specialization
    `method` ENUM('card', 'cash', 'online') NOT NULL,
    -- Card Payment subclass attributes
    `card_number` CHAR(16),
    `card_expiry` DATE,
    `card_holder` VARCHAR(255),
    -- Cash Payment subclass attributes
    `cash_receipt` VARCHAR(255),
    -- Online Payment subclass attributes
    `online_transaction` VARCHAR(255),
    `online_provider` VARCHAR(255),
    FOREIGN KEY (`booking_id`) REFERENCES `bookings`(`id`) ON DELETE RESTRICT,
    INDEX (`date`)
);