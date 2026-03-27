# Online Donation Management Platform

A full-stack web application connecting Donors with NGOs for monetary and item donations, complete with multi-role dashboards (Admin, NGO, Donor).

## Tech Stack
- **Frontend**: React.js with Tailwind CSS, Lucide React (Icons), React Router
- **Backend**: Node.js, Express.js
- **Database**: MySQL

## Prerequisites
- Node.js installed
- MySQL Server installed and running locally

## Database Setup

1. Start your local MySQL server.
2. In the `backend/.env` file, ensure your database configuration matches your local MySQL setup:
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=yourpassword
DB_NAME=ngo_donation_db
```
3. Initialize the database schema by running:
```sh
cd backend
node initDB.js
```

> **Note**: This will automatically create the `ngo_donation_db` database and all required tables: `Users`, `NGOs`, `Donations`, `Payments`, and `NGO_Needs`.

## Installation & Running Locally

This project uses `concurrently` to run both the frontend and backend servers together with a single command.

1. Install dependencies from the root directory:
```sh
npm install
cd backend && npm install
cd ../frontend/samajseva && npm install
```

2. Return to the root directory and start the application:
```sh
cd ../..
npm run dev
```

The frontend will run on `http://localhost:5173/` and the backend will start on `http://localhost:5000/`.

## Folder Structure

```
.
├── package.json         # Root scripts (starts frontend & backend concurrently)
├── backend/             # Node.js + Express API
│   ├── config/          # db.js and schema.sql
│   ├── controllers/     # API logic (auth, admin, donor, ngo)
│   ├── middleware/      # JWT and Role protection
│   ├── routes/          # API endpoint declarations
│   ├── initDB.js        # Script to create MySQL tables
│   ├── server.js        # Express app entry
│   └── .env             # Environment variables
└── frontend/samajseva/  # React App
    ├── src/
    │   ├── components/  # Layout, Navbar
    │   ├── context/     # AuthContext for global user state
    │   ├── pages/       # Home, auth, and dashboard components
    │   ├── utils/       # Axios instance config
    │   ├── App.jsx      # Router setup
    │   ├── index.css    # Tailwind CSS globals
    │   └── main.jsx     # App entry point
    └── tailwind.config.js
```

## Creating an Admin Account

By default, any new user registers as a `donor` or `ngo`. To access the Admin dashboard, you need to manually change a user's role in the database.

1. Register a new user on the frontend selecting any role.
2. Open your MySQL client and run:
```sql
USE ngo_donation_db;
UPDATE Users SET role = 'admin' WHERE email = 'your.email@example.com';
```
3. Login again, and you'll be redirected to the Admin Dashboard.
