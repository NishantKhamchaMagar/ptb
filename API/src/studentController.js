const db = require('./db');

/**
 * @api {get} /students Get all students
 * @apiName GetStudents
 * @apiGroup Students
 */
const getAllStudents = (req, res) => {
  db.all('SELECT * FROM students', (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
};

/**
 * @api {get} /students/:id Get student by ID
 * @apiName GetStudent
 * @apiGroup Students
 */
const getStudentById = (req, res) => {
  const { id } = req.params;
  db.get('SELECT * FROM students WHERE id = ?', [id], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!row) {
      return res.status(404).json({ error: 'Student not found' });
    }
    res.json(row);
  });
};

/**
 * @api {post} /students Create a new student
 * @apiName CreateStudent
 * @apiGroup Students
 */
const createStudent = (req, res) => {
  const { firstName, lastName, email, course, year, gpa, status = 'active' } = req.body;
  
  if (!firstName || !lastName || !email || !course || !year || !gpa) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  db.run(
    `INSERT INTO students (firstName, lastName, email, course, year, gpa, status) 
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [firstName, lastName, email, course, year, gpa, status],
    function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.status(201).json({ 
        id: this.lastID, 
        firstName, 
        lastName, 
        email, 
        course, 
        year, 
        gpa, 
        status 
      });
    }
  );
};

/**
 * @api {put} /students/:id Update a student
 * @apiName UpdateStudent
 * @apiGroup Students
 */
const updateStudent = (req, res) => {
  const { id } = req.params;
  const { firstName, lastName, email, course, year, gpa, status } = req.body;

  db.run(
    `UPDATE students SET 
      firstName = ?, lastName = ?, email = ?, 
      course = ?, year = ?, gpa = ?, status = ? 
     WHERE id = ?`,
    [firstName, lastName, email, course, year, gpa, status, id],
    function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Student not found' });
      }
      res.json({ message: 'Student updated successfully' });
    }
  );
};

/**
 * @api {delete} /students/:id Delete a student
 * @apiName DeleteStudent
 * @apiGroup Students
 */
const deleteStudent = (req, res) => {
  const { id } = req.params;
  
  db.run(`DELETE FROM students WHERE id = ?`, [id], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Student not found' });
    }
    res.json({ message: 'Student deleted successfully' });
  });
};

module.exports = { 
  getAllStudents, 
  getStudentById, 
  createStudent, 
  updateStudent, 
  deleteStudent 
};