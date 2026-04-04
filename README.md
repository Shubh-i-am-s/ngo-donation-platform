# Online Donation Management Platform

A full-stack web application connecting Donors with NGOs for monetary and item donations, complete with multi-role dashboards (Admin, NGO, Donor).

## Tech Stack
- **Frontend**: React.js with Tailwind CSS, Lucide React (Icons), React Router
- **Backend**: Node.js, Express.js
- **Database**: MySQL

## Prerequisites
- Node.js installed
- MySQL Server installed and running locally

## Database Setup (TiDB Cloud - Recommended)

This project is optimized for **TiDB Cloud Serverless** (Free Forever Tier).

1. Create your free cluster on [TiDB Cloud](https://pingcap.com/tidb-cloud).
2. In the `backend/.env` file, enter your TiDB credentials:
```env
DB_HOST=gateway01.ap-southeast-1.prod.aws.tidbcloud.com (example)
DB_PORT=4000
DB_USER=your_user.root
DB_PASSWORD=your_password
DB_NAME=test (or your assigned database name)
```
3. Initialize the database schema:
```sh
cd backend
node initDB.js
```

> **Note**: The connection logic in `db.js` is already configured for **SSL**, which is mandatory for TiDB Cloud.

## Installation & Running Locally

This project uses `concurrently` to run both the frontend and backend servers together with a single command.

1. Install dependencies from the root directory:
```sh
npm install
cd backend && npm install
cd ../frontend && npm install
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
└── frontend/            # React App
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

## Production Deployment (Free Tier)

This platform is designed to run on entirely free-tier services. Follow these steps to deploy:

### 1. Database (Railway or TiDB Cloud)
- **TiDB Cloud (Serverless)**: Create a free cluster, get the connection host, user, and password.
- **Railway**: Provision a MySQL instance.
- Update your production environment variables with the provided host strings.

### 2. Backend (Render)
- Create a new "Web Service" on [Render](https://render.com/).
- Connect your GitHub repository.
- **Root Directory**: `backend`
- **Build Command**: `npm install`
- **Start Command**: `node server.js`
- **Environment Variables**:
  - `PORT`: 5000
  - `DB_HOST`: (your remote DB host)
  - `DB_USER`: (your remote DB user)
  - `DB_PASSWORD`: (your remote DB password)
  - `DB_NAME`: `ngo_donation_db`
  - `JWT_SECRET`: (a long random string)
  - `NODE_ENV`: `production`
  - `FRONTEND_URL`: (your Vercel app URL - add this after Step 3)

### 3. Frontend (Vercel)
- Create a new project on [Vercel](https://vercel.com/).
- Select your repository.
- **Root Directory**: `frontend`
- **Framework Preset**: `Vite`
- **Environment Variables**:
  - `VITE_API_URL`: (your Render backend URL, e.g., `https://your-app.onrender.com/api`)
- Deploy!

---

## Final Security Checklist
- [ ] Ensure `NODE_ENV` is set to `production`.
- [ ] Ensure `JWT_SECRET` is unique and rotated.
- [ ] Set `FRONTEND_URL` in backend to restrict CORS only to your Vercel app.
