# 🏨 Hotel Management System

A full-stack web application for comprehensive hotel operations management, developed for Database Project Phase 3.

## 🎯 Project Overview

This system provides complete hotel management capabilities including:
- ✅ Hotel and room inventory management
- ✅ Customer registration and tracking
- ✅ Booking creation and modification
- ✅ Payment processing (card, cash, online)
- ✅ Business analytics and reporting

## 🛠️ Technology Stack

### Backend
- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** PostgreSQL
- **ORM:** Native `pg` driver

### Frontend
- **Framework:** Next.js 14 (React)
- **Styling:** Custom CSS
- **API Client:** Fetch API

## 📋 Prerequisites

Before running this application, ensure you have:

1. **Node.js** (v18 or higher)
   ```bash
   node --version
   ```

2. **PostgreSQL** (v14 or higher)
   ```bash
   psql --version
   ```

3. **npm** or **yarn**
   ```bash
   npm --version
   ```

## 🚀 Installation & Setup

### Step 1: Install PostgreSQL (if not already installed)

#### macOS (using Homebrew):
```bash
brew install postgresql@14
brew services start postgresql@14
```

#### Ubuntu/Debian:
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

#### Windows:
Download and install from [PostgreSQL Official Website](https://www.postgresql.org/download/windows/)

### Step 2: Create Database User

```bash
# Access PostgreSQL
psql postgres

# Create user (if needed)
CREATE USER postgres WITH PASSWORD 'postgres';
ALTER USER postgres WITH SUPERUSER;

# Exit
\q
```

### Step 3: Backend Setup

```bash
# Navigate to backend directory
cd hotel-management-app/backend

# Install dependencies
npm install

# Configure database connection
# Edit .env file and set your PostgreSQL credentials:
# DB_PASSWORD=your_actual_password

# Initialize database (creates database, tables, and seed data)
npm run init-db

# Start backend server
npm run dev
```

Backend will run on: **http://localhost:5000**

### Step 4: Frontend Setup

Open a **new terminal window**:

```bash
# Navigate to frontend directory
cd hotel-management-app/frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend will run on: **http://localhost:3000**

## 🎮 Usage

1. Open your browser and go to: **http://localhost:3000**

2. Navigate through different modules:
   - **🏨 Hotels** - Add/view/delete hotels
   - **🛏️ Rooms** - Manage rooms and amenities
   - **👥 Customers** - Register customers with phone numbers
   - **📅 Bookings** - Create reservations and search available rooms
   - **💳 Payments** - Record payments (card, cash, online)
   - **📊 Reports** - View revenue and unpaid bookings

## 📊 Demo Operations (Rubric Requirements)

### ✅ INSERT Operations
- Add Hotel
- Register Customer
- Create Booking
- Record Payment
- Add Room

### ✅ DELETE Operations
- Cancel Booking
- Delete Room (with validation)

### ✅ MODIFY Operations
- Update Booking
- Update Room Price

### ✅ Simple Queries
- List all Hotels
- List all Customers

### ✅ JOIN Queries
- Search Available Rooms (joins rooms, hotels, bookings)
- Customer Itinerary (joins bookings, customers, rooms)
- Unpaid Bookings (joins bookings, customers, payments)

### ✅ AGGREGATION Queries
- Revenue Report (SUM, GROUP BY)
- Room Statistics (COUNT, AVG, MIN, MAX)
- Outstanding Balance Calculation (SUM, arithmetic)

## 📁 Project Structure

```
hotel-management-app/
├── backend/
│   ├── routes/          # API endpoints
│   │   ├── hotels.js
│   │   ├── rooms.js
│   │   ├── customers.js
│   │   ├── bookings.js
│   │   ├── payments.js
│   │   └── reports.js
│   ├── database.js      # PostgreSQL connection
│   ├── schema.sql       # Database schema
│   ├── seed-data.sql    # Sample data
│   ├── init-database.js # DB initialization script
│   ├── server.js        # Express server
│   └── package.json
│
└── frontend/
    ├── app/
    │   ├── hotels/      # Hotels page
    │   ├── rooms/       # Rooms page
    │   ├── customers/   # Customers page
    │   ├── bookings/    # Bookings page
    │   ├── payments/    # Payments page
    │   ├── reports/     # Reports page
    │   ├── layout.js    # Root layout
    │   ├── page.js      # Home page
    │   └── globals.css  # Global styles
    ├── components/
    │   └── Navigation.js
    ├── lib/
    │   └── api.js       # API client
    └── package.json
```

## 🗄️ Database Schema

### Entities
1. **hotels** - Hotel properties (Strong Entity)
2. **rooms** - Room inventory (Strong Entity)
3. **room_amenities** - WEAK ENTITY (depends on rooms)
4. **customers** - Customer information (Strong Entity)
5. **customer_phone_numbers** - WEAK ENTITY (multivalued attribute)
6. **bookings** - Reservations (Strong Entity)
7. **bookings_for_rooms** - M:N Relationship (Booking ↔ Room)
8. **payments** - Payment records with SUPERCLASS/SUBCLASS specialization

### Key Features
- ✅ Composite attributes (hotel address)
- ✅ Multivalued attributes (phone numbers, amenities)
- ✅ Weak entities (room_amenities, customer_phone_numbers)
- ✅ Superclass/Subclass (Payment → Card/Cash/Online)
- ✅ Foreign key constraints with CASCADE and RESTRICT
- ✅ Indexes on frequently queried columns

## 🔧 Troubleshooting

### Backend won't start
```bash
# Check if PostgreSQL is running
brew services list  # macOS
sudo systemctl status postgresql  # Linux

# Verify database exists
psql -U postgres -l

# Re-initialize database
cd backend
npm run init-db
```

### Frontend can't connect to backend
```bash
# Ensure backend is running on port 5000
curl http://localhost:5000/api/health

# Check frontend API configuration
# frontend/lib/api.js should point to http://localhost:5000/api
```

### Database connection errors
- Verify PostgreSQL credentials in `backend/.env`
- Ensure PostgreSQL service is running
- Check firewall settings

## 📝 API Endpoints

### Hotels
- `GET /api/hotels` - List all hotels
- `POST /api/hotels` - Create hotel
- `DELETE /api/hotels/:id` - Delete hotel

### Rooms
- `GET /api/rooms/hotel/:hotelId` - Get rooms by hotel
- `GET /api/rooms/available?check_in=&check_out=` - Search available rooms
- `POST /api/rooms` - Create/update room
- `DELETE /api/rooms/:hotelId/:roomNumber` - Delete room

### Customers
- `GET /api/customers` - List all customers
- `POST /api/customers` - Register customer
- `PUT /api/customers/:id` - Update customer

### Bookings
- `GET /api/bookings` - List all bookings
- `GET /api/bookings/customer/:customerId` - Get customer itinerary
- `POST /api/bookings` - Create booking
- `PUT /api/bookings/:id` - Modify booking
- `DELETE /api/bookings/:id` - Cancel booking

### Payments
- `GET /api/payments` - List all payments
- `GET /api/payments/booking/:bookingId` - Get payments for booking
- `POST /api/payments` - Record payment

### Reports
- `GET /api/reports/unpaid-bookings` - Unpaid bookings report
- `GET /api/reports/revenue?start_date=&end_date=` - Revenue report
- `GET /api/reports/room-stats` - Room statistics
- `GET /api/reports/occupancy?start_date=&end_date=` - Occupancy report

## 👨‍💻 Development

### Run in Development Mode

Backend:
```bash
cd backend
npm run dev  # Uses nodemon for auto-reload
```

Frontend:
```bash
cd frontend
npm run dev  # Next.js hot reload
```

### Production Build

```bash
# Frontend
cd frontend
npm run build
npm start
```

## 📄 License

This project is developed for educational purposes as part of Database Project Phase 3.

## 🙏 Acknowledgments

- Database design based on hotel management industry standards
- UI inspired by modern web application design patterns
- Built with best practices for full-stack development

---

**For any issues or questions, please refer to the troubleshooting section or contact the development team.**

