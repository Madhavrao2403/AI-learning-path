// frontend/src/components/OnboardingLayout.jsx

import React from 'react';
import { Container, Row, Col, Button, Card, ProgressBar } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import useAuth from '../useAuth';

// Defines the 4 steps of onboarding
const STEPS = [
    { path: '/onboarding/welcome', name: 'Welcome' },
    { path: '/onboarding/profile', name: 'Profile' },
    { path: '/onboarding/learning-style', name: 'Style' },
    { path: '/onboarding/interests', name: 'Interests' },
];

const OnboardingLayout = ({ stepIndex, children, onNext, onPrevious, loading }) => {
    const navigate = useNavigate();
    const { logout } = useAuth();
    
    // Calculate progress percentage
    const progress = (stepIndex / STEPS.length) * 100;

    return (
        <Container fluid className="py-5" style={{ minHeight: '100vh', backgroundColor: 'var(--color-secondary-bg)' }}>
            <Row className="justify-content-center">
                <Col md={10} lg={8}>
                    <Card className="shadow-lg p-md-5 p-3" style={{ border: 'none', borderRadius: '15px' }}>
                        <Card.Header className="bg-white border-0 pt-4 pb-0">
                            <div className="d-flex justify-content-between align-items-center mb-3">
                                <h3 style={{ color: 'var(--color-primary)', fontFamily: 'var(--font-heading)' }}>
                                    Setup Progress: Step {stepIndex + 1} of 4
                                </h3>
                                {/* Skip Onboarding Option */}
                                <Link to="/dashboard" onClick={logout} className="text-muted small text-decoration-none">
                                    Skip & Logout
                                </Link>
                            </div>
                            
                            {/* Progress Indicator */}
                            <ProgressBar 
                                now={progress} 
                                // Uses PRD accent color
                                variant="success" 
                                className="mb-4"
                                style={{ height: '8px' }}
                            />
                        </Card.Header>

                        <Card.Body>
                            {/* Renders the content of the current step */}
                            {children}
                        </Card.Body>

                        <Card.Footer className="bg-white border-0 pt-0">
                            <div className="d-flex justify-content-between">
                                {/* Previous Button */}
                                <Button 
                                    variant="outline-secondary" 
                                    disabled={stepIndex === 0 || loading}
                                    onClick={onPrevious}
                                >
                                    <i className="bi bi-arrow-left me-2"></i> Previous
                                </Button>
                                
                                {/* Next/Complete Button */}
                                <Button 
                                    variant="primary" 
                                    className="text-white"
                                    disabled={loading}
                                    onClick={onNext}
                                >
                                    {loading ? (
                                        <>
                                            <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                            {stepIndex === STEPS.length - 1 ? 'Completing...' : 'Saving & Continuing'}
                                        </>
                                    ) : (
                                        <>
                                            {stepIndex === STEPS.length - 1 ? 'Complete Setup' : 'Next Step'} 
                                            <i className="bi bi-arrow-right ms-2"></i>
                                        </>
                                    )}
                                </Button>
                            </div>
                        </Card.Footer>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
};

export default OnboardingLayout;