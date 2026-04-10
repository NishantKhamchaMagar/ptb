const http = require('http');

const API_URL = 'http://localhost:3001/api';

// Helper function to make HTTP requests
async function makeRequest(endpoint, options = {}) {
  const url = `${API_URL}${endpoint}`;
  
  return new Promise((resolve, reject) => {
    const requestOptions = {
      method: options.method || 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      }
    };

    const req = http.request(url, requestOptions, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const body = data ? JSON.parse(data) : {};
          resolve({ status: res.statusCode, body });
        } catch (e) {
          resolve({ status: res.statusCode, body: {} });
        }
      });
    });

    req.on('error', reject);
    
    if (options.body) {
      req.write(JSON.stringify(options.body));
    }
    req.end();
  });
}

// Test functions
async function runTests() {
  console.log('\n╔════════════════════════════════════════╗');
  console.log('║     Student API Tests                  ║');
  console.log('╚════════════════════════════════════════╝\n');
  
  let passed = 0;
  let failed = 0;
  let createdStudentId = null;

  // Test 1: GET all students
  console.log('Test 1: GET /students');
  try {
    const response = await makeRequest('/students');
    if (response.status === 200 && response.body.length >= 20) {
      console.log(`PASSED: Retrieved ${response.body.length} students\n`);
      passed++;
    } else {
      console.log(`FAILED: Expected 200 and 20+ students, got ${response.status}\n`);
      failed++;
    }
  } catch (err) {
    console.log(`FAILED: ${err.message}\n`);
    failed++;
  }

  // Test 2: GET student by ID
  console.log('Test 2: GET /students/1');
  try {
    const response = await makeRequest('/students/1');
    if (response.status === 200 && response.body.id === 1) {
      console.log(`PASSED: Found student ${response.body.firstName} ${response.body.lastName}\n`);
      passed++;
    } else {
      console.log(`FAILED: Expected student with id 1\n`);
      failed++;
    }
  } catch (err) {
    console.log(`FAILED: ${err.message}\n`);
    failed++;
  }

  // Test 3: POST new student
  console.log('Test 3: POST /students');
  try {
    const newStudent = {
      firstName: 'Test',
      lastName: 'Student',
      email: `test_${Date.now()}@university.com`,
      course: 'Computer Science',
      year: 2,
      gpa: 3.8,
      status: 'active'
    };
    const response = await makeRequest('/students', {
      method: 'POST',
      body: newStudent
    });
    if (response.status === 201 && response.body.id) {
      createdStudentId = response.body.id;
      console.log(`PASSED: Created student with ID ${createdStudentId}\n`);
      passed++;
    } else {
      console.log(`FAILED: Expected 201 Created\n`);
      failed++;
    }
  } catch (err) {
    console.log(`FAILED: ${err.message}\n`);
    failed++;
  }

  // Test 4: PUT update student
  if (createdStudentId) {
    console.log('Test 4: PUT /students/:id');
    try {
      const updatedStudent = {
        firstName: 'Updated',
        lastName: 'Name',
        email: `updated_${Date.now()}@university.com`,
        course: 'Data Science',
        year: 3,
        gpa: 3.9,
        status: 'graduated'
      };
      const response = await makeRequest(`/students/${createdStudentId}`, {
        method: 'PUT',
        body: updatedStudent
      });
      if (response.status === 200) {
        console.log(`PASSED: Student ${createdStudentId} updated\n`);
        passed++;
      } else {
        console.log(`FAILED: Expected 200 OK\n`);
        failed++;
      }
    } catch (err) {
      console.log(`FAILED: ${err.message}\n`);
      failed++;
    }
  }

  // Test 5: DELETE student
  if (createdStudentId) {
    console.log('Test 5: DELETE /students/:id');
    try {
      const response = await makeRequest(`/students/${createdStudentId}`, {
        method: 'DELETE'
      });
      if (response.status === 200) {
        console.log(`PASSED: Student ${createdStudentId} deleted\n`);
        passed++;
      } else {
        console.log(`FAILED: Expected 200 OK\n`);
        failed++;
      }
    } catch (err) {
      console.log(`FAILED: ${err.message}\n`);
      failed++;
    }
  }

  // Test 6: GET non-existent student (404)
  console.log('Test 6: GET /students/99999 (404 test)');
  try {
    const response = await makeRequest('/students/99999');
    if (response.status === 404) {
      console.log(`PASSED: Correctly returned 404\n`);
      passed++;
    } else {
      console.log(`FAILED: Expected 404, got ${response.status}\n`);
      failed++;
    }
  } catch (err) {
    console.log(`FAILED: ${err.message}\n`);
    failed++;
  }

  // Test 7: POST with missing fields (400)
  console.log('Test 7: POST /students (validation test)');
  try {
    const invalidStudent = { firstName: 'Incomplete' };
    const response = await makeRequest('/students', {
      method: 'POST',
      body: invalidStudent
    });
    if (response.status === 400) {
      console.log(`PASSED: Validation error returned 400\n`);
      passed++;
    } else {
      console.log(`FAILED: Expected 400, got ${response.status}\n`);
      failed++;
    }
  } catch (err) {
    console.log(`FAILED: ${err.message}\n`);
    failed++;
  }

  // Summary
  console.log('╔════════════════════════════════════════╗');
  console.log('║           Test Summary                 ║');
  console.log('╚════════════════════════════════════════╝');
  console.log(`Passed: ${passed}`);
  console.log(`Failed: ${failed}`);
  console.log(`Total: ${passed + failed}`);
  console.log(`Success Rate: ${Math.round((passed / (passed + failed)) * 100)}%\n`);
  
  process.exit(failed > 0 ? 1 : 0);
}

// Wait for API to be ready
async function waitForAPI() {
  console.log('Waiting for API to be ready...');
  let retries = 10;
  while (retries > 0) {
    try {
      await makeRequest('/students');
      console.log('API is ready!\n');
      return true;
    } catch (err) {
      retries--;
      if (retries === 0) {
        console.log('API is not running. Please start API first with: npm start');
        console.log('   Then run tests again.\n');
        process.exit(1);
      }
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }
}

// Run tests
waitForAPI().then(() => runTests());