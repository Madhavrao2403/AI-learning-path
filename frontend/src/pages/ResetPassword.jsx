// frontend/src/pages/ResetPassword.jsx

import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Container, Row, Col, Card, Form, Button, Alert } from 'react-bootstrap';

const ResetPassword = () => {
    const [searchParams] = useSearchParams();
    // CRITICAL: Pull email from URL query param and decode it
    const email = decodeURIComponent(searchParams.get('email') || ''); 
    
    const [formData, setFormData] = useState({ newPassword: '', confirmPassword: '' });
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState(null);
    const navigate = useNavigate();
    const BACKEND_URL = 'http://localhost:8000'; 

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setError(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        setError(null);

        if (formData.newPassword !== formData.confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setLoading(true);

        try {
            const response = await fetch(`${BACKEND_URL}/auth/reset-password-confirm`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: email, // Use the email pulled from the URL
                    new_password: formData.newPassword,
                }),
            });

            const data = await response.json();

            if (response.ok) {
                setMessage(data.message + " You will be redirected to login shortly.");
                setTimeout(() => navigate('/login'), 3000); // Redirect after 3 seconds
            } else {
                setError(data.detail || 'Password reset failed. Please check your link.');
            }
        } catch (err) {
            setError('Could not connect to the server.');
        } finally {
            setLoading(false);
        }
    };

    // Displays an error card if the email parameter is missing from the URL
    if (!email) {
        return (
            <Container fluid className="d-flex align-items-center justify-content-center" style={{ minHeight: '100vh', backgroundColor: 'var(--color-secondary-bg)' }}>
                <Row className="w-100 justify-content-center">
                    <Col md={7} lg={5}>
                        <Card className="auth-card p-5 text-center">
                            <h2 className="text-danger mb-4" style={{ fontFamily: 'var(--font-heading)' }}>Invalid Reset Link</h2>
                            <p className="lead">We couldn't find the necessary reset parameters. Please initiate the password reset process again.</p>
                            <Link to="/reset-password" className="text-primary fw-bold mt-3">Try Forgot Password Again</Link>
                        </Card>
                    </Col>
                </Row>
            </Container>
        );
    }


    return (
        <Container fluid className="d-flex align-items-center justify-content-center" style={{ minHeight: '100vh', backgroundColor: 'var(--color-secondary-bg)' }}>
            <Row className="w-100 justify-content-center">
                <Col md={7} lg={5}>
                    <Card className="auth-card">
                        <Card.Header className="auth-card-header text-center">
                            Set New Password
                        </Card.Header>
                        <Card.Body className="p-4 p-md-5">
                            <h2 className="text-center mb-4 fs-3 fw-bold" style={{ color: '#444' }}>
                                Resetting for: {email}
                            </h2>

                            <Form onSubmit={handleSubmit}>
                                
                                {/* New Password Input */}
                                <Form.Group className="mb-3" controlId="newPassword">
                                    <Form.Control
                                        name="newPassword"
                                        type="password"
                                        required
                                        placeholder="Enter New Password"
                                        value={formData.newPassword}
                                        onChange={handleChange}
                                    />
                                </Form.Group>
                                
                                {/* Confirm Password Input */}
                                <Form.Group className="mb-4" controlId="confirmPassword">
                                    <Form.Control
                                        name="confirmPassword"
                                        type="password"
                                        required
                                        placeholder="Confirm New Password"
                                        value={formData.confirmPassword}
                                        onChange={handleChange}
                                    />
                                </Form.Group>
                                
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

                                {/* Submit Button */}
                                <Button 
                                    variant="primary" 
                                    type="submit" 
                                    disabled={loading} 
                                    className="w-100 mt-2 text-white fs-5"
                                >
                                    {loading ? 'Updating...' : 'Set New Password'}
                                </Button>
                            </Form>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
};

export default ResetPassword;