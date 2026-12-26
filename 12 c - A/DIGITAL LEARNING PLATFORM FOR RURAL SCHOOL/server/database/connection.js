const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dotenv = require('dotenv');

dotenv.config();

const dbPath = path.join(__dirname, 'digital_learning.sqlite');

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database ' + dbPath, err.message);
  } else {
    console.log('Connected to the SQLite database.');
    db.exec('PRAGMA foreign_keys = ON;', (err) => {
        if (err) {
            console.error('Pragma statement failed: ', err);
        }
    });
  }
});

// Helper function to execute queries
// Wraps sqlite3 functions to return Promises, simulating pg interface
const query = (text, params = []) => {
    return new Promise((resolve, reject) => {
        const start = Date.now();
        
        // rudimentary conversion of $n syntax to ? syntax
        // SQLite uses ? for parameters, PG uses $1, $2, etc.
        // This regex replaces $1, $2... with ?
        const sql = text.replace(/\$\d+/g, '?');

        // Check if it's a SELECT query
        if (text.trim().toUpperCase().startsWith('SELECT')) {
            db.all(sql, params, function(err, rows) {
                if (err) {
                    console.error('Query error', { text, error: err.message });
                    reject(err);
                } else {
                    const duration = Date.now() - start;
                    console.log('Executed query', { text, duration, rows: rows.length });
                    resolve({ rows: rows, rowCount: rows.length });
                }
            });
        } else {
            // INSERT, UPDATE, DELETE
            db.run(sql, params, function(err) {
                if (err) {
                    console.error('Query error', { text, error: err.message });
                    reject(err);
                } else {
                    const duration = Date.now() - start;
                    console.log('Executed query', { text, duration });
                    // emulate pg response. 'this' contains changes and lastID
                    resolve({ 
                        rows: [], 
                        rowCount: this.changes, 
                        rowsAffected: this.changes,
                        lastID: this.lastID 
                    });
                }
            });
        }
    });
};

module.exports = {
  query,
  db,
};
