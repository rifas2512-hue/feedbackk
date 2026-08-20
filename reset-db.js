require('dotenv').config();
const { sequelize } = require('./src/config/database');

async function resetDatabase() {
  console.log('🔄 Resetting database...');
  
  try {
    // Drop all tables with CASCADE
    await sequelize.query(`
      DO $$ 
      DECLARE 
        r RECORD;
      BEGIN
        FOR r IN (SELECT tablename FROM pg_tables WHERE schemaname = 'public') 
        LOOP
          EXECUTE 'DROP TABLE IF EXISTS ' || quote_ident(r.tablename) || ' CASCADE';
        END LOOP;
      END $$;
    `);
    console.log('✅ All tables dropped');
    
    // Sync database
    await sequelize.sync({ force: true });
    console.log('✅ Database synced successfully!');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Reset failed:', error.message);
    process.exit(1);
  }
}

resetDatabase();
