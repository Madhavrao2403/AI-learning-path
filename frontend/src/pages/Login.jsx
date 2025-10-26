// frontend/src/pages/Login.jsx

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Container, Row, Col, Card, Form, Button, Alert } from 'react-bootstrap';

const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const BACKEND_URL = 'http://localhost:8000'; 

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const body = new URLSearchParams();
    body.append('username', formData.email); 
    body.append('password', formData.password);

    try {
      const response = await fetch(`${BACKEND_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: body.toString(),
      });
      
      const data = await response.json();

      if (response.ok) {
        // CRITICAL FIX: Switch from localStorage to sessionStorage
        sessionStorage.setItem('access_token', data.access_token);
        sessionStorage.setItem('user_id', data.user_id);
        sessionStorage.setItem('onboarding_complete', data.onboarding_complete); 
        
        const redirectPath = data.onboarding_complete ? '/dashboard' : '/onboarding/welcome';
        navigate(redirectPath); 
      } else {
        setError(data.detail || 'Login failed. Check your email and password.');
      }

    } catch (err) {
      setError('Could not connect to the server. Please check your network and backend.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
    <Container fluid className="d-flex align-items-center justify-content-center" style={{ minHeight: '100vh', backgroundColor: 'var(--color-secondary-bg)' }}>
      <Row className="w-100 justify-content-center">
        <Col md={7} lg={5}>
          <Card className="auth-card">
            <Card.Header className="auth-card-header text-center">
                Sign In to Learning Path
            </Card.Header>
            <Card.Body className="p-4 p-md-5">
              <h2 className="text-center mb-4 fs-3 fw-bold" style={{ color: '#444' }}>
                  Access Your Personalized Path
              </h2>
              
              <Form onSubmit={handleSubmit}>
                
                {/* Email Input */}
                <Form.Group className="mb-3" controlId="email-address">
                  <Form.Control
                    name="email"
                    type="email"
                    required
                    placeholder="Email address"
                    value={formData.email}
                    onChange={handleChange}
                  />
                </Form.Group>
                
                {/* Password Input */}
                <Form.Group className="mb-3" controlId="password">
                  <Form.Control
                    name="password"
                    type="password"
                    required
                    placeholder="Password"
                    value={formData.password}
                    onChange={handleChange}
                  />
                </Form.Group>

                {/* Remember Me & Forgot Password */}
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <Form.Check type="checkbox" label={<small className="text-muted">Remember me</small>} />
                    <Link to="/reset-password" className="text-primary text-decoration-none fw-medium small">
                        Forgot Password?
                    </Link>
                </div>
                
                {/* Error Message */}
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
                  {loading ? 'Authenticating...' : 'Sign In'}
                </Button>
              </Form>

              <div className="text-center mt-4 pt-3 border-top">
                <Link to="/signup" className="text-primary text-decoration-none fw-medium">
                  Don't have an account? <span className="fw-bold">Sign up</span>
                </Link>
              </div>

            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
    </>
  );
};

export default Login;