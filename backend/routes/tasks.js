const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const auth = require('../middleware/authMiddleware');

// 1. CREATE A TASK
router.post('/', auth, async (req, res) => {
    const { title, description, status, priority, due_date } = req.body;
    const userId = req.user.userId;

    try {
        const newTask = await pool.query(
            `INSERT INTO tasks (user_id, title, description, status, priority, due_date) 
             VALUES ($1, $2, $3, $4, $5, $6) 
             RETURNING *`,
            [userId, title, description, status || 'todo', priority || 'medium', due_date]
        );
        
        // 📡 BROADCAST: Notify all connected clients a new task was created
        if (req.io) {
            req.io.emit('task_created', newTask.rows[0]);
        }

        res.status(201).json(newTask.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 2. GET ALL TASKS FOR THE LOGGED-IN USER
router.get('/', auth, async (req, res) => {
    const userId = req.user.userId;

    try {
        const userTasks = await pool.query(
            'SELECT * FROM tasks WHERE user_id = $1 ORDER BY created_at DESC', 
            [userId]
        );
        res.json(userTasks.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 3. UPDATE A TASK (Status, Details, etc.)
router.put('/:id', auth, async (req, res) => {
    const { id } = req.params;
    const { title, description, status, priority, due_date } = req.body;
    const userId = req.user.userId;

    try {
        // Verify the task belongs to the user trying to edit it
        const taskCheck = await pool.query('SELECT * FROM tasks WHERE id = $1 AND user_id = $2', [id, userId]);
        if (taskCheck.rows.length === 0) {
            return res.status(404).json({ message: "Task not found or unauthorized" });
        }

        const updatedTask = await pool.query(
            `UPDATE tasks 
             SET title = $1, description = $2, status = $3, priority = $4, due_date = $5, updated_at = CURRENT_TIMESTAMP 
             WHERE id = $6 AND user_id = $7 
             RETURNING *`,
            [title || taskCheck.rows[0].title, description, status, priority, due_date, id, userId]
        );

        // 📡 BROADCAST: Notify all connected clients a task shifted columns or changed values
        if (req.io) {
            req.io.emit('task_updated', updatedTask.rows[0]);
        }

        res.json(updatedTask.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 4. DELETE A TASK
router.delete('/:id', auth, async (req, res) => {
    const { id } = req.params;
    const userId = req.user.userId;

    try {
        const deleteOp = await pool.query('DELETE FROM tasks WHERE id = $1 AND user_id = $2', [id, userId]);
        
        if (deleteOp.rowCount === 0) {
            return res.status(404).json({ message: "Task not found or unauthorized" });
        }

        // 📡 BROADCAST: Notify all connected clients to remove this specific task ID from their view
        if (req.io) {
            req.io.emit('task_deleted', id);
        }

        res.json({ message: "Task successfully deleted" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;