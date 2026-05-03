const express = require('express');
const router = express.Router();
const Task = require('../models/Task');
const Project = require('../models/Project');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

// @route   GET /api/dashboard
// @desc    Get dashboard statistics
router.get('/', protect, async (req, res) => {
    try {
        let query = {};
        if (req.user.role !== 'admin') {
            query.assigned_to = req.user._id;
        }

        const tasks = await Task.find(query);
        
        let projects_count = 0;
        let users_count = 1;

        if (req.user.role === 'admin') {
            projects_count = await Project.countDocuments();
            users_count = await User.countDocuments();
        } else {
            const projectIds = [...new Set(tasks.map(t => String(t.project_id)))];
            projects_count = projectIds.length;
        }

        const total_tasks = tasks.length;
        const completed = tasks.filter(t => t.status === 'Completed').length;
        const in_progress = tasks.filter(t => t.status === 'In Progress').length;
        const pending = tasks.filter(t => t.status === 'Pending').length;

        const now = new Date();
        const overdue = tasks.filter(t => {
            if (!t.due_date) return false;
            return new Date(t.due_date) < now && t.status !== 'Completed';
        }).length;

        res.status(200).json({
            total_tasks,
            completed,
            in_progress,
            pending,
            overdue,
            projects_count,
            users_count
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
