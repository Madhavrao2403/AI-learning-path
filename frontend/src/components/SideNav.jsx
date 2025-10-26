// frontend/src/components/SideNav.jsx

import React from 'react';
import { Nav } from 'react-bootstrap';
import { LinkContainer } from 'react-router-bootstrap';
import { useLocation } from 'react-router-dom'; 

const SideNav = () => {
    const location = useLocation(); 

    const navItems = [
        // Top Level Navigation from PRD (Core Features Only)
        { path: '/dashboard', label: 'Dashboard', icon: 'bi-grid-fill' },
        { path: '/learning-paths', label: 'Learning Paths', icon: 'bi-compass-fill' },
        { path: '/courses', label: 'Course Catalog', icon: 'bi-book-fill' },
        { path: '/progress', label: 'Progress Tracking', icon: 'bi-bar-chart-steps' },
        { path: '/analytics', label: 'Analytics', icon: 'bi-graph-up' },
        { path: '/goals', label: 'Goals & Milestones', icon: 'bi-flag-fill' },
        { path: '/community', label: 'Community', icon: 'bi-people-fill' },
        // REMOVED: Notifications and Profile, as they are in the AppNavbar dropdown
    ];

    return (
        <Nav className="flex-column p-3 sidebar" 
            style={{ 
                minWidth: '250px', 
                backgroundColor: 'white', 
                borderRight: '1px solid #E5E7EB',
                // Use a calculated height to fill the space below the top navbar
                minHeight: 'calc(100vh - 75px)', 
            }}>
            
            <h5 className="fw-bold mb-3 mt-2" style={{ color: 'var(--color-primary)', fontFamily: 'var(--font-heading)' }}>
                Core Navigation
            </h5>

            {navItems.map((item) => (
                <LinkContainer key={item.path} to={item.path}>
                    <Nav.Link 
                        className="py-2 px-3 rounded-2 mb-1 fw-medium"
                        style={{ color: '#4B5563', transition: 'background-color 0.2s' }}
                        active={location.pathname === item.path} 
                    >
                        <i className={`bi ${item.icon} me-3`}></i>
                        {item.label}
                    </Nav.Link>
                </LinkContainer>
            ))}
        </Nav>
    );
};

export default SideNav;