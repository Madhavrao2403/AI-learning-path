// frontend/src/pages/LandingPage.jsx

import React, { useState } from 'react';
import { Container, Row, Col, Button, Card, Modal } from 'react-bootstrap';
import AppNavbar from '../components/AppNavbar';
import { LinkContainer } from 'react-router-bootstrap';

// Helper Component: Renders the feature icon block
const FeatureIcon = ({ iconClass, bgColor }) => (
    <div className="rounded-3 d-flex align-items-center justify-content-center mb-4 p-3 shadow-sm"
         // Uses custom color variables from index.css
         style={{ width: '64px', height: '64px', backgroundColor: `var(${bgColor})` }}>
        <i className={`${iconClass} fs-3 text-white`}></i>
    </div>
);

// Helper Component: Renders the functional Demo Modal
const DemoModal = ({ show, handleClose }) => {
    return (
        <Modal show={show} onHide={handleClose} size="lg" centered>
            <Modal.Header closeButton style={{ borderBottom: 'none' }}>
                <Modal.Title 
                    style={{ fontFamily: 'var(--font-heading)', color: 'var(--color-primary)' }}
                >
                    Learning Path Demo (1 Min)
                </Modal.Title>
            </Modal.Header>
            <Modal.Body className="p-0">
                {/* Placeholder for the Demo Video (16:9 aspect ratio) */}
                <div style={{ position: 'relative', paddingBottom: '56.25%', height: 0 }}>
                    <iframe 
                        src="https://www.youtube.com/embed/hJP5GqnTrNo?si=sYNDfqq9P5i8bIZf" // Placeholder video URL
                        title="Learning Path Demo" 
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                        allowFullScreen
                        style={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            width: '100%',
                            height: '100%',
                            border: 0
                        }}
                    ></iframe>
                </div>
            </Modal.Body>
        </Modal>
    );
};
// ----------------------------------------------------------------------


const LandingPage = () => {
    // State to control the visibility of the demo modal
    const [showModal, setShowModal] = useState(false);

    const handleShow = () => setShowModal(true);
    const handleClose = () => setShowModal(false);

    return (
        <>
            {/* The Professional Navbar */}
            <AppNavbar />

            <main>
                {/* 1. Hero Section: High-Impact and Focus */}
                <Container className="py-5 py-lg-6 text-center" style={{ minHeight: '80vh' }}>
                    <Row className="align-items-center justify-content-center">
                        <Col lg={10}>
                            
                            {/* Animated Headline with PRD Colors */}
                            <h1 className="display-3 fw-bolder mb-4 animate__animated animate__fadeInDown" 
                                style={{ fontFamily: 'var(--font-heading)', color: '#1F2937', lineHeight: '1.1' }}>
                                Unlock <span style={{ color: 'var(--color-primary)' }}>Personalized Mastery</span> 
                                <br/> with AI-Driven Learning Paths
                            </h1>
                            
                            {/* Lead Text */}
                            <p className="lead mb-5 fs-5 text-secondary animate__animated animate__fadeInUp" style={{ maxWidth: '800px', margin: '0 auto' }}>
                                Stop guessing and start mastering. We craft your ideal educational journey based on your unique style, progress, and ultimate career goals—**guaranteed efficiency**.
                            </p>
                            
                            {/* Functional Call-to-Action Buttons */}
                            <div className="d-flex justify-content-center mb-5 animate__animated animate__zoomIn">
                                <LinkContainer to="/signup">
                                    <Button 
                                      variant="primary" 
                                      size="lg" 
                                      className="me-4 shadow-lg"
                                    >
                                        Start Your Free Path
                                    </Button>
                                </LinkContainer>
                                
                                {/* Watch Demo Button (Fully functional) */}
                                <Button 
                                    variant="outline-dark" 
                                    size="lg" 
                                    className="fw-medium"
                                    onClick={handleShow} // Opens the modal
                                >
                                    <i className="bi bi-play-circle me-2"></i> Watch Demo (1 min)
                                </Button>
                            </div>

                            {/* Trust/Social Proof Placeholder */}
                            <div className="mt-5 pt-3 border-top text-muted small">
                                Trusted by students at leading universities worldwide.
                            </div>
                        </Col>
                    </Row>
                </Container>

                {/* 2. Feature Highlights Section: Modern Card-based UI */}
                <Container className="py-5">
                    <h2 className="text-center mb-6 fw-bold fs-3" style={{ color: 'var(--color-primary)', fontFamily: 'var(--font-heading)' }}>
                        Core Features for Optimized Learning
                    </h2>
                    <Row xs={1} md={3} className="g-5">
                        
                        {/* Feature 1: AI Path Generation */}
                        <Col>
                            {/* Uses custom-card-hover class for animation */}
                            <Card className="text-center p-4 custom-card-hover h-100">
                                <Card.Body className="d-flex flex-column align-items-center">
                                    <FeatureIcon iconClass="bi bi-cpu" bgColor="--color-primary" />
                                    <Card.Title className="mt-2 mb-2 fw-bold fs-5" style={{ color: 'var(--color-primary)' }}>
                                        AI Path Generation
                                    </Card.Title>
                                    <Card.Text className="text-secondary">
                                        Customized, highly efficient course sequences that adapt in real-time to your performance metrics.
                                    </Card.Text>
                                </Card.Body>
                            </Card>
                        </Col>
                        
                        {/* Feature 2: Skill Gap Analysis */}
                        <Col>
                            <Card className="text-center p-4 custom-card-hover h-100">
                                <Card.Body className="d-flex flex-column align-items-center">
                                    <FeatureIcon iconClass="bi bi-puzzle" bgColor="--color-accent" />
                                    <Card.Title className="mt-2 mb-2 fw-bold fs-5" style={{ color: 'var(--color-primary)' }}>
                                        Skill Gap Analysis
                                    </Card.Title>
                                    <Card.Text className="text-secondary">
                                        Pinpoint missing knowledge with precision and receive targeted topic recommendations instantly.
                                    </Card.Text>
                                </Card.Body>
                            </Card>
                        </Col>
                        
                        {/* Feature 3: Progress Tracking */}
                        <Col>
                            <Card className="text-center p-4 custom-card-hover h-100">
                                <Card.Body className="d-flex flex-column align-items-center">
                                    <FeatureIcon iconClass="bi bi-graph-up-arrow" bgColor="--color-attention" />
                                    <Card.Title className="mt-2 mb-2 fw-bold fs-5" style={{ color: 'var(--color-primary)' }}>
                                        Performance Analytics
                                    </Card.Title>
                                    <Card.Text className="text-secondary">
                                        Detailed, visual insights into your learning patterns, strengths, and velocity trends.
                                    </Card.Text>
                                </Card.Body>
                            </Card>
                        </Col>
                    </Row>
                </Container>

                {/* 3. Testimonial Section (Placeholder) */}
                <Container className="py-5 my-5 text-center" style={{ backgroundColor: 'var(--color-secondary-bg)', borderRadius: '15px' }}>
                     <Row className="justify-content-center">
                        <Col lg={8}>
                            <h3 className="mb-4 fw-light fst-italic">
                                "The adaptive path feature cut my learning time in half. It’s like having a personal tutor optimized by data."
                            </h3>
                            <p className="fw-bold" style={{ color: 'var(--color-primary)' }}>— Sarah J., Data Science Student</p>
                        </Col>
                     </Row>
                </Container>
            </main>

            {/* Footer */}
            <footer className="py-5" style={{ backgroundColor: '#1F2937', color: '#9CA3AF' }}>
                <Container>
                    {/* Add Footer Links/Columns here later */}
                    <div className="text-center pt-4 mt-4 border-top" style={{ borderColor: '#374151 !important' }}>
                        <p className="mb-0 small">&copy; {new Date().getFullYear()} Learning Path. All rights reserved.</p>
                    </div>
                </Container>
            </footer>

            {/* Render the Demo Modal */}
            <DemoModal show={showModal} handleClose={handleClose} />
        </>
    );
};

export default LandingPage;