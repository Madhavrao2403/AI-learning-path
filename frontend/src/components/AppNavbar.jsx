// frontend/src/components/AppNavbar.jsx

import React, { useState, useEffect } from 'react';
import { Navbar, Nav, Container, Button, NavDropdown, Spinner, Alert } from 'react-bootstrap';
import { LinkContainer } from 'react-router-bootstrap';
import { useNavigate } from 'react-router-dom';
import useAuth from '../useAuth'; 

const BACKEND_URL = 'http://localhost:8000';

const AppNavbar = () => {
    const { isAuthenticated, logout } = useAuth();
    const navigate = useNavigate();
    const [userName, setUserName] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Fetch user data if authenticated
    useEffect(() => {
        const fetchUserData = async () => {
            const token = sessionStorage.getItem('access_token');
            if (!isAuthenticated() || !token) {
                setUserName('');
                setLoading(false);
                return;
            }

            try {
                const response = await fetch(`${BACKEND_URL}/auth/profile/me`, {
                    method: 'GET',
                    headers: { 'Authorization': `Bearer ${token}` },
                });

                if (response.ok) {
                    const userData = await response.json();
                    // Use full_name if available, otherwise default to email prefix
                    const name = userData.full_name ? userData.full_name.split(' ')[0] : userData.email.split('@')[0];
                    setUserName(name);
                } else {
                    // If token fails, log out automatically
                    logout();
                    setError("Session expired. Please log in again.");
                }
            } catch (err) {
                setError("Network error fetching user data.");
            } finally {
                setLoading(false);
            }
        };

        // Only fetch if a session exists
        if (isAuthenticated()) {
            fetchUserData();
        } else {
            setLoading(false);
            setUserName('');
        }
    }, [isAuthenticated, logout]);

    const handleLogout = () => {
        // useAuth hook handles clearing session and redirect
        logout(); 
        navigate('/login', { replace: true });
    };

    const isAuth = isAuthenticated();

    // Use a loading state for a smooth transition if data is fetching
    if (loading) {
        return (
            <Navbar expand="lg" variant="light" className="shadow-sm py-3" style={{ backgroundColor: 'white' }}>
                <Container>
                    <Navbar.Brand className="fw-bold fs-4" style={{ color: 'var(--color-primary)' }}>Loading...</Navbar.Brand>
                    <Spinner animation="border" size="sm" />
                </Container>
            </Navbar>
        );
    }
    
    // Display error if fetching failed
    if (error && isAuth) {
        return <Alert variant="danger">{error}</Alert>;
    }


    return (
        <Navbar 
            expand="lg" 
            variant="light" 
            className="shadow-sm py-3" 
            style={{ backgroundColor: 'white', borderBottom: '1px solid #E5E7EB' }} 
        >
            <Container fluid> {/* Use fluid container for full width */}
                
                {/* Left: Logo/Brand */}
                <LinkContainer to={isAuth ? "/dashboard" : "/"}>
                    <Navbar.Brand 
                        className="fw-bold fs-4" 
                        style={{ fontFamily: 'var(--font-heading)', color: 'var(--color-primary)' }}
                    >
                        Learning<span style={{ color: 'var(--color-accent)' }}>Path</span>
                    </Navbar.Brand>
                </LinkContainer>

                <Navbar.Toggle aria-controls="basic-navbar-nav" />
                
                <Navbar.Collapse id="basic-navbar-nav">
                    <Nav className="ms-auto align-items-center">
                        
                        {/* CONDITIONAL NAVIGATION LOGIC */}
                        {!isAuth ? ( 
                            <>
                                {/* Login Link */}
                                <LinkContainer to="/login">
                                    <Nav.Link className="me-3 fw-medium" style={{ color: '#4B5563' }}>Login</Nav.Link>
                                </LinkContainer>
                                
                                {/* Sign Up Button */}
                                <LinkContainer to="/signup">
                                    <Button variant="primary" size="sm" className="px-4 py-2">Sign Up</Button>
                                </LinkContainer>
                            </>
                        ) : (
                            // Authenticated User Menu
                            <NavDropdown 
                                title={<>Welcome, <span className="fw-bold" style={{color: 'var(--color-primary)'}}>{userName}</span></>}
                                id="user-nav-dropdown"
                                align="end" // Align dropdown to the right
                                className="fw-medium"
                            >
                                {/* Profile Settings */}
                                <LinkContainer to="/profile">
                                    <NavDropdown.Item>
                                        <i className="bi bi-person-circle me-2"></i> Profile Settings
                                    </NavDropdown.Item>
                                </LinkContainer>
                                
                                {/* Logout Button */}
                                <NavDropdown.Divider />
                                <NavDropdown.Item onClick={handleLogout} style={{ color: 'var(--color-warning)' }}>
                                    <i className="bi bi-box-arrow-right me-2"></i> Logout
                                </NavDropdown.Item>
                            </NavDropdown>
                        )}
                    </Nav>
                </Navbar.Collapse>
            </Container>
        </Navbar>
    );
};

export default AppNavbar;