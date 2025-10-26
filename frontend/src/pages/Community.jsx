// frontend/src/pages/Community.jsx

import React from 'react';
import { Row, Col, Card, ListGroup, Button, Form } from 'react-bootstrap';
import { Link } from 'react-router-dom';

const Community = () => {
    // Mock Data for a professional, active community hub
    const featuredTopics = [
        { id: 1, title: "React State Management Debate: Context vs. Redux Toolkit", posts: 145, icon: "bi-chat-dots-fill", domain: "Programming" },
        { id: 2, title: "Best Practices for Career Goals: Q&A with Senior Mentors", posts: 89, icon: "bi-question-circle-fill", domain: "General" },
        { id: 3, title: "Share Your Latest Project: Python Data Visualization", posts: 210, icon: "bi-code-slash", domain: "Data Science" },
        { id: 4, title: "Tips for Mastering Kinesthetic Learning Styles", posts: 42, icon: "bi-lightbulb-fill", domain: "Learning Strategy" },
    ];

    const mentorSlots = [
        { name: "Dr. Evelyn Reed", specialty: "Data Science/AI", status: "Available", color: "var(--color-accent)" },
        { name: "Mark Chen", specialty: "UI/UX Design", status: "Booked", color: "var(--color-primary)" },
    ];

    return (
        <>
            <h1 className="fw-bolder mb-4" style={{ fontFamily: 'var(--font-heading)', color: '#1F2937' }}>
                Community & Social Learning
            </h1>
            <p className="lead text-muted mb-5">
                Connect with peers, find study groups, and get expert help to enhance your journey.
            </p>

            <Row className="g-4">
                {/* Left Column: Featured Forums */}
                <Col lg={8}>
                    <Card className="shadow-sm p-4 h-100" style={{ border: 'none', borderRadius: '10px' }}>
                        <Card.Title className="fw-bold mb-4" style={{ color: 'var(--color-primary)' }}>Featured Discussion Forums</Card.Title>
                        
                        <ListGroup variant="flush">
                            {featuredTopics.map((topic) => (
                                <ListGroup.Item key={topic.id} className="d-flex justify-content-between align-items-center custom-card-hover py-3">
                                    <div className="d-flex align-items-center">
                                        <i className={`${topic.icon} me-3 fs-5`} style={{ color: 'var(--color-primary)' }}></i>
                                        <div>
                                            <Link to={`/community/${topic.id}`} className="fw-medium text-decoration-none" style={{color: '#333'}}>
                                                {topic.title}
                                            </Link>
                                            <span className="d-block small text-muted mt-1">{topic.domain}</span>
                                        </div>
                                    </div>
                                    <div className="text-end">
                                        <span className="fw-bold d-block">{topic.posts}</span>
                                        <span className="small text-muted">Posts</span>
                                    </div>
                                </ListGroup.Item>
                            ))}
                        </ListGroup>
                        <Button variant="outline-primary" className="mt-4 fw-bold">View All Forums</Button>
                    </Card>
                </Col>

                {/* Right Column: Mentor Hub & Quick Actions */}
                <Col lg={4}>
                    <div className="d-grid gap-4">
                        {/* Mentor Connection Hub */}
                        <Card className="shadow-sm p-3 h-100" style={{ border: 'none', borderRadius: '10px', background: 'white' }}>
                            <Card.Title className="fw-bold mb-3 fs-5" style={{ color: 'var(--color-accent)' }}>Mentor Hub</Card.Title>
                            <ListGroup variant="flush">
                                {mentorSlots.map((mentor, index) => (
                                    <ListGroup.Item key={index} className="d-flex justify-content-between align-items-center p-2">
                                        <div>
                                            <p className="fw-medium mb-0">{mentor.name}</p>
                                            <p className="small text-muted mb-0">{mentor.specialty}</p>
                                        </div>
                                        <span className={`badge bg-${mentor.status === 'Available' ? 'success' : 'secondary'}`}>
                                            {mentor.status}
                                        </span>
                                    </ListGroup.Item>
                                ))}
                            </ListGroup>
                            <Button variant="outline-dark" size="sm" className="mt-3">Book a Session</Button>
                        </Card>
                        
                        {/* Start a Discussion Button */}
                        <Button variant="primary" className="fw-bold py-3 text-white">
                            <i className="bi bi-chat-left-text-fill me-2"></i> Start a New Discussion
                        </Button>
                    </div>
                </Col>
            </Row>
        </>
    );
};

export default Community;