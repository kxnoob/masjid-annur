/**
 * Database Helper Module
 * Provides utility functions for database operations
 */

const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const DB_PATH = path.join(__dirname, 'masjid_annur.db');

// Create database connection
const getDB = () => {
  return new sqlite3.Database(DB_PATH, (err) => {
    if (err) {
      console.error('Error connecting to database:', err);
    }
  });
};

// Promisified query methods
const db = {
  // Get single row
  get: (sql, params = []) => {
    return new Promise((resolve, reject) => {
      const database = getDB();
      database.get(sql, params, (err, row) => {
        database.close();
        if (err) reject(err);
        else resolve(row);
      });
    });
  },

  // Get all rows
  all: (sql, params = []) => {
    return new Promise((resolve, reject) => {
      const database = getDB();
      database.all(sql, params, (err, rows) => {
        database.close();
        if (err) reject(err);
        else resolve(rows);
      });
    });
  },

  // Run query (insert, update, delete)
  run: (sql, params = []) => {
    return new Promise((resolve, reject) => {
      const database = getDB();
      database.run(sql, params, function(err) {
        database.close();
        if (err) reject(err);
        else resolve({ id: this.lastID, changes: this.changes });
      });
    });
  },

  // Execute multiple statements
  exec: (sql) => {
    return new Promise((resolve, reject) => {
      const database = getDB();
      database.exec(sql, (err) => {
        database.close();
        if (err) reject(err);
        else resolve();
      });
    });
  }
};

module.exports = db;
