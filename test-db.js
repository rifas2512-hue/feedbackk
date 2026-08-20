require('dotenv').config();
const { sequelize } = require('./src/config/database');

async function testDatabase() {
  console.log('🔍 Testing database connection...');
  console.log('📊 Database URL:', process.env.DATABASE_URL ? '✅ Set' : '❌ Not set');
  
  if (!process.env.DATABASE_URL) {
    console.error('❌ DATABASE_URL is not set in .env file');
    process.exit(1);
  }

  try {
    await sequelize.authenticate();
    console.log('✅ Database connected successfully!');
    
    // Test create a table
    await sequelize.sync({ force: false });
    console.log('✅ Tables synced successfully!');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    if (error.message.includes('getaddrinfo')) {
      console.log('💡 Check your internet connection and DATABASE_URL');
    }
    if (error.message.includes('password')) {
      console.log('💡 Check your database password');
    }
    process.exit(1);
  }
}

testDatabase();
