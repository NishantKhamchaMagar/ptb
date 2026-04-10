# Student Manager Application

## Overview

This project is a Student Manager System, developed as part of Portfolio Task B2. It demonstrates a full-stack prototype using Node.js, Express, SQLite, and a client-side application.

The system allows users to perform CRUD operations on student records.

---

## Technologies Used

* Node.js (v20 LTS)
* Express.js
* SQLite
* HTML, CSS, JavaScript
* TestCafe (for testing)
* APIDoc (for API documentation)

---

## How to Run the API

```bash
cd api
npm install
node server.js
```

API runs at:
http://localhost:3000

---

## How to Run the Client

Open:
client/index.html

OR use Live Server in VSCodium.

---

## API Endpoints

| Method | Endpoint      | Description      |
| ------ | ------------- | ---------------- |
| GET    | /students     | Get all students |
| GET    | /students/:id | Get one student  |
| POST   | /students     | Create student   |
| PUT    | /students/:id | Update student   |
| DELETE | /students/:id | Delete student   |

---

## Running Tests

```bash
cd tests
testcafe chromium testcafe-student-tests.js
```

---

## Design

* Lo-fi wireframes included in `/wireframes`
* High-fidelity prototype created in Figma
* Prototype includes full CRUD navigation

---

## Features

* Full CRUD functionality
* SQLite database with 20+ records
* REST API returning JSON
* Client application displaying student data
* Functional testing using TestCafe

---

## Demo

The screencast demonstrates:

* API functionality
* Database operations
* Client interaction
* Figma prototype
* Test execution

---

## Conclusion

This project demonstrates the use of agile development practices and modern web technologies to build a functional prototype system.