const db = require('./connection');
const bcrypt = require('bcryptjs');

async function checkAndCreateAdmin() {
  try {
    console.log('Checking for admin user...');
    
    // Check if admin exists
    const result = await db.query('SELECT * FROM users WHERE username = $1 OR email = $2', ['admin', 'admin@school.com']);
    
    if (result.rows.length > 0) {
      console.log('Admin user found:');
      console.log('Username:', result.rows[0].username);
      console.log('Email:', result.rows[0].email);
      console.log('Role:', result.rows[0].role);
      console.log('\nTesting password...');
      
      // Test password
      const isMatch = await bcrypt.compare('password123', result.rows[0].password_hash);
      if (isMatch) {
        console.log('✅ Password is correct!');
      } else {
        console.log('❌ Password mismatch! Resetting password...');
        const hashedPassword = await bcrypt.hash('password123', 10);
        await db.query(
          'UPDATE users SET password_hash = $1 WHERE username = $2',
          [hashedPassword, 'admin']
        );
        console.log('✅ Password reset successfully!');
      }
    } else {
      console.log('Admin user not found. Creating admin user...');
      const hashedPassword = await bcrypt.hash('password123', 10);
      
      await db.query(
        `INSERT INTO users (username, email, password_hash, full_name, role, school_name) 
         VALUES ($1, $2, $3, $4, $5, $6)`,
        ['admin', 'admin@school.com', hashedPassword, 'Administrator', 'admin', 'Nabha Government School']
      );
      
      console.log('✅ Admin user created successfully!');
      console.log('Username: admin');
      console.log('Password: password123');
    }
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

checkAndCreateAdmin();

