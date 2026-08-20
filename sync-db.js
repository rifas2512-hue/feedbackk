require('dotenv').config();
const { sequelize } = require('./src/config/database');
const models = require('./src/models');

async function syncDatabase() {
  console.log('🔄 Syncing database tables...');
  
  try {
    // First, drop all tables
    console.log('🗑️ Dropping existing tables...');
    await sequelize.drop();
    console.log('✅ Tables dropped successfully');
    
    // Then sync with force
    console.log('📝 Creating new tables...');
    await sequelize.sync({ force: true });
    console.log('✅ Database tables created successfully!');
    
    // List all tables
    const tables = Object.keys(models);
    console.log('📊 Tables created:', tables.join(', '));
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Database sync failed:', error.message);
    if (error.message.includes('relation')) {
      console.log('💡 Trying to drop tables first...');
      try {
        await sequelize.drop();
        await sequelize.sync({ force: true });
        console.log('✅ Database recreated successfully!');
        process.exit(0);
      } catch (err) {
        console.error('❌ Still failed:', err.message);
        process.exit(1);
      }
    }
    process.exit(1);
  }
}

syncDatabase();
