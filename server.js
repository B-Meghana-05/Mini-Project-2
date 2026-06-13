require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware Pipeline
app.use(cors());
app.use(express.json());

// MongoDB Secure Connection Layer
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('🍃 Connected securely to MongoDB database system.'))
  .catch(err => console.error('❌ Database connection fault entry:', err));

// Advanced Mongoose Schema Modeling
const TaskSchema = new mongoose.Schema({
    title: { type: String, required: true, trim: true },
    priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
    category: { type: String, default: 'Work' },
    completed: { type: Boolean, default: false },
    timestamp: { type: Date, default: Date.now }
});

const Task = mongoose.model('Task', TaskSchema);

// RESTFUL API ROUTING CONTROLLERS

// 1. GET: Fetch complete indexed logs
app.get('/api/tasks', async (req, res) => {
    try {
        const tasks = await Task.find().sort({ timestamp: -1 });
        res.json(tasks);
    } catch (err) {
        res.status(500).json({ error: 'Failed to retrieve tasks.' });
    }
});

// 2. POST: Inject a new structured todo item payload
app.post('/api/tasks', async (req, res) => {
    try {
        const { title, priority, category } = req.body;
        if (!title || title.trim() === '') {
            return res.status(400).json({ error: 'Task title is required.' });
        }
        const newTask = new Task({ title, priority, category });
        await newTask.save();
        res.status(201).json(newTask);
    } catch (err) {
        res.status(500).json({ error: 'Failed to preserve tasks record.' });
    }
});

// 3. PUT: Toggle check status state matching the ID parameter
app.put('/api/tasks/:id', async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);
        if (!task) return res.status(404).json({ error: 'Task target item not found.' });

        task.completed = !task.completed;
        await task.save();
        res.json(task);
    } catch (err) {
        res.status(500).json({ error: 'Failed to mutate task completion criteria.' });
    }
});

// 4. DELETE: Wipe out completed checklist objects permanently
app.delete('/api/tasks/completed', async (req, res) => {
    try {
        const result = await Task.deleteMany({ completed: true });
        res.json({ message: 'Flushed completed items records.', count: result.deletedCount });
    } catch (err) {
        res.status(500).json({ error: 'Failed to complete clearing logs data operation.' });
    }
});

app.listen(PORT, () => {
    console.log(`🚀 Advanced Todo backend engine listening securely on port: ${PORT}`);
});