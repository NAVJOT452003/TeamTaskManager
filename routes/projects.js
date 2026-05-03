const express = require('express');
const router = express.Router();
const Project = require('../models/Project');
const Task = require('../models/Task');
const { protect, authorize } = require('../middleware/auth');

// @route   GET /api/projects
// @desc    Get all projects
router.get('/', protect, async (req, res) => {
    try {
        const projects = await Project.find().sort({ createdAt: -1 });
        
        // Count tasks for each project
        const projectsWithCounts = await Promise.all(projects.map(async (project) => {
            const taskCount = await Task.countDocuments({ project_id: project._id });
            return {
                id: project._id,
                name: project.name,
                description: project.description,
                task_count: taskCount
            };
        }));
        
        res.json(projectsWithCounts);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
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

// @route   DELETE /api/projects/:id
// @desc    Delete a project
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
    try {
        await Project.findByIdAndDelete(req.params.id);
        await Task.deleteMany({ project_id: req.params.id });
        res.json({ message: 'Project removed' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
