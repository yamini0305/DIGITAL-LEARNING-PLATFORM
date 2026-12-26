# Digital Learning Platform for Rural Schools

> A comprehensive, offline-first digital learning solution designed to bridge the digital divide in rural education.

## 🚀 Quick Start

### Option 1: One-Click Start (Recommended)
1.  **Daily Use (Safe)**: Double-click **`start.bat`**.
    *   Starts the server and client.
    *   *Preserves your data.*
2.  **Fresh Install (Reset)**: Double-click **`install_and_reset.bat`**.
    *   Installs dependencies and **Resets** the database.
    *   *⚠️ WARNING: Deletes all data!*

### Option 2: Manual Terminal Setup
```bash
# 1. Install Dependencies
npm run install-all

# 2. Setup Database (Only need to do this once)
cd server
npm run migrate
npm run seed
cd ..

# 3. Run Application
npm run dev
```

### Option 3: Moving to a New Computer?
1.  **Copy**: Copy the entire project folder to the new machine.
    *   *(Tip: You can delete the `node_modules` folders to make the copy faster, but keep `server/database` to save your data!)*
2.  **Install**: Run **`install_dependencies.bat`** on the new machine.
3.  **Run**: Double-click **`start.bat`**.

---

## 🔑 Default Login Credentials

| Role | Username | Password | Access |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin` | `admin123` | Full system access, User/Course management |
| **Teacher** | `teacher1` | `password123` | Course creation, Student progress tracking |
| **Student** | *(Register New)* | *(Any)* | View courses, Track progress |

---

## 🌟 Key Features

*   **Role-Based Access**: Specialized dashboards for Students, Teachers, and Admins.
*   **Interactive Learning**: Multimedia lessons (Video/Text) with progress tracking.
*   **Course Management**: Create, edit, and organize courses and modules.
*   **Offline Support**: Service workers enable access even with spotty internet.
*   **Modern UI**: Glassmorphism design, education-themed animations, and responsiveness.

## 🛠️ Technology Stack

*   **Frontend**: React 18, Material-UI, Axios, CSS3 Animations.
*   **Backend**: Node.js, Express.js, JWT Authentication.
*   **Database**: SQLite (File-based, zero-config).

## 📂 Project Structure

```
digital-learning-platform/
├── client/                 # React Frontend application
│   ├── src/pages/          # Application views
│   └── public/             # Static assets
├── server/                 # Node.js Backend
│   ├── database/           # SQLite database & seeding scripts
│   └── routes/             # API Endpoints
├── start.bat               # Safe startup script
├── install_and_reset.bat   # Installation & Reset script
└── README.md              # This file
```

## ⚙️ Configuration (Advanced)

The backend is configured via `server/.env`. Default settings:
```env
PORT=5000
JWT_SECRET=learning_platform_secret_key_2024
NODE_ENV=development
```

## ❓ Troubleshooting

*   **Port in Use**: If ports 3000/5000 are taken, the app will prompt to use others.
*   **Database Locked**: Close any external SQLite viewers while the app is running.
*   **White Screen**: Check if the backend server is running (port 5000).
