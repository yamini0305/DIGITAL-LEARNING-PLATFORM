const fs = require('fs');
const path = require('path');
const db = require('./connection');

async function migrate() {
  try {
    console.log('Starting database migration...');

    const schemaPath = path.join(__dirname, 'schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');

    // Split by semicolon and execute each statement
    const statements = schema
      .split(';')
      .map(s => s.trim())
      .filter(s => s.length > 0);

    for (const statement of statements) {
      try {
        await db.query(statement);
      } catch (error) {
        // Ignore "already exists" errors
        if (!error.message.includes('already exists') && !error.message.includes('duplicate column')) {
          console.error('Migration error:', error.message);
        }
      }
    }

    console.log('Database migration completed successfully!');

    // Insert sample data
    await insertSampleData();

    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

async function insertSampleData() {
  try {
    console.log('Inserting sample data...');

    // Check if data already exists
    const userCheck = await db.query('SELECT COUNT(*) as count FROM users');
    if (userCheck.rows[0].count > 0) {
      console.log('Sample data already exists, skipping...');
      return;
    }

    const bcrypt = require('bcryptjs');
    const hashedPassword = await bcrypt.hash('password123', 10);

    // Insert sample admin
    const adminResult = await db.query(
      `INSERT INTO users (username, email, password_hash, full_name, role, school_name) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      ['admin', 'admin@school.com', hashedPassword, 'Administrator', 'admin', 'Nabha Government School']
    );
    const adminId = adminResult.lastID;

    // Insert sample teacher
    const teacherResult = await db.query(
      `INSERT INTO users (username, email, password_hash, full_name, role, school_name) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      ['teacher1', 'teacher@school.com', hashedPassword, 'Teacher One', 'teacher', 'Nabha Government School']
    );
    const teacherId = teacherResult.lastID;

    // Insert sample courses
    const course1 = await db.query(
      `INSERT INTO courses (title, description, category, language, created_by) 
       VALUES (?, ?, ?, ?, ?)`,
      [
        'Digital Literacy Basics',
        'Learn the fundamentals of using computers and digital devices',
        'Digital Literacy',
        'en',
        adminId
      ]
    );
    const course1Id = course1.lastID; // Accessing lastID from the result object

    const course2 = await db.query(
      `INSERT INTO courses (title, description, category, language, created_by) 
       VALUES (?, ?, ?, ?, ?)`,
      [
        'Computer Fundamentals',
        'Introduction to computer hardware and software',
        'Computer Science',
        'en',
        teacherId
      ]
    );
    const course2Id = course2.lastID; // Accessing lastID from the result object

    // Insert sample lessons
    await db.query(
      `INSERT INTO lessons (course_id, title, description, content, lesson_type, order_index, duration_minutes) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        course1Id,
        'Introduction to Computers',
        'Learn what computers are and how they work',
        'Computers are electronic devices that process data. They consist of hardware (physical components) and software (programs).',
        'text',
        1,
        15
      ]
    );

    await db.query(
      `INSERT INTO lessons (course_id, title, description, content, lesson_type, order_index, duration_minutes) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        course1Id,
        'Using a Mouse and Keyboard',
        'Master the basic input devices',
        'The mouse and keyboard are primary input devices. Practice clicking, typing, and navigating.',
        'interactive',
        2,
        20
      ]
    );

    await db.query(
      `INSERT INTO lessons (course_id, title, description, content, lesson_type, order_index, duration_minutes) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        course2Id,
        'Computer Hardware',
        'Understanding computer components',
        'Learn about CPU, RAM, storage, and other hardware components.',
        'text',
        1,
        15
      ]
    );

    console.log('Sample data inserted successfully!');
  } catch (error) {
    console.error('Error inserting sample data:', error.message);
  }
}

if (require.main === module) {
  migrate();
}

module.exports = { migrate };
