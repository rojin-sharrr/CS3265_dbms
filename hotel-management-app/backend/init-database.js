const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function initializeDatabase() {
  // Connect to default postgres database first
  const setupPool = new Pool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: 'postgres',
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
  });

  try {
    console.log('🔧 Checking if database exists...');
    
    // Check if database exists
    const checkDb = await setupPool.query(
      `SELECT 1 FROM pg_database WHERE datname = $1`,
      [process.env.DB_NAME]
    );

    if (checkDb.rows.length === 0) {
      console.log(`📦 Creating database: ${process.env.DB_NAME}`);
      await setupPool.query(`CREATE DATABASE ${process.env.DB_NAME}`);
      console.log('✅ Database created');
    } else {
      console.log('✅ Database already exists');
    }

    await setupPool.end();

    // Connect to the hotel_management database
    const dbPool = new Pool({
      host: process.env.DB_HOST,
      port: process.env.DB_PORT,
      database: process.env.DB_NAME,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
    });

    console.log('📝 Running schema...');
    const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
    await dbPool.query(schema);
    console.log('✅ Schema created');

    console.log('📊 Seeding data...');
    const seedData = fs.readFileSync(path.join(__dirname, 'seed-data.sql'), 'utf8');
    await dbPool.query(seedData);
    console.log('✅ Data seeded');

    await dbPool.end();
    console.log('🎉 Database initialization complete!');
    
  } catch (error) {
    console.error('❌ Error initializing database:', error);
    process.exit(1);
  }
}

initializeDatabase();

