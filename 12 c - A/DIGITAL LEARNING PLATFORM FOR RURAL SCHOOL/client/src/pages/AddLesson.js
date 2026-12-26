import React, { useState } from 'react';
import {
    Container,
    Typography,
    Box,
    TextField,
    Button,
    Card,
    CardContent,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Alert,
    CircularProgress,
    InputAdornment
} from '@mui/material';
import { ArrowBack, AddCircle, CloudUpload } from '@mui/icons-material';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';

const AddLesson = () => {
    const { courseId } = useParams();
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        content: '',
        lesson_type: 'video',
        video_url: '',
        duration_minutes: 15,
        course_id: courseId
    });
    const [loading, setLoading] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleFileChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setUploading(true);
        setError('');

        const uploadData = new FormData();
        uploadData.append('file', file);

        try {
            const response = await axios.post('/api/upload', uploadData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });

            setFormData(prev => ({
                ...prev,
                video_url: response.data.url
            }));
        } catch (err) {
            setError('File upload failed. Please try again.');
            console.error(err);
        } finally {
            setUploading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        // Basic validation for video URL
        if (formData.lesson_type === 'video' && !formData.video_url) {
            setError('Video URL is required for video lessons');
            setLoading(false);
            return;
        }

        try {
            await axios.post('/api/lessons', formData);
            navigate(`/admin/courses/edit/${courseId}`);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to create lesson');
            setLoading(false);
        }
    };

    return (
        <Container maxWidth="md" sx={{ py: 8 }}>
            <Button
                startIcon={<ArrowBack />}
                onClick={() => navigate(`/admin/courses/edit/${courseId}`)}
                sx={{ mb: 4 }}
            >
                Back to Course
            </Button>

            <Card className="glass-panel">
                <CardContent sx={{ p: 4 }}>
                    <Box sx={{ mb: 4, textAlign: 'center' }}>
                        <Box sx={{
                            display: 'inline-flex',
                            p: 2,
                            borderRadius: '50%',
                            bgcolor: 'rgba(102, 126, 234, 0.1)',
                            mb: 2
                        }}>
                            <AddCircle sx={{ fontSize: 40, color: '#667eea' }} />
                        </Box>
                        <Typography variant="h4" component="h1" fontWeight="bold">
                            Add New Module
                        </Typography>
                        <Typography color="text.secondary">
                            Create a new lesson for this course
                        </Typography>
                    </Box>

                    {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

                    <form onSubmit={handleSubmit}>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                            <TextField
                                label="Lesson Title"
                                name="title"
                                value={formData.title}
                                onChange={handleChange}
                                required
                                fullWidth
                            />

                            <TextField
                                label="Description"
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                multiline
                                rows={2}
                                fullWidth
                            />

                            <FormControl fullWidth>
                                <InputLabel>Lesson Type</InputLabel>
                                <Select
                                    name="lesson_type"
                                    value={formData.lesson_type}
                                    label="Lesson Type"
                                    onChange={handleChange}
                                >
                                    <MenuItem value="text">Text / Article</MenuItem>
                                    <MenuItem value="video">Video</MenuItem>
                                </Select>
                            </FormControl>

                            {formData.lesson_type === 'video' && (
                                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                    <Button
                                        variant="outlined"
                                        component="label"
                                        startIcon={uploading ? <CircularProgress size={20} /> : <CloudUpload />}
                                        disabled={uploading}
                                    >
                                        {uploading ? 'Uploading...' : 'Upload Video'}
                                        <input
                                            type="file"
                                            hidden
                                            accept="video/*"
                                            onChange={handleFileChange}
                                        />
                                    </Button>

                                    <TextField
                                        label="Video URL"
                                        name="video_url"
                                        value={formData.video_url}
                                        onChange={handleChange}
                                        fullWidth
                                        helperText="Upload a video or enter a YouTube URL"
                                        InputProps={{
                                            readOnly: uploading,
                                        }}
                                    />
                                </Box>
                            )}

                            <TextField
                                label="Content / Notes"
                                name="content"
                                value={formData.content}
                                onChange={handleChange}
                                multiline
                                rows={6}
                                required
                                fullWidth
                                helperText="Enter the main text content or additional notes for this lesson."
                            />

                            <TextField
                                label="Duration (minutes)"
                                name="duration_minutes"
                                type="number"
                                value={formData.duration_minutes}
                                onChange={handleChange}
                                fullWidth
                            />

                            <Button
                                type="submit"
                                variant="contained"
                                size="large"
                                disabled={loading || uploading}
                                sx={{
                                    mt: 2,
                                    py: 1.5,
                                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                    fontWeight: 'bold'
                                }}
                            >
                                {loading ? <CircularProgress size={24} color="inherit" /> : 'Create Module'}
                            </Button>
                        </Box>
                    </form>
                </CardContent>
            </Card>
        </Container>
    );
};

export default AddLesson;
