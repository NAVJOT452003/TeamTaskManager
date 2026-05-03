# Team Task Manager

This is a full-stack web application I built for team task management. It allows users to create projects, assign tasks to different team members, and keep track of everything in one place. It has two types of users: Admins and Members.

## Features

- User Authentication (Signup & Login) using JWT.
- Role-Based Access:
  - Admins can create projects, create tasks, and assign them to people.
  - Members can see what tasks they have been assigned and update the status of those tasks.
- Project & Task Management: Create projects and link tasks to them with due dates and statuses (Pending, In Progress, Completed).
- Dashboard: A simple dashboard to see total tasks, how many are completed, and what is overdue.

## Tech Stack

I built this using:
- Node.js & Express.js for the backend API
- MongoDB (with Mongoose) for the database
- Pure HTML, CSS, and Vanilla JavaScript for the frontend

## How to run it locally

1. Open a terminal and install the packages:
   ```
   npm install
   ```

2. Create a `.env` file in the main folder and put your database link and a secret key in it:
   ```
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/teamtask
   JWT_SECRET=mysecretkey123
   ```
   (Make sure MongoDB is installed and running on your computer if you are testing locally).

3. Start the server:
   ```
   npm start
   ```

4. Go to `http://localhost:5000` in your browser.

## Railway Deployment

If you want to host this on Railway:
1. Upload this code to a GitHub repo.
2. Go to Railway and deploy from GitHub.
3. Add the MongoDB service in your Railway project.
4. Add the `JWT_SECRET` in your Railway environment variables. Railway handles the MongoDB URL automatically.
