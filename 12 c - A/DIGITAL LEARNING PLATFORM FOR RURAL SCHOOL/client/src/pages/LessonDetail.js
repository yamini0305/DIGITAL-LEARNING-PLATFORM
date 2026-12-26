import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  Button,
  CircularProgress,
  LinearProgress,
  Alert,
  Paper,
} from '@mui/material';
import {
  ArrowBack,
  ArrowForward,
  CheckCircle,


} from '@mui/icons-material';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const LessonDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();

  const [lesson, setLesson] = useState(null);
  const [course, setCourse] = useState(null);
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [progressValue, setProgressValue] = useState(0);

  useEffect(() => {
    fetchLessonData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    // Auto-save progress every 30 seconds
    if (progressValue > 0 && progressValue < 100) {
      const timer = setTimeout(() => {
        saveProgress('in_progress', progressValue);
      }, 30000);
      return () => clearTimeout(timer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [progressValue]);

  const fetchLessonData = async () => {
    try {
      const lessonRes = await axios.get(`/api/lessons/${id}`);
      const lessonData = lessonRes.data.lesson;
      setLesson(lessonData);

      // Fetch course data
      const courseRes = await axios.get(`/api/courses/${lessonData.course_id}`);
      setCourse(courseRes.data.course);

      // Fetch progress
      const progressRes = await axios.get('/api/progress', {
        params: { lesson_id: id },
      });
      if (progressRes.data.progress.length > 0) {
        const lessonProgress = progressRes.data.progress[0];
        setProgress(lessonProgress);
        setProgressValue(lessonProgress.progress_percentage);
      }
    } catch (error) {
      console.error('Error fetching lesson data:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveProgress = async (status, percentage) => {
    if (!lesson || !course) return;

    try {
      setSaving(true);
      await axios.post('/api/progress', {
        course_id: lesson.course_id,
        lesson_id: lesson.id,
        completion_status: status,
        progress_percentage: percentage,
        time_spent_minutes: 1,
      });

      const progressRes = await axios.get('/api/progress', {
        params: { lesson_id: id },
      });
      if (progressRes.data.progress.length > 0) {
        setProgress(progressRes.data.progress[0]);
      }
    } catch (error) {
      console.error('Error saving progress:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleComplete = async () => {
    await saveProgress('completed', 100);
    setProgressValue(100);
  };

  const getNextLesson = () => {
    if (!course || !lesson) return null;
    const currentIndex = course.lessons.findIndex((l) => l.id === lesson.id);
    return currentIndex < course.lessons.length - 1 ? course.lessons[currentIndex + 1] : null;
  };

  const getPrevLesson = () => {
    if (!course || !lesson) return null;
    const currentIndex = course.lessons.findIndex((l) => l.id === lesson.id);
    return currentIndex > 0 ? course.lessons[currentIndex - 1] : null;
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress />
      </Box>
    );
  }

  if (!lesson) {
    return (
      <Container>
        <Alert severity="error">Lesson not found</Alert>
      </Container>
    );
  }

  const nextLesson = getNextLesson();
  const prevLesson = getPrevLesson();
  const isCompleted = progress?.completion_status === 'completed';

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Button
          startIcon={<ArrowBack />}
          component={Link}
          to={`/courses/${lesson.course_id}`}
        >
          Back to Course
        </Button>
        {saving && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <CircularProgress size={20} />
            <Typography variant="body2" color="text.secondary">
              Saving...
            </Typography>
          </Box>
        )}
      </Box>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h4" component="h1" gutterBottom fontWeight="bold">
            {lesson.title}
          </Typography>
          {lesson.description && (
            <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
              {lesson.description}
            </Typography>
          )}

          {progress && (
            <Box sx={{ mb: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="body2">Progress</Typography>
                <Typography variant="body2">{progress.progress_percentage}%</Typography>
              </Box>
              <LinearProgress
                variant="determinate"
                value={progress.progress_percentage}
                color={isCompleted ? 'success' : 'primary'}
              />
            </Box>
          )}

          {!isCompleted && (
            <Button
              variant="contained"
              color="success"
              onClick={handleComplete}
              startIcon={<CheckCircle />}
              sx={{ mt: 2 }}
            >
              Mark as Completed
            </Button>
          )}

          {isCompleted && (
            <Alert severity="success" sx={{ mt: 2 }}>
              Lesson completed! Great job!
            </Alert>
          )}
        </CardContent>
      </Card>

      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography
          variant="body1"
          component="div"
          sx={{
            whiteSpace: 'pre-wrap',
            lineHeight: 1.8,
            '& p': { mb: 2 },
          }}
          dangerouslySetInnerHTML={{ __html: lesson.content.replace(/\n/g, '<br />') }}
        />
      </Paper>

      {lesson.video_url && (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Video Content
            </Typography>
            {lesson.video_url.startsWith('/uploads') || lesson.video_url.startsWith('http') && !lesson.video_url.includes('youtube') && !lesson.video_url.includes('youtu.be') ? (
              <Box
                component="video"
                controls
                src={lesson.video_url.startsWith('http') ? lesson.video_url : `http://localhost:5000${lesson.video_url}`}
                sx={{
                  width: '100%',
                  maxHeight: '500px',
                  backgroundColor: '#000',
                  borderRadius: 1
                }}
              />
            ) : (
              <Box
                component="iframe"
                src={lesson.video_url}
                sx={{
                  width: '100%',
                  height: '400px',
                  border: 'none',
                }}
                allowFullScreen
              />
            )}
          </CardContent>
        </Card>
      )}

      {/* Navigation */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
        {prevLesson ? (
          <Button
            startIcon={<ArrowBack />}
            component={Link}
            to={`/lessons/${prevLesson.id}`}
          >
            Previous Lesson
          </Button>
        ) : (
          <Box />
        )}

        {nextLesson ? (
          <Button
            endIcon={<ArrowForward />}
            component={Link}
            to={`/lessons/${nextLesson.id}`}
            variant="contained"
          >
            Next Lesson
          </Button>
        ) : (
          <Button
            endIcon={<ArrowBack />}
            component={Link}
            to={`/courses/${lesson.course_id}`}
            variant="contained"
          >
            Back to Course
          </Button>
        )}
      </Box>
    </Container>
  );
};

export default LessonDetail;

