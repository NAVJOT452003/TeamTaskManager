const express = require('express');
const router = express.Router();
const Project = require('../models/Project');
const Task = require('../models/Task');
const { protect, authorize } = require('../middleware/auth');

// @route   GET /api/projects
// @desc    Get all projects
router.get('/', protect, async (req, res) => {
    try {
        const projects = await Project.find({});
        
        // Include task count
        const projectData = [];
        for (let p of projects) {
            const taskCount = await Task.countDocuments({ project_id: p._id });
            projectData.push({
                id: p._id,
                name: p.name,
                description: p.description,
                task_count: taskCount
            });
        }
        res.status(200).json(projectData);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route   POST /api/projects
// @desc    Create new project
router.post('/', protect, authorize('admin'), async (req, res) => {
    try {
        const { name, description } = req.body;
        if (!name) {
            return res.status(400).json({ message: 'Project name is required' });
        }

        const project = await Project.create({
            name,
            description: description || '',
            created_by: req.user._id
        });

        res.status(201).json({ 
            message: 'Project created successfully',
            project: { id: project._id, name: project.name, description: project.description }
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
