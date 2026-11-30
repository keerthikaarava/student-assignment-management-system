# AssignMate – Student Assignment Management System

AssignMate is a full-stack web application that simplifies assignment management between students and administrators.

Admins can create and manage assignments, monitor pending work, review student submissions, and track performance. Students can view assignments, complete them within a given time limit, submit answers, and track their submission status.

## Features

### Admin
- Admin login and dashboard
- Dashboard statistics
- Create, edit, and delete assignments
- Search assignments by title
- View pending assignments
- View student submissions, answers, and scores

### Student
- Student registration and login
- View available assignments
- Search assignments
- View assignment descriptions and time limits
- Start assignments with a countdown timer
- Submit answers and answer links
- Track assignment status (Pending / Submitted)

## Tech Stack

- **Frontend:** React.js, JavaScript, HTML, CSS
- **Backend:** Node.js, Express.js
- **Database:** PostgreSQL
- **Authentication:** JSON Web Token (JWT)
- **Development Tool:** Vite

## Project Structure

```text
student-assignment-management-system/
│
├── assignment-frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── ...
│   ├── package.json
│   └── ...
│
├── assignments.js
├── attempts.js
├── auth.js
├── server.js
├── schema.sql
├── package.json
├── package-lock.json
├── .gitignore
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/keerthikaarava/assignment-backend.git
cd assignment-backend
```

### 2. Backend Setup

```bash
npm install
```

Create a `.env` file in the backend root folder:

```env
PORT=3000
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_secret_key
```

Configure your PostgreSQL database using the provided `schema.sql` file.

Start the backend:

```bash
npm start
```

### 3. Frontend Setup

Open another terminal:

```bash
cd assignment-frontend
npm install
npm run dev
```

Open the local URL displayed by Vite in your browser.

## Learning Objectives

This project was developed to gain practical experience in:

- Full-stack web development
- Building REST APIs
- React component development
- PostgreSQL database integration
- JWT authentication
- Role-based access control
- Frontend and backend integration

## Future Enhancements

- Email notifications
- Student performance reports
- Assignment file uploads
- Improved mobile responsiveness

