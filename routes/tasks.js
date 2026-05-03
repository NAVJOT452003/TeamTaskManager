const express = require('express');
const router = express.Router();
const Task = require('../models/Task');
const { protect, authorize } = require('../middleware/auth');

// @route   GET /api/tasks
// @desc    Get tasks based on role
router.get('/', protect, async (req, res) => {
    try {
        let query = {};
        if (req.user.role !== 'admin') {
            query.assigned_to = req.user._id;
        }

        const tasks = await Task.find(query).populate('project_id', 'name').populate('assigned_to', 'username');
        
        const output = tasks.map(t => ({
            id: t._id,
            title: t.title,
            description: t.description,
            status: t.status,
            due_date: t.due_date ? t.due_date.toISOString().split('T')[0] : null,
            project_id: t.project_id ? t.project_id._id : null,
            project_name: t.project_id ? t.project_id.name : null,
            assigned_to: t.assigned_to ? t.assigned_to._id : null,
            assigned_user: t.assigned_to ? t.assigned_to.username : null
        }));

        res.status(200).json(output);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route   POST /api/tasks
// @desc    Create new task
router.post('/', protect, authorize('admin'), async (req, res) => {
    try {
        const { title, description, project_id, assigned_to, due_date } = req.body;
        
        if (!title || !project_id) {
            return res.status(400).json({ message: 'Title and project_id are required' });
        }

        const taskData = { title, description, project_id };
        if (assigned_to) taskData.assigned_to = assigned_to;
        if (due_date) taskData.due_date = new Date(due_date);

        const task = await Task.create(taskData);
        res.status(201).json({ message: 'Task created successfully', task });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route   PUT /api/tasks/:id
// @desc    Update task status
router.put('/:id', protect, async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);
        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        // Check if user is admin or assigned to the task
        if (req.user.role !== 'admin' && String(task.assigned_to) !== String(req.user._id)) {
            return res.status(403).json({ message: 'Not authorized to update this task' });
        }

        const { status } = req.body;
        if (status && ['Pending', 'In Progress', 'Completed'].includes(status)) {
            task.status = status;
            await task.save();
        }

        res.status(200).json({ message: 'Task updated successfully' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route   DELETE /api/tasks/:id
// @desc    Delete a task
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
    try {
        await Task.findByIdAndDelete(req.params.id);
        res.json({ message: 'Task removed' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
