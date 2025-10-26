// frontend/src/pages/Dashboard.jsx

import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Button, Alert } from 'react-bootstrap';
import { Link } from 'react-router-dom'; 

const BACKEND_URL = 'http://localhost:8000';

// Helper component for a modern, circular progress indicator (Placeholder)
const CircularProgress = ({ percent, label, colorVar }) => {
    // Default to 0 if percent is null
    const safePercent = percent || 0;
    const radius = 50;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (safePercent / 100) * circumference;

    return (
        <div className="text-center position-relative d-inline-block" style={{ width: '120px', height: '120px' }}>
            <svg viewBox="0 0 120 120" className="position-absolute" style={{ transform: 'rotate(-90deg)' }}>
                <circle cx="60" cy="60" r={radius} fill="none" stroke="#E5E7EB" strokeWidth="12" />
                <circle
                    cx="60"
                    cy="60"
                    r={radius}
                    fill="none"
                    stroke={`var(${colorVar})`}
                    strokeWidth="12"
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                    strokeLinecap="round"
                    style={{ transition: 'stroke-dashoffset 0.6s ease-in-out' }}
                />
            </svg>
            <div className="position-absolute top-50 start-50 translate-middle">
                <h3 className="mb-0 fw-bold" style={{ color: `var(${colorVar})` }}>{safePercent}%</h3>
                <p className="small text-muted mb-0">{label}</p>
            </div>
        </div>
    );
};

// Helper component for recommended course cards
const CourseCard = ({ title, domain, progress, icon, colorVar }) => (
    <Card className="custom-card-hover h-100" style={{ borderRadius: '10px' }}>
        <Card.Body>
            <div className="d-flex justify-content-between align-items-start mb-3">
                <div className="d-flex align-items-center">
                    <i className={`${icon} fs-4 me-3`} style={{ color: `var(${colorVar})` }}></i>
                    <div>
                        <h5 className="fw-bold mb-0" style={{ color: '#333' }}>{title}</h5>
                        <p className="small text-muted mb-0">{domain}</p>
                    </div>
                </div>
                <div className="text-end">
                    <p className="mb-0 small fw-bold" style={{ color: `var(${colorVar})` }}>{progress}%</p>
                </div>
            </div>
            {/* Simple linear progress bar simulation */}
            <div className="progress" style={{ height: '5px' }}>
                <div 
                    className="progress-bar" 
                    role="progressbar" 
                    style={{ width: `${progress}%`, backgroundColor: `var(${colorVar})` }} 
                    aria-valuenow={progress} 
                    aria-valuemin="0" 
                    aria-valuemax="100"
                ></div>
            </div>
            <div className="mt-3 text-end">
                {/* Link to Course Details Page */}
                <Link to="/courses/course-id" style={{ textDecoration: 'none' }}>
                    <Button variant="link" size="sm" style={{ color: `var(${colorVar})` }}>
                        View Course <i className="bi bi-arrow-right"></i>
                    </Button>
                </Link>
            </div>
        </Card.Body>
    </Card>
);


