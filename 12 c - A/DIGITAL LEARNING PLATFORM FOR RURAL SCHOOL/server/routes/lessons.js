const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const db = require('../database/connection');
const { auth, authorize } = require('../middleware/auth');

// Get lessons for a course
router.get('/', async (req, res) => {
  try {
    const { course_id } = req.query;
    
    if (!course_id) {
      return res.status(400).json({ success: false, message: 'course_id is required' });
    }
    
    const result = await db.query(
      'SELECT * FROM lessons WHERE course_id = $1 AND is_active = true ORDER BY order_index ASC',
      [course_id]
    );
    
    res.json({ success: true, lessons: result.rows });
  } catch (error) {
    console.error('Get lessons error:', error);
    res.status(500).json({ success: false, message: 'Error fetching lessons' });
  }
});

// Get single lesson
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await db.query('SELECT * FROM lessons WHERE id = $1', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Lesson not found' });
    }
    
    // Get assessments if any
    const assessments = await db.query(
      'SELECT * FROM assessments WHERE lesson_id = $1 ORDER BY order_index ASC',
      [id]
    );
    
    const lesson = result.rows[0];
    lesson.assessments = assessments.rows;
    
    res.json({ success: true, lesson });
  } catch (error) {
    console.error('Get lesson error:', error);
    res.status(500).json({ success: false, message: 'Error fetching lesson' });
  }
});

// Create lesson (teacher/admin only)
router.post('/', auth, authorize('teacher', 'admin'), [
  body('course_id').isInt().withMessage('Valid course_id is required'),
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('content').trim().notEmpty().withMessage('Content is required'),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }
    
    const { course_id, title, description, content, lesson_type, video_url, order_index, duration_minutes } = req.body;
    
    // Verify course exists
    const courseCheck = await db.query('SELECT id FROM courses WHERE id = $1', [course_id]);
    if (courseCheck.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }
    
    const result = await db.query(
      `INSERT INTO lessons (course_id, title, description, content, lesson_type, video_url, order_index, duration_minutes) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [course_id, title, description, content, lesson_type || 'text', video_url, order_index || 0, duration_minutes]
    );
    
    res.status(201).json({ success: true, lesson: result.rows[0] });
  } catch (error) {
    console.error('Create lesson error:', error);
    res.status(500).json({ success: false, message: 'Error creating lesson' });
  }
});

// Update lesson (teacher/admin only)
router.put('/:id', auth, authorize('teacher', 'admin'), async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, content, lesson_type, video_url, order_index, duration_minutes, is_active } = req.body;
    
    const result = await db.query(
      `UPDATE lessons SET title = COALESCE($1, title), description = COALESCE($2, description),
       content = COALESCE($3, content), lesson_type = COALESCE($4, lesson_type),
       video_url = COALESCE($5, video_url), order_index = COALESCE($6, order_index),
       duration_minutes = COALESCE($7, duration_minutes), is_active = COALESCE($8, is_active),
       updated_at = CURRENT_TIMESTAMP WHERE id = $9 RETURNING *`,
      [title, description, content, lesson_type, video_url, order_index, duration_minutes, is_active, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Lesson not found' });
    }
    
    res.json({ success: true, lesson: result.rows[0] });
  } catch (error) {
    console.error('Update lesson error:', error);
    res.status(500).json({ success: false, message: 'Error updating lesson' });
  }
});

// Delete lesson (admin only)
router.delete('/:id', auth, authorize('admin'), async (req, res) => {
  try {
    const { id } = req.params;
    
    await db.query('DELETE FROM lessons WHERE id = $1', [id]);
    
    res.json({ success: true, message: 'Lesson deleted successfully' });
  } catch (error) {
    console.error('Delete lesson error:', error);
    res.status(500).json({ success: false, message: 'Error deleting lesson' });
  }
});

module.exports = router;

