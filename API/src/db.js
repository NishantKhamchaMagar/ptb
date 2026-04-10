const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, '../database/students.db');
const db = new sqlite3.Database(dbPath);

// Initialize database with 20+ realistic records
db.serialize(() => {
  db.run(`DROP TABLE IF EXISTS students`);
  
  db.run(`
    CREATE TABLE students (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      firstName TEXT NOT NULL,
      lastName TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      course TEXT NOT NULL,
      year INTEGER NOT NULL,
      gpa REAL NOT NULL,
      status TEXT DEFAULT 'active'
    )
  `);

  const students = [
    ['John', 'Smith', 'john.smith@university.com', 'Computer Science', 3, 3.8, 'active'],
    ['Emma', 'Johnson', 'emma.j@university.com', 'Software Engineering', 4, 3.9, 'active'],
    ['Michael', 'Brown', 'michael.brown@university.com', 'Data Science', 2, 3.5, 'active'],
    ['Sarah', 'Davis', 'sarah.davis@university.com', 'Computer Science', 1, 4.0, 'active'],
    ['James', 'Wilson', 'james.wilson@university.com', 'Cybersecurity', 3, 3.2, 'active'],
    ['Emily', 'Martinez', 'emily.m@university.com', 'Software Engineering', 2, 3.7, 'active'],
    ['David', 'Anderson', 'david.a@university.com', 'Data Science', 4, 3.6, 'graduated'],
    ['Jessica', 'Taylor', 'jessica.t@university.com', 'Computer Science', 3, 3.4, 'active'],
    ['Daniel', 'Thomas', 'daniel.t@university.com', 'Cybersecurity', 1, 3.9, 'active'],
    ['Laura', 'Jackson', 'laura.j@university.com', 'Software Engineering', 2, 3.3, 'active'],
    ['Robert', 'White', 'robert.w@university.com', 'Data Science', 3, 3.1, 'active'],
    ['Maria', 'Harris', 'maria.h@university.com', 'Computer Science', 4, 3.8, 'active'],
    ['Charles', 'Martin', 'charles.m@university.com', 'Cybersecurity', 2, 3.5, 'active'],
    ['Patricia', 'Thompson', 'patricia.t@university.com', 'Software Engineering', 3, 3.9, 'active'],
    ['Thomas', 'Garcia', 'thomas.g@university.com', 'Data Science', 1, 3.6, 'active'],
    ['Jennifer', 'Martinez', 'jennifer.m@university.com', 'Computer Science', 2, 3.7, 'active'],
    ['Christopher', 'Robinson', 'chris.r@university.com', 'Cybersecurity', 4, 3.4, 'active'],
    ['Linda', 'Clark', 'linda.c@university.com', 'Software Engineering', 1, 4.0, 'active'],
    ['Paul', 'Rodriguez', 'paul.r@university.com', 'Data Science', 3, 3.2, 'active'],
    ['Karen', 'Lewis', 'karen.l@university.com', 'Computer Science', 2, 3.5, 'active']
  ];

  const insertStmt = db.prepare(`INSERT INTO students (firstName, lastName, email, course, year, gpa, status) VALUES (?, ?, ?, ?, ?, ?, ?)`);
  students.forEach(student => insertStmt.run(student));
  insertStmt.finalize();
});

module.exports = db;