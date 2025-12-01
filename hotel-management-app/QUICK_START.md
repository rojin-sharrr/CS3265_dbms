# 🚀 Quick Start Guide

## Prerequisites Check

```bash
# Verify Node.js is installed
node --version
# Should show v18 or higher

# Verify PostgreSQL is installed
psql --version
# Should show PostgreSQL 12 or higher
```

## Setup in 5 Minutes

### 1. Start PostgreSQL (if not running)

**macOS:**
```bash
brew services start postgresql@14
```

**Linux:**
```bash
sudo systemctl start postgresql
```

**Windows:**
- Start PostgreSQL from Services or pgAdmin

### 2. Backend Setup & Start

```bash
# Navigate to backend
cd hotel-management-app/backend

# Install packages
npm install

# Initialize database (creates tables & sample data)
npm run init-db

# Start server
npm run dev
```

✅ Backend running at: **http://localhost:5000**

### 3. Frontend Setup & Start

**Open NEW terminal window:**

```bash
# Navigate to frontend
cd hotel-management-app/frontend

# Install packages
npm install

# Start Next.js app
npm run dev
```

✅ Frontend running at: **http://localhost:3000**

### 4. Open Application

Open browser and visit: **http://localhost:3000**

## 🎯 Quick Demo Checklist

Test each requirement:

### ✅ INSERT Operations
1. Go to **Hotels** → Click "➕ Add Hotel"
2. Go to **Customers** → Click "➕ Add Customer"
3. Go to **Bookings** → Click "➕ Create Booking"

### ✅ DELETE Operations
1. Go to **Bookings** → Click "Cancel" on any booking
2. Go to **Rooms** → Select hotel → Click "Delete" on a room

### ✅ MODIFY Operations
1. Go to **Rooms** → Add/Update room price

### ✅ Simple Query
1. Go to **Hotels** → View all hotels (simple SELECT)

### ✅ JOIN Query
1. Go to **Bookings** → "Create Booking" → "Search Available Rooms"
   - Joins: rooms, hotels, bookings

### ✅ AGGREGATION Query
1. Go to **Reports** → "Revenue Report" → Generate
   - Shows SUM, COUNT, GROUP BY

## 🛠️ Troubleshooting

### "Database does not exist"
```bash
cd backend
npm run init-db
```

### "Port 5000 already in use"
```bash
# Kill process on port 5000
lsof -ti:5000 | xargs kill -9

# Or change port in backend/.env:
# PORT=5001
```

### "Connection refused"
```bash
# Check if PostgreSQL is running
brew services list  # macOS
sudo systemctl status postgresql  # Linux
```

### Fresh Reset
```bash
# Backend: Drop and recreate database
psql postgres -c "DROP DATABASE IF EXISTS hotel_management;"
cd backend
npm run init-db

# Frontend: Clear cache
cd frontend
rm -rf .next node_modules
npm install
```

## 📞 Database Connection

**Default settings in `backend/.env`:**
```
DB_HOST=localhost
DB_PORT=5432
DB_NAME=hotel_management
DB_USER=postgres
DB_PASSWORD=postgres
```

**If you need to change:**
1. Edit `backend/.env`
2. Restart backend server

## ✅ Success Indicators

- ✅ Backend: See "🚀 Server running on http://localhost:5000"
- ✅ Frontend: See "✓ Ready in Xms"
- ✅ Database: See "✅ Connected to PostgreSQL database"

## 📊 Sample Data Included

The system comes pre-loaded with:
- 3 Hotels (Nashville, Memphis, Gatlinburg)
- 13 Rooms across hotels
- 5 Customers with phone numbers
- 8 Bookings (various statuses)
- 9 Payments (card, cash, online)

## 🎓 For Demo Presentation

1. **Start with Home Page** - Show system overview
2. **Hotels Module** - Demonstrate INSERT operation
3. **Rooms Module** - Show room management
4. **Customers Module** - Demonstrate multivalued attributes
5. **Bookings Module** - Show complex JOIN query (search rooms)
6. **Payments Module** - Demonstrate subclass specialization
7. **Reports Module** - Show AGGREGATION queries

Good luck with your demo! 🚀

