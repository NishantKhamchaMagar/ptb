const assert = require('assert');

// Import your API
const express = require('express');
const routes = require('../src/routes');

const app = express();
app.use(express.json());
app.use('/api', routes);

let server;
let createdStudentId;

// Helper function to make requests
async function request(path, options = {}) {
  const url = `http://localhost:3002/api${path}`;
  const fetchOptions = {
    method: options.method || 'GET',
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options
  };
  
  if (options.body) {
    fetchOptions.body = JSON.stringify(options.body);
  }
  
  const response = await fetch(url, fetchOptions);
  const body = await response.json().catch(() => ({}));
  
  return { status: response.status, body };
}

// Run tests
async function runTests() {
  console.log('\n=== Running API Tests ===\n');
  let passed = 0;
  let failed = 0;

  // Test 1: GET all students
  try {
    console.log('Test 1: GET /api/students');
    const response = await request('/students');
    assert.strictEqual(response.status, 200);
    assert(response.body.length >= 20);
    console.log('PASSED - Got 20+ students\n');
    passed++;
  } catch (err) {
    console.log('FAILED:', err.message, '\n');
    failed++;
  }

  // Test 2: GET student by ID
  try {
    console.log('Test 2: GET /api/students/1');
    const response = await request('/students/1');
    assert.strictEqual(response.status, 200);
    assert.strictEqual(response.body.id, 1);
    console.log('PASSED - Got student with ID 1\n');
    passed++;
  } catch (err) {
    console.log('FAILED:', err.message, '\n');
    failed++;
  }

  // Test 3: POST new student
  try {
    console.log('Test 3: POST /api/students');
    const newStudent = {
      firstName: 'Test',
      lastName: 'User',
      email: `test_${Date.now()}@university.com`,
      course: 'Computer Science',
      year: 2,
      gpa: 3.5,
      status: 'active'
    };
    const response = await request('/students', {
      method: 'POST',
      body: newStudent
    });
    assert.strictEqual(response.status, 201);
    assert(response.body.id);
    createdStudentId = response.body.id;
    console.log(`PASSED - Created student with ID: ${createdStudentId}\n`);
    passed++;
  } catch (err) {
    console.log('FAILED:', err.message, '\n');
    failed++;
  }

  // Test 4: PUT update student
  try {
    console.log('Test 4: PUT /api/students/:id');
    const updatedStudent = {
      firstName: 'Updated',
      lastName: 'Name',
      email: `updated_${Date.now()}@university.com`,
      course: 'Data Science',
      year: 3,
      gpa: 3.9,
      status: 'graduated'
    };
    const response = await request(`/students/${createdStudentId}`, {
      method: 'PUT',
      body: updatedStudent
    });
    assert.strictEqual(response.status, 200);
    assert.strictEqual(response.body.message, 'Student updated successfully');
    console.log('PASSED - Student updated\n');
    passed++;
  } catch (err) {
    console.log('FAILED:', err.message, '\n');
    failed++;
  }

  // Test 5: DELETE student
  try {
    console.log('Test 5: DELETE /api/students/:id');
    const response = await request(`/students/${createdStudentId}`, {
      method: 'DELETE'
    });
    assert.strictEqual(response.status, 200);
    assert.strictEqual(response.body.message, 'Student deleted successfully');
    console.log('PASSED - Student deleted\n');
    passed++;
  } catch (err) {
    console.log('FAILED:', err.message, '\n');
    failed++;
  }

  // Test 6: GET non-existent student
  try {
    console.log('Test 6: GET /api/students/99999 (non-existent)');
    const response = await request('/students/99999');
    assert.strictEqual(response.status, 404);
    assert.strictEqual(response.body.error, 'Student not found');
    console.log('PASSED - Correct 404 error\n');
    passed++;
  } catch (err) {
    console.log('FAILED:', err.message, '\n');
    failed++;
  }

  // Test 7: POST with missing fields
  try {
    console.log('Test 7: POST /api/students (missing fields)');
    const invalidStudent = { firstName: 'Incomplete' };
    const response = await request('/students', {
      method: 'POST',
      body: invalidStudent
    });
    assert.strictEqual(response.status, 400);
    assert.strictEqual(response.body.error, 'Missing required fields');
    console.log('PASSED - Validation error\n');
    passed++;
  } catch (err) {
    console.log('FAILED:', err.message, '\n');
    failed++;
  }

  // Summary
  console.log('=== Test Summary ===');
  console.log(`Passed: ${passed}`);
  console.log(`Failed: ${failed}`);
  console.log(`Total: ${passed + failed}`);
  console.log(`Success Rate: ${Math.round((passed / (passed + failed)) * 100)}%\n`);
  
  process.exit(failed > 0 ? 1 : 0);
}

// Start server and run tests
const PORT = 3002;
server = app.listen(PORT, async () => {
  console.log(`Test server running on port ${PORT}`);
  await runTests();
  server.close();
});