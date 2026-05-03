# Team Task Manager (MERN/Node Stack)

A full-stack web application designed for teams to create projects, assign tasks, and track progress, complete with role-based access control (Admin/Member). 

## 🚀 Key Features

*   **Authentication & Authorization:** Secure JWT-based Signup and Login with role-based access.
*   **Role-Based Access Control (RBAC):**
    *   **Admin:** Can create projects, create tasks, and assign tasks to users.
    *   **Member:** Can view assigned tasks and update task statuses.
*   **Project Management:** Admins can create and oversee multiple projects.
*   **Task Tracking:** Create tasks with due dates, assign them to members, and track status (`Pending`, `In Progress`, `Completed`).
*   **Dynamic Dashboard:** View task statistics, including total, completed, in-progress, and overdue tasks.
*   **Premium UI/UX:** A modern, fully responsive Single Page Application (SPA) utilizing vanilla CSS with glassmorphism and a sleek dark mode.

## 🛠️ Technology Stack

*   **Backend:** Node.js, Express.js
*   **Database:** MongoDB, Mongoose
*   **Frontend:** HTML5, Vanilla JavaScript (SPA), Vanilla CSS3 (Custom Design System)
*   **Deployment:** Ready for Railway

## ⚙️ Local Setup Instructions

1.  **Clone the repository**
2.  **Install Dependencies:**
    ```bash
    npm install
    ```
3.  **Environment Setup:**
    Create a `.env` file in the root directory (or modify the existing one) and add:
    ```env
    PORT=5000
    MONGO_URI=mongodb://127.0.0.1:27017/teamtask
    JWT_SECRET=yoursecretkey123
    ```
    *(Note: Ensure you have MongoDB running locally on port 27017)*
4.  **Run the Application:**
    ```bash
    npm start
    ```
5.  **Access the App:**
    Open `http://localhost:5000` in your web browser.

## 🌍 Deployment on Railway

This app is fully configured for deployment on Railway:
1.  Connect your GitHub repository to Railway.
2.  Railway will automatically detect the `package.json` and install dependencies.
3.  Add a **MongoDB database plugin** in your Railway project.
4.  Add environment variables in Railway:
    *   `MONGO_URI` = `<Your Railway MongoDB URL>`
    *   `JWT_SECRET` = `<Your secure secret>`
5.  Deploy!

## 📸 Usage Guide
1.  Register as an **Admin** to setup the workspace.
2.  Create a **Project** from the Projects tab.
3.  Create **Tasks** and assign them to your members.
4.  Register as a **Member** to view and update the status of your assigned tasks.