const Dashboard = () => {
    // STATE for dynamic user data and loading status
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    
    // Placeholder Data Structure (Now derived or set to default)
    const activePath = user?.active_path_name || 'AI Path Generating...';
    const pathProgress = user?.path_progress || 0;
    
    const quickStats = [
        { label: "Skill Level", value: user?.current_skill_assessment?.split(' ')[0] || 'N/A', icon: 'bi-award-fill', color: '--color-attention' },
        { label: "Courses Completed", value: user?.courses_completed_count || 0, icon: 'bi-check-circle-fill', color: '--color-accent' },
        { label: "Hours Learned", value: user?.hours_learned || 0, icon: 'bi-clock-fill', color: '--color-primary' },
    ];
    
    const recommendations = [
        { title: "Foundations of AI", domain: user?.domains_of_interest?.[0] || 'Tech', progress: 0, icon: 'bi-code-slash', colorVar: '--color-primary' },
        { title: "Learning Style Optimization", domain: user?.learning_style || 'Style', progress: 0, icon: 'bi-lightbulb', colorVar: '--color-accent' },
    ];

    // useEffect hook to fetch data when the component mounts
    useEffect(() => {
        const fetchUserProfile = async () => {
            const token = sessionStorage.getItem('access_token');
            if (!token) {
                setError("Authentication token missing.");
                setLoading(false);
                return;
            }

            try {
                const response = await fetch(`${BACKEND_URL}/auth/profile/me`, {
                    method: 'GET',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                    },
                });

                if (response.ok) {
                    const userData = await response.json();
                    setUser(userData);
                } else {
                    const errorData = await response.json();
                    setError(errorData.detail || "Failed to load user profile.");
                }
            } catch (err) {
                setError("Network error occurred while fetching user data.");
            } finally {
                setLoading(false);
            }
        };

        fetchUserProfile();
    }, []); 

    if (loading) {
        return <div className="text-center p-5"><div className="spinner-border text-primary" role="status"></div><p className="mt-2">Loading dashboard data...</p></div>;
    }

    if (error) {
        return <Alert variant="danger" className="mt-4">{error}</Alert>;
    }
    
    // Determine the name to display (use full_name if available, otherwise email)
    const displayName = user?.full_name || user?.email || 'User';


    return (
        <>
            {/* 1. Content Header (Replaced old DashboardHeader component) */}
            <Row className="mb-4">
                <Col>
                    <h1 className="fw-bolder" style={{ fontFamily: 'var(--font-heading)', color: '#1F2937' }}>
                        Dashboard Overview
                    </h1>
                    <p className="lead text-muted">
                        Hello, {displayName}! Let's review your personalized progress.
                    </p>
                </Col>
            </Row>


            {/* 2. Current Learning Path & Quick Stats */}
            <Row className="g-4 mb-5">
                <Col lg={4}>
                    {/* Current Path Progress Card */}
                    <Card className="shadow-sm p-4 h-100" style={{ border: 'none', borderRadius: '10px', backgroundColor: 'white' }}>
                        <h4 className="fw-bold mb-4" style={{ color: 'var(--color-primary)' }}>
                            Active Path: {activePath}
                        </h4>
                        <div className="d-flex justify-content-center mb-4">
                            <CircularProgress 
                                percent={pathProgress} 
                                label="Completion" 
                                colorVar="--color-primary" 
                            />
                        </div>
                        <p className="text-center small text-muted">
                            Goal: **{user?.career_goals || 'Not specified during onboarding.'}**
                        </p>
                        <div className="text-center mt-3">
                            {/* Link to Path Details Page */}
                            <Link to="/learning-paths/current-path-id" style={{ textDecoration: 'none' }}>
                                <Button variant="primary" className="w-75 text-white">
                                    Continue Path
                                </Button>
                            </Link>
                        </div>
                    </Card>
                </Col>

                <Col lg={8}>
                    {/* Quick Stats Grid */}
                    <Row className="g-4 h-100">
                        {quickStats.map((stat, index) => (
                            <Col md={4} key={index}>
                                <Card className="shadow-sm p-3 custom-card-hover h-100" style={{ border: 'none', borderRadius: '10px' }}>
                                    <Card.Body className="d-flex flex-column justify-content-between">
                                        <i className={`bi ${stat.icon} fs-2 mb-2`} style={{ color: `var(${stat.color})` }}></i>
                                        <h3 className="fw-bolder mb-0" style={{ color: '#1F2937' }}>{stat.value}</h3>
                                        <p className="small text-muted mb-0">{stat.label}</p>
                                    </Card.Body>
                                </Card>
                            </Col>
                        ))}
                        {/* Milestone Card */}
                        <Col md={4}>
                            <Card className="shadow-sm p-3 custom-card-hover h-100" style={{ border: 'none', borderRadius: '10px', background: '#e0fcf2' }}>
                                <Card.Body className="d-flex flex-column justify-content-between">
                                    <i className="bi bi-lightbulb-fill fs-2 mb-2" style={{ color: 'var(--color-accent)' }}></i>
                                    <h5 className="fw-bold mb-0" style={{ color: 'var(--color-accent)' }}>Learning Style</h5>
                                    <p className="small text-dark mb-0">{user?.learning_style || 'Not assessed'}</p>
                                </Card.Body>
                            </Card>
                        </Col>
                    </Row>
                </Col>
            </Row>

            {/* 3. Recommended Next Steps / Courses */}
            <Row className="mb-5">
                <Col>
                    <h2 className="fw-bold mb-4" style={{ fontFamily: 'var(--font-heading)', color: '#1F2937' }}>
                        Recommended Next Steps
                    </h2>
                </Col>
            </Row>
            <Row className="g-4">
                {recommendations.map((course, index) => (
                    <Col md={6} key={index}>
                        <CourseCard {...course} />
                    </Col>
                ))}
            </Row>
        </>
    );
};

export default Dashboard;