// frontend/src/components/MainLayout.jsx (Slight Cleanup)

import React from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import { Outlet } from 'react-router-dom'; 
import AppNavbar from './AppNavbar'; 
import SideNav from './SideNav';     

const MainLayout = () => { 
    return (
        <div style={{ minHeight: '100vh', backgroundColor: 'var(--color-secondary-bg)' }}>
            
            {/* Top Navigation Bar: Renders the user-aware header */}
            <AppNavbar />

            <Container fluid className="p-0">
                <Row className="flex-nowrap g-0">
                    {/* Left Sidebar */}
                    <Col xs={12} md="auto" className="d-none d-md-block">
                        <SideNav />
                    </Col>
                    
                    {/* Main Content Area */}
                    <Col className="p-4 overflow-auto">
                        {/* Renders Dashboard, Paths, etc. */}
                        <Outlet /> 
                    </Col>
                </Row>
            </Container>
        </div>
    );
};

export default MainLayout;