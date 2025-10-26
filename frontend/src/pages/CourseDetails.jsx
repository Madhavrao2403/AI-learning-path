// frontend/src/pages/CourseDetails.jsx

import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Container, Row, Col, Card, Button, Alert, Spinner, ListGroup } from 'react-bootstrap';

const BACKEND_URL = 'http://localhost:8000';

// Helper component for displaying star rating (reused from CourseCatalog)
const StarRating = ({ rating }) => {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;
    const emptyStars = 5 - Math.ceil(rating);

    return (
        <span className="me-2" style={{ color: 'var(--color-attention)' }}>
            {[...Array(fullStars)].map((_, i) => <i key={`full-${i}`} className="bi bi-star-fill me-1"></i>)}
            {hasHalfStar && <i className="bi bi-star-half me-1"></i>}
            {[...Array(emptyStars)].map((_, i) => <i key={`empty-${i}`} className="bi bi-star me-1" style={{ color: '#DDD' }}></i>)}
        </span>
    );
};


const CourseDetails = () => {
    // CRITICAL: Get the dynamic course_id from the URL
    const { id: courseId } = useParams(); 
    
    const [course, setCourse] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchDetails = async () => {
            const token = sessionStorage.getItem('access_token');
            if (!token) {
                setError("Authentication token missing.");
                setLoading(false);
                return;
            }

            try {
                // Fetch using the dynamic ID from the URL
                const response = await fetch(`${BACKEND_URL}/auth/courses/${courseId}`, {
                    method: 'GET',
                    headers: { 'Authorization': `Bearer ${token}` },
                });

                if (response.ok) {
                    const data = await response.json();
                    setCourse(data);
                } else {
                    const errorData = await response.json();
                    setError(errorData.detail || "Course not found or failed to load.");
                }
            } catch (err) {
                setError("Network error fetching course details.");
            } finally {
                setLoading(false);
            }
        };

        fetchDetails();
    }, [courseId]); // Rerun fetch if the courseId changes

    if (loading) {
        return <div className="text-center p-5"><Spinner animation="border" variant="primary" /> <p className="mt-2">Loading course details...</p></div>;
    }

    if (error) {
        return <Alert variant="danger" className="mt-4">{error}</Alert>;
    }
    
    if (!course) {
        return <Alert variant="warning" className="mt-4">Course data is missing.</Alert>;
    }


    return (
        <>
            <div className="mb-4">
                <Link to="/courses" className="text-primary fw-medium text-decoration-none">
                    <i className="bi bi-arrow-left me-2"></i> Back to Course Catalog
                </Link>
            </div>

            <Row className="mb-5">
                <Col lg={8}>
                    {/* Header Section */}
                    <h1 className="fw-bolder mb-2" style={{ fontFamily: 'var(--font-heading)', color: 'var(--color-primary)' }}>
                        {course.title}
                    </h1>
                    <p className="lead text-muted mb-4">{course.short_description}</p>
                    
                    <div className="d-flex align-items-center mb-4">
                        <StarRating rating={course.rating} />
                        <span className="fw-medium me-3">{course.rating} ({course.reviews_count} Reviews)</span>
                        <span className="badge bg-secondary me-3">{course.difficulty}</span>
                        <span className="badge" style={{ backgroundColor: 'var(--color-accent)' }}>{course.domain}</span>
                    </div>

                    {/* Long Description */}
                    <Card className="shadow-sm p-4 mb-4" style={{ border: 'none', borderRadius: '10px' }}>
                        <h4 className="fw-bold mb-3">Course Overview</h4>
                        <p>{course.long_description}</p>
                        <p className="fw-bold mt-3">Estimated Time: {course.estimated_time_hours} hours</p>
                    </Card>

                    {/* Curriculum Section */}
                    <h4 className="fw-bold mb-3 mt-5">Course Curriculum</h4>
                    <ListGroup variant="flush" className="shadow-sm rounded-3">
                        {course.curriculum.map((item, index) => (
                            <ListGroup.Item key={index} className="d-flex justify-content-between align-items-center">
                                <span><i className="bi bi-check-circle-fill me-2" style={{ color: 'var(--color-accent)' }}></i> {item}</span>
                            </ListGroup.Item>
                        ))}
                    </ListGroup>
                </Col>

                <Col lg={4}>
                    {/* Action Card (Enrollment) */}
                    <Card className="shadow-lg p-3" style={{ border: 'none', borderRadius: '10px' }}>
                        <Card.Body className="text-center">
                            <h4 className="fw-bold mb-4">Ready to Start?</h4>
                            <Button 
                                variant="primary" 
                                className="w-100 text-white fw-bold mb-3"
                            >
                                Enroll Now
                            </Button>
                            <p className="small text-muted">Integrates with {course.provider}</p>
                            
                            <hr />

                            {/* Instructor Info */}
                            <h5 className="fw-bold mb-2 mt-3">Instructor</h5>
                            <p className="mb-0 fw-medium">{course.instructor_name}</p>
                            <p className="small text-muted">{course.instructor_credentials}</p>
                            
                            {/* Prerequisites */}
                            {course.prerequisites.length > 0 && (
                                <div className="mt-3">
                                    <h6 className="fw-bold small text-start">Prerequisites:</h6>
                                    <ul className="text-start small text-muted">
                                        {course.prerequisites.map((req, index) => <li key={index}>{req}</li>)}
                                    </ul>
                                </div>
                            )}
                        </Card.Body>
                    </Card>
                </Col>
            </Row>

            {/* Additional Sections like Reviews and Related Courses would go here */}
        </>
    );
};

export default CourseDetails;