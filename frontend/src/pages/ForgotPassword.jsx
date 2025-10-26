// frontend/src/pages/ForgotPassword.jsx

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Container, Row, Col, Card, Form, Button, Alert } from 'react-bootstrap';

const ForgotPassword = () => {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState(null);
    const [showResetGuide, setShowResetGuide] = useState(false); 
    
    const navigate = useNavigate();
    const BACKEND_URL = 'http://localhost:8000'; 

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');
        setError(null);

        try {
            // CRITICAL FIX: Sending data as JSON
            const response = await fetch(`${BACKEND_URL}/auth/forgot-password`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' }, // <-- NEW Header
                body: JSON.stringify({ email: email }),          // <-- NEW Body
            });

            const data = await response.json();

            if (response.ok) {
                setMessage(data.message);
                setShowResetGuide(true); 
            } else {
                setError(data.detail || 'An error occurred during the reset request.');
            }
        } catch (err) {
            setError('Could not connect to the server. Please check your network and backend.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Container fluid className="d-flex align-items-center justify-content-center" style={{ minHeight: '100vh', backgroundColor: 'var(--color-secondary-bg)'}}>
            <Row className="w-100 justify-content-center">
                <Col md={7} lg={5}>
                    <Card className="auth-card">
                        <Card.Header className="auth-card-header text-center">
                            Forgot Password
                        </Card.Header>
                        <Card.Body className="p-4 p-md-5">
                            <h2 className="text-center mb-4 fs-3 fw-bold" style={{ color: '#444' }}>
                                Reset Your Access
                            </h2>
                            <p className="text-muted text-center small mb-4">
                                Enter your email address to receive a password reset link.
                            </p>

                            <Form onSubmit={handleSubmit}>
                                
                                {/* Email Input (Hidden after success) */}
                                {!showResetGuide && ( 
                                    <Form.Group className="mb-4" controlId="email-address">
                                        <Form.Control
                                            type="email"
                                            required
                                            placeholder="Enter registered email address"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                        />
                                    </Form.Group>
                                )}
                                
                                {/* Messages */}
                                {message && (
                                    <Alert variant="success" className="text-white fw-medium" style={{ backgroundColor: 'var(--color-accent)', borderColor: 'var(--color-accent)' }}>
                                        {message}
                                    </Alert>
                                )}
                                {error && (
                                    <Alert variant="danger" className="text-white fw-medium" style={{ backgroundColor: 'var(--color-warning)', borderColor: 'var(--color-warning)' }}>
                                        {error}
                                    </Alert>
                                )}

                                {/* Submit/Guide Button */}
                                {!showResetGuide ? (
                                    <Button 
                                        variant="primary" 
                                        type="submit" 
                                        disabled={loading} 
                                        className="w-100 mt-2 text-white fs-5"
                                    >
                                        {loading ? 'Sending Link...' : 'Send Reset Link'}
                                    </Button>
                                ) : (
                                    // Guide button redirects to the reset page with the email in the URL
                                    <Button 
                                        variant="primary" 
                                        onClick={() => navigate(`/reset-password-confirm?email=${encodeURIComponent(email)}`)}
                                        className="w-100 mt-2 text-white fs-5"
                                    >
                                        Click here to Reset Password
                                    </Button>
                                )}
                            </Form>

                            <div className="text-center mt-4 pt-3 border-top">
                                <Link to="/login" className="text-primary text-decoration-none fw-medium">
                                    <i className="bi bi-arrow-left me-1"></i> Back to Login
                                </Link>
                            </div>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
};

export default ForgotPassword;