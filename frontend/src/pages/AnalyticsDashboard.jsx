// frontend/src/pages/AnalyticsDashboard.jsx

import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Alert, Spinner, ListGroup } from 'react-bootstrap';
// Import Link for navigation if needed, though not directly used in the dashboard content
// import { Link } from 'react-router-dom';

// CRITICAL: Import required Chart.js elements
import { Bar, Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement } from 'chart.js';

// CRITICAL: Register all necessary components globally for Chart.js to work
ChartJS.register(
    CategoryScale, 
    LinearScale, 
    BarElement, 
    Title, 
    Tooltip, 
    Legend, 
    ArcElement 
);

const BACKEND_URL = 'http://localhost:8000';

// Helper function to read CSS variables into JavaScript
// This fixes the issue of Chart.js not seeing CSS variables like var(--color-primary)
const getStyleColor = (cssVar) => {
    // Reads the computed style of the document root (where :root vars are defined)
    return getComputedStyle(document.documentElement).getPropertyValue(cssVar).trim();
};


const AnalyticsDashboard = () => {
    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Fetch Hex Colors using the helper function
    const PRIMARY_COLOR = getStyleColor('--color-primary') || '#4F46E5';
    const ACCENT_COLOR = getStyleColor('--color-accent') || '#10B981';
    const WARNING_COLOR = getStyleColor('--color-warning') || '#EF4444';
    const SECONDARY_GRAY = '#9CA3AF'; // Fallback neutral color

    useEffect(() => {
        const fetchAnalyticsData = async () => {
            const token = sessionStorage.getItem('access_token');
            if (!token) {
                setError("Authentication token missing. Please log in.");
                setLoading(false);
                return;
            }

            try {
                const response = await fetch(`${BACKEND_URL}/auth/analytics/performance`, {
                    method: 'GET',
                    headers: { 'Authorization': `Bearer ${token}` },
                });

                if (response.ok) {
                    const data = await response.json();
                    setAnalytics(data);
                } else {
                    const errorData = await response.json();
                    setError(errorData.detail || "Failed to fetch analytics data.");
                }
            } catch (err) {
                setError("Network error occurred while fetching user data.");
            } finally {
                setLoading(false);
            }
        };

        fetchAnalyticsData();
    }, []);

    // --- Conditional Rendering for State ---

    if (loading) {
        return <div className="text-center p-5"><Spinner animation="border" variant="primary" /> <p className="mt-2">Generating personalized insights...</p></div>;
    }

    if (error) {
        return <Alert variant="danger" className="mt-4">{error}</Alert>;
    }
    
    if (!analytics || !analytics.learning_velocity || !analytics.time_allocation_percent) {
        return <Alert variant="warning" className="mt-4">Analytics data is unavailable or incomplete.</Alert>;
    }


    // --- Data Preparation for Charts (Using Hex Colors) ---
    
    const velocityData = {
        labels: analytics.learning_velocity.map(d => d.week),
        datasets: [{
            label: 'Hours Learned',
            data: analytics.learning_velocity.map(d => d.hours),
            backgroundColor: PRIMARY_COLOR, // Using resolved HEX color
            borderRadius: 5, 
        }],
    };

    const allocationData = {
        labels: Object.keys(analytics.time_allocation_percent),
        datasets: [{
            label: 'Time Allocation (%)',
            data: Object.values(analytics.time_allocation_percent),
            // Using resolved HEX colors
            backgroundColor: [PRIMARY_COLOR, ACCENT_COLOR, getStyleColor('--color-attention'), SECONDARY_GRAY],
            hoverOffset: 4,
        }],
    };
    
    // Options for the Bar Chart
    const barOptions = {
        responsive: true,
        plugins: {
            legend: { display: false },
            title: { text: 'Weekly Learning Velocity', display: true, font: { size: 16 } }
        },
        scales: {
            y: { beginAtZero: true, title: { display: true, text: 'Hours' } }
        }
    }


    return (
        <>
            <h1 className="fw-bolder mb-4" style={{ fontFamily: 'var(--font-heading)', color: '#1F2937' }}>
                Performance Analytics
            </h1>
            <p className="lead text-muted mb-5">
                Detailed insights into your learning patterns and areas for improvement.
            </p>

            <Row className="g-4 mb-5">
                {/* Chart 1: Learning Velocity */}
                <Col lg={6}>
                    <Card className="shadow-sm p-4 h-100" style={{ border: 'none', borderRadius: '10px' }}>
                        <Card.Title className="fw-bold mb-4" style={{ color: 'var(--color-primary)' }}>Learning Velocity</Card.Title>
                        <Bar data={velocityData} options={barOptions} />
                    </Card>
                </Col>

                {/* Chart 2: Time Allocation */}
                <Col lg={6}>
                    <Card className="shadow-sm p-4 h-100" style={{ border: 'none', borderRadius: '10px' }}>
                        <Card.Title className="fw-bold mb-4" style={{ color: 'var(--color-primary)' }}>Time Allocation by Domain</Card.Title>
                        <div style={{ maxWidth: '400px', margin: '0 auto' }}>
                           <Doughnut data={allocationData} />
                        </div>
                    </Card>
                </Col>
            </Row>

            <Row className="g-4">
                {/* 3. Strengths and Weaknesses (AI-powered insights) */}
                <Col lg={6}>
                    <Card className="shadow-sm p-4 h-100" style={{ border: 'none', borderRadius: '10px' }}>
                        <Card.Title className="fw-bold mb-3" style={{ color: ACCENT_COLOR }}>Strengths</Card.Title>
                        <ListGroup variant="flush">
                            {analytics.strengths.map((s, i) => (
                                <ListGroup.Item key={i}><i className="bi bi-check-circle-fill me-2" style={{ color: ACCENT_COLOR }}></i> {s}</ListGroup.Item>
                            ))}
                        </ListGroup>
                    </Card>
                </Col>
                <Col lg={6}>
                    <Card className="shadow-sm p-4 h-100" style={{ border: 'none', borderRadius: '10px' }}>
                        <Card.Title className="fw-bold mb-3" style={{ color: WARNING_COLOR }}>Weaknesses & Focus Areas</Card.Title>
                        <ListGroup variant="flush">
                            {analytics.weaknesses.map((w, i) => (
                                <ListGroup.Item key={i}><i className="bi bi-exclamation-triangle-fill me-2" style={{ color: WARNING_COLOR }}></i> {w}</ListGroup.Item>
                            ))}
                        </ListGroup>
                    </Card>
                </Col>
            </Row>
        </>
    );
};

export default AnalyticsDashboard;