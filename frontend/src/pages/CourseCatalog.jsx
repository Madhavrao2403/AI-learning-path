// frontend/src/pages/CourseCatalog.jsx

import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Alert, Spinner, Form } from 'react-bootstrap';
import { Link } from 'react-router-dom';

const BACKEND_URL = 'http://localhost:8000';

// Helper component for displaying star rating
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

const CourseCatalog = () => {
    const [courses, setCourses] = useState([]);
    const [filteredCourses, setFilteredCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [filters, setFilters] = useState({ domain: 'All', difficulty: 'All' });

    // Fetch data on mount
    useEffect(() => {
        const fetchCourses = async () => {
            const token = sessionStorage.getItem('access_token');
            if (!token) {
                setError("Authentication token missing.");
                setLoading(false);
                return;
            }

            try {
                const response = await fetch(`${BACKEND_URL}/auth/courses`, {
                    method: 'GET',
                    headers: { 'Authorization': `Bearer ${token}` },
                });

                if (response.ok) {
                    const data = await response.json();
                    setCourses(data);
                    setFilteredCourses(data);
                } else {
                    setError("Failed to fetch course catalog.");
                }
            } catch (err) {
                setError("Network error fetching course data.");
            } finally {
                setLoading(false);
            }
        };

        fetchCourses();
    }, []);

    // Filter logic
    useEffect(() => {
        let updatedList = courses;

        if (filters.domain !== 'All') {
            updatedList = updatedList.filter(c => c.domain === filters.domain);
        }
        if (filters.difficulty !== 'All') {
            updatedList = updatedList.filter(c => c.difficulty === filters.difficulty);
        }

        setFilteredCourses(updatedList);
    }, [courses, filters]);

    const handleFilterChange = (e) => {
        setFilters({ ...filters, [e.target.name]: e.target.value });
    };

    if (loading) {
        return <div className="text-center p-5"><Spinner animation="border" variant="primary" /> <p className="mt-2">Loading course catalog...</p></div>;
    }

    if (error) {
        return <Alert variant="danger">{error}</Alert>;
    }
    
    // Domain and Difficulty options based on mock data
    const domainOptions = ['All', 'Data Science', 'Programming', 'Design'];
    const difficultyOptions = ['All', 'Beginner', 'Intermediate', 'Advanced'];

    return (
        <>
            <h1 className="fw-bolder mb-2" style={{ fontFamily: 'var(--font-heading)', color: '#1F2937' }}>
                Course Catalog
            </h1>
            <p className="lead text-muted mb-4">
                {courses.length} courses found across multiple domains.
            </p>

            {/* Filtering Controls */}
            <Card className="shadow-sm p-4 mb-5" style={{ borderRadius: '10px' }}>
                <Row>
                    <Col md={4}>
                        <Form.Group controlId="domainFilter">
                            <Form.Label className="fw-medium">Filter by Domain</Form.Label>
                            <Form.Select name="domain" value={filters.domain} onChange={handleFilterChange}>
                                {domainOptions.map(d => <option key={d} value={d}>{d}</option>)}
                            </Form.Select>
                        </Form.Group>
                    </Col>
                    <Col md={4}>
                        <Form.Group controlId="difficultyFilter">
                            <Form.Label className="fw-medium">Filter by Difficulty</Form.Label>
                            <Form.Select name="difficulty" value={filters.difficulty} onChange={handleFilterChange}>
                                {difficultyOptions.map(d => <option key={d} value={d}>{d}</option>)}
                            </Form.Select>
                        </Form.Group>
                    </Col>
                    <Col md={4} className="d-flex align-items-end">
                        <Button variant="outline-secondary" className="w-100" onClick={() => setFilters({ domain: 'All', difficulty: 'All' })}>
                            Clear Filters
                        </Button>
                    </Col>
                </Row>
            </Card>

            {/* Course Grid */}
            <Row xs={1} md={2} lg={3} className="g-4">
                {filteredCourses.length > 0 ? (
                    filteredCourses.map((course) => (
                        <Col key={course.course_id}>
                            <Card className="custom-card-hover h-100 p-3" style={{ borderRadius: '10px' }}>
                                <Card.Body className="d-flex flex-column">
                                    <span className="badge mb-2" style={{ backgroundColor: 'var(--color-primary)', color: 'white' }}>{course.domain}</span>
                                    <h5 className="fw-bold" style={{ color: '#1F2937', fontFamily: 'var(--font-heading)' }}>{course.title}</h5>
                                    <p className="small text-muted flex-grow-1">{course.short_description}</p>
                                    
                                    <div className="d-flex justify-content-between align-items-center small mt-2 pt-2 border-top">
                                        <div>
                                            <StarRating rating={course.rating} />
                                            <span className="fw-medium">{course.rating} ({course.reviews_count})</span>
                                        </div>
                                        <span className={`fw-bold badge bg-${course.difficulty === 'Advanced' ? 'warning' : 'info'} text-dark`}>
                                            {course.difficulty}
                                        </span>
                                    </div>
                                </Card.Body>
                                <Card.Footer className="bg-white border-0 pt-0 pb-3">
                                    <Link to={`/courses/${course.course_id}`}>
                                        <Button variant="outline-primary" className="w-100 fw-bold">View Details</Button>
                                    </Link>
                                </Card.Footer>
                            </Card>
                        </Col>
                    ))
                ) : (
                    <Col><Alert variant="secondary">No courses match your current filters.</Alert></Col>
                )}
            </Row>
        </>
    );
};

export default CourseCatalog;