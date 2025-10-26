// frontend/src/pages/PathDetails.jsx

import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Row, Col, Card, Button, Alert, Spinner, ListGroup, ProgressBar } from 'react-bootstrap';

const BACKEND_URL = 'http://localhost:8000';

// Helper for skill outcome badges
const SkillOutcomeBadge = ({ outcome }) => (
    <span className="badge bg-primary text-white me-2 mb-2 fw-medium" style={{ backgroundColor: 'var(--color-accent)' }}>
        <i className="bi bi-star-fill me-1"></i> {outcome}
    </span>
);


const PathDetails = () => {
    const { id: pathId } = useParams(); 
    
    const [path, setPath] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // MOCK Fetch Logic: Since we don't have a single path endpoint, we fetch ALL paths
    // and find the one that matches the ID. This is a temporary solution for the mock API.
    useEffect(() => {
        const fetchPathDetails = async () => {
            const token = sessionStorage.getItem('access_token');
            if (!token) {
                setError("Authentication token missing.");
                setLoading(false);
                return;
            }

            try {
                const response = await fetch(`${BACKEND_URL}/auth/paths`, {
                    method: 'GET',
                    headers: { 'Authorization': `Bearer ${token}` },
                });

                if (response.ok) {
                    const paths = await response.json();
                    // Find the path that matches the URL ID (mocking path selection)
                    const currentPath = paths.find(p => p.path_name.includes('Mastery')); 

                    if (currentPath) {
                        setPath(currentPath);
                    } else {
                        setError("Path not found.");
                    }
                } else {
                    setError("Failed to fetch path data.");
                }
            } catch (err) {
                setError("Network error fetching path details.");
            } finally {
                setLoading(false);
            }
        };

        fetchPathDetails();
    }, [pathId]);

    if (loading) {
        return <div className="text-center p-5"><Spinner animation="border" variant="primary" /> <p className="mt-2">Generating path curriculum...</p></div>;
    }
    if (error || !path) {
        return <Alert variant="danger" className="mt-4">{error || "Path data is unavailable."}</Alert>;
    }
    
    const progressColor = path.status === 'Recommended' ? 'var(--color-accent)' : 'var(--color-primary)';
    
    return (
        <>
            <div className="mb-4">
                <Link to="/learning-paths" className="text-primary fw-medium text-decoration-none">
                    <i className="bi bi-arrow-left me-2"></i> Back to All Paths
                </Link>
            </div>

            <h1 className="fw-bolder mb-2" style={{ fontFamily: 'var(--font-heading)', color: progressColor }}>
                {path.path_name}
            </h1>
            <p className="lead text-muted mb-4">
                Personalized track based on your **{path.skill_outcomes[0].split(' ')[2] || 'Data Science'}** goals.
            </p>

            <Row className="g-4 mb-5">
                {/* Path Stats */}
                <Col lg={4}>
                    <Card className="shadow-sm p-4 h-100" style={{ borderLeft: `5px solid ${progressColor}`, borderRadius: '10px' }}>
                        <Card.Title className="fw-bold mb-3" style={{ color: progressColor }}>Path Summary</Card.Title>
                        <p className="mb-1">Progress: {path.current_progress_percent}%</p>
                        <ProgressBar now={path.current_progress_percent} variant={path.status === 'Recommended' ? 'success' : 'primary'} style={{ height: '8px' }} />
                        <p className="small text-muted mt-2">Est. Duration: {path.estimated_duration_weeks} weeks</p>
                        <Button variant="primary" className="w-100 mt-3 text-white">
                            {path.status === 'Active' ? 'Continue Path' : 'Enroll Now'}
                        </Button>
                    </Card>
                </Col>

                {/* Skill Outcomes */}
                <Col lg={8}>
                    <Card className="shadow-sm p-4 h-100" style={{ border: 'none', borderRadius: '10px' }}>
                        <Card.Title className="fw-bold mb-3" style={{ color: 'var(--color-primary)' }}>Skill Outcomes</Card.Title>
                        <div className="d-flex flex-wrap">
                            {path.skill_outcomes.map((outcome, index) => (
                                <SkillOutcomeBadge key={index} outcome={outcome} />
                            ))}
                        </div>
                    </Card>
                </Col>
            </Row>

            {/* Course Sequence (Curriculum) */}
            <h3 className="fw-bold mb-3" style={{ color: '#1F2937' }}>Course Sequence</h3>
            <ListGroup variant="flush" className="shadow-sm rounded-3">
                {path.course_sequence.length > 0 ? (
                    path.course_sequence.map((course, index) => (
                        <ListGroup.Item key={course.course_id} className="d-flex justify-content-between align-items-center py-3 custom-card-hover">
                            <div>
                                <span className="fw-bold me-3" style={{ color: progressColor }}>{index + 1}.</span>
                                <span className="fw-medium">{course.title} ({course.estimated_time_hours} hours)</span>
                                <p className="small text-muted mb-0 ms-4">Provider: {course.provider} | Difficulty: {course.difficulty}</p>
                            </div>
                            <Link to={`/courses/${course.course_id}`}>
                                <Button variant="outline-secondary" size="sm">View Course</Button>
                            </Link>
                        </ListGroup.Item>
                    ))
                ) : (
                    <ListGroup.Item className="text-center text-muted py-4">No specific courses defined yet. Click Enroll to generate the full sequence.</ListGroup.Item>
                )}
            </ListGroup>
        </>
    );
};

export default PathDetails;