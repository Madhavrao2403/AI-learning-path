// frontend/src/pages/SignUp.jsx

import React, { useState } from 'react';
import { Link } from 'react-router-dom'; 
import { Container, Row, Col, Card, Form, Button, Alert, Modal } from 'react-bootstrap';


// --- COMPONENT: Terms of Service Modal (View without leaving page) ---
const TermsModal = ({ show, handleClose }) => (
    <Modal show={show} onHide={handleClose} size="lg" scrollable centered>
        <Modal.Header closeButton>
            <Modal.Title style={{ fontFamily: 'var(--font-heading)', color: 'var(--color-primary)' }}>
                Terms of Service and Privacy Policy
            </Modal.Title>
        </Modal.Header>
        <Modal.Body>
            <p className="fw-bold">1. Introduction to Learning Path</p>
            <p className="text-muted small">
                Welcome to Learning Path. By accessing or using our service, you agree to be bound by these Terms.
                Our AI system uses your profile data, progress, and learning style to generate personalized paths.
            </p>
            <p className="fw-bold">2. Data Usage and Privacy</p>
            <p className="text-muted small">
                We collect data solely to optimize your learning experience and improve our AI models.
                We commit to protecting your privacy and ensuring data security.
            </p>
            <p className="fw-bold">3. User Responsibilities</p>
            <p className="text-muted small">
                You agree to provide accurate information and safeguard your account credentials.
            </p>
        </Modal.Body>
        <Modal.Footer>
            <Button variant="outline-secondary" onClick={handleClose}>
                Close and Agree
            </Button>
        </Modal.Footer>
    </Modal>
);
// --------------------------------------------------------


const SignUp = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    fullName: '', 
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [showTerms, setShowTerms] = useState(false); // State for Terms Modal

  const BACKEND_URL = 'http://localhost:8000'; 

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError(null);
  };

  const handleShowTerms = (e) => {
    e.preventDefault(); 
    setShowTerms(true);
  };
  const handleCloseTerms = () => setShowTerms(false);


  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${BACKEND_URL}/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            email: formData.email, 
            password: formData.password,
            full_name: formData.fullName,
        }),
      });
      
      const data = await response.json();

      if (response.ok) {
        setSuccess(true);
        setFormData({ email: '', password: '', confirmPassword: '', fullName: '' }); 
      } else {
        setError(data.detail || 'Registration failed due to a server error.');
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
                Create Your Account
            </Card.Header>
            <Card.Body className="p-4 p-md-5">
              <h2 className="text-center mb-4 fs-3 fw-bold" style={{ color: '#444' }}>
                  Start Your Learning Journey
              </h2>
              
              <Form onSubmit={handleSubmit}>
                
                {/* Full Name Input */}
                <Form.Group className="mb-3" controlId="full-name">
                  <Form.Control
                    name="fullName"
                    type="text"
                    required
                    placeholder="Full Name"
                    value={formData.fullName}
                    onChange={handleChange}
                  />
                </Form.Group>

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

                {/* Confirm Password Input */}
                <Form.Group className="mb-4" controlId="confirmPassword">
                  <Form.Control
                    name="confirmPassword"
                    type="password"
                    required
                    placeholder="Confirm Password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                  />
                </Form.Group>
                
                {/* Terms and Privacy Checkbox (Functional Modal Link) */}
                <Form.Group className="mb-4" controlId="formBasicCheckbox">
                    <Form.Check type="checkbox" required label={
                        <small className="text-muted">I agree to the 
                            <a href="#" onClick={handleShowTerms} style={{ color: 'var(--color-primary)' }}>Terms of Service</a>.
                        </small>
                    } />
                </Form.Group>
                
                {/* Messages (Error/Success) */}
                {error && (
                  <Alert variant="danger" className="text-white fw-medium" style={{ backgroundColor: 'var(--color-warning)', borderColor: 'var(--color-warning)' }}>
                    {error}
                  </Alert>
                )}
                {success && (
                  <Alert variant="success" className="text-white fw-medium" style={{ backgroundColor: 'var(--color-accent)', borderColor: 'var(--color-accent)' }}>
                    🎉 Registration successful! <Link to="/login" className="alert-link text-white text-decoration-underline">Log in here.</Link>
                  </Alert>
                )}

                {/* Submit Button */}
                <Button 
                  variant="primary" 
                  type="submit" 
                  disabled={loading} 
                  className="w-100 mt-2 text-white fs-5"
                >
                  {loading ? 'Processing...' : 'Create Account'}
                </Button>
              </Form>

              <div className="text-center mt-4 pt-3 border-top">
                <Link to="/login" className="text-primary text-decoration-none fw-medium">
                  Already have an account? <span className="fw-bold">Log in</span>
                </Link>
              </div>

            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
    
    {/* Render Terms Modal */}
    <TermsModal show={showTerms} handleClose={handleCloseTerms} />
    </>
  );
};

export default SignUp;