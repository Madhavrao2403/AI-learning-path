// frontend/src/pages/ProgressTracking.jsx

import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Alert, Spinner, ListGroup, ProgressBar, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';

const BACKEND_URL = 'http://localhost:8000';

const ProgressTracking = () => {
    const [progressData, setProgressData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchData = async () => {
            const token = sessionStorage.getItem('access_token');
            if (!token) return;

            try {
                const response = await fetch(`${BACKEND_URL}/auth/progress/data`, {
                    method: 'GET',
                    headers: { 'Authorization': `Bearer ${token}` },
                });

                if (response.ok) {
                    const data = await response.json();
                    setProgressData(data);
                } else {
                    setError("Failed to fetch progress data.");
                }
            } catch (err) {
                setError("Network error fetching data.");
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    if (loading) {
        return <div className="text-center p-5"><Spinner animation="border" variant="primary" /> <p className="mt-2">Loading progress report...</p></div>;
    }

    if (error) {
        return <Alert variant="danger">{error}</Alert>;
    }

    return (
        <>
            <h1 className="fw-bolder mb-4" style={{ fontFamily: 'var(--font-heading)', color: '#1F2937' }}>
                Progress Tracking & Report
            </h1>
            <p className="lead text-muted mb-5">
                Real-time monitoring of your skill development and learning milestones.
            </p>

            <Row className="g-4 mb-5">
                {/* 1. Overall Completion Card */}
                <Col lg={4}>
                    <Card className="shadow-sm p-4 h-100" style={{ border: 'none', borderRadius: '10px', background: 'white' }}>
                        <Card.Title className="fw-bold mb-3" style={{ color: 'var(--color-primary)' }}>Overall Progress</Card.Title>
                        <h1 className="fw-bolder" style={{ color: 'var(--color-accent)', fontSize: '3.5rem' }}>{progressData.overall_completion_percent}%</h1>
                        <p className="small text-muted">Total progress across all enrolled courses.</p>
                        <Link to="/analytics" className="text-primary fw-medium text-decoration-none mt-2">
                           View Detailed Analytics <i className="bi bi-arrow-right"></i>
                        </Link>
                    </Card>
                </Col>

                {/* 2. Quick Stats */}
                <Col lg={8}>
                    <Row className="g-4">
                        <Col md={6}>
                            <Card className="shadow-sm p-3 custom-card-hover" style={{ border: 'none', borderRadius: '10px' }}>
                                <i className="bi bi-book-fill fs-3 mb-2" style={{ color: 'var(--color-accent)' }}></i>
                                <h4 className="fw-bolder">{progressData.total_courses_completed}</h4>
                                <p className="small text-muted mb-0">Courses Completed</p>
                            </Card>
                        </Col>
                        <Col md={6}>
                            <Card className="shadow-sm p-3 custom-card-hover" style={{ border: 'none', borderRadius: '10px' }}>
                                <i className="bi bi-hourglass-split fs-3 mb-2" style={{ color: 'var(--color-primary)' }}></i>
                                <h4 className="fw-bolder">{progressData.total_hours_spent}</h4>
                                <p className="small text-muted mb-0">Total Hours Spent</p>
                            </Card>
                        </Col>
                    </Row>
                </Col>
            </Row>
            
            {/* 3. Active Course Progress */}
            <h3 className="fw-bold mb-3" style={{ color: '#1F2937' }}>Active Course Progress</h3>
            <ListGroup className="shadow-sm mb-5" style={{ borderRadius: '10px' }}>
                {progressData.active_courses.map((course, index) => (
                    <ListGroup.Item key={index} className="d-flex justify-content-between align-items-center">
                        <span className="fw-medium">{course.title}</span>
                        <div style={{ width: '40%' }}>
                            <ProgressBar 
                                now={course.progress} 
                                label={`${course.progress}%`}
                                variant="primary" 
                                style={{ height: '8px' }}
                            />
                        </div>
                        <span className={`badge ${course.score ? 'bg-success' : 'bg-secondary'}`}>
                            {course.score ? `Score: ${course.score}` : 'In Progress'}
                        </span>
                    </ListGroup.Item>
                ))}
            </ListGroup>

            {/* 4. Achievements Gallery */}
            <h3 className="fw-bold mb-3" style={{ color: '#1F2937' }}>Achievements Gallery</h3>
            <Row xs={1} md={3} lg={4} className="g-4">
                {progressData.achievements.map((ach, index) => (
                    <Col key={index}>
                        <Card className="custom-card-hover text-center p-3 h-100" style={{ border: 'none', borderRadius: '10px' }}>
                            <i className={`bi ${ach.icon} fs-1 mb-2`} style={{ color: 'var(--color-attention)' }}></i>
                            <h5 className="fw-bold mb-1">{ach.name}</h5>
                            <p className="small text-muted mb-0">Earned: {ach.date}</p>
                        </Card>
                    </Col>
                ))}
            </Row>
        </>
    );
};

export default ProgressTracking;