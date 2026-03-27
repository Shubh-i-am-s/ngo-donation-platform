import pool from './config/db.js';

async function run() {
  try {
    try {
      await pool.query("ALTER TABLE NGOs ADD COLUMN latitude DECIMAL(10, 8)");
      console.log("Added latitude");
    } catch (e) {
      if (e.code !== 'ER_DUP_FIELDNAME') console.error(e);
    }
    
    try {
      await pool.query("ALTER TABLE NGOs ADD COLUMN longitude DECIMAL(11, 8)");
      console.log("Added longitude");
    } catch (e) {
      if (e.code !== 'ER_DUP_FIELDNAME') console.error(e);
    }
    
    console.log("Migration successful");
  } catch (e) {
    console.error(e);
  } finally {
    process.exit(0);
  }
}
run();
