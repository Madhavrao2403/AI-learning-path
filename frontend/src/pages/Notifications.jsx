// frontend/src/pages/Notifications.jsx

import React from 'react';
import { Row, Col, Card, ListGroup, Badge } from 'react-bootstrap';

const Notifications = () => {
    // Mock Notification Data
    const notifications = [
        { id: 1, text: "Your path 'Senior Data Scientist Track' was updated based on your progress.", type: 'primary', time: '5m ago', icon: 'bi-cpu-fill' },
        { id: 2, text: "You earned the 'Master Beginner SQL' achievement!", type: 'success', time: '1h ago', icon: 'bi-trophy-fill' },
        { id: 3, text: "Reminder: Module 3 deadline is tomorrow.", type: 'warning', time: '3h ago', icon: 'bi-bell-fill' },
    ];

    return (
        <>
            <h1 className="fw-bolder mb-4" style={{ fontFamily: 'var(--font-heading)', color: '#1F2937' }}>
                Notifications
            </h1>
            <p className="lead text-muted mb-5">
                Smart reminders and activity updates for your learning journey.
            </p>

            <Card className="shadow-sm" style={{ border: 'none', borderRadius: '10px' }}>
                <ListGroup variant="flush">
                    {notifications.map((notif) => (
                        <ListGroup.Item key={notif.id} className="d-flex justify-content-between align-items-center custom-card-hover">
                            <div className="d-flex align-items-center">
                                <i className={`bi ${notif.icon} me-3 fs-5 text-${notif.type}`}></i>
                                <span className="fw-medium">{notif.text}</span>
                            </div>
                            <Badge bg="secondary" className="fw-normal">{notif.time}</Badge>
                        </ListGroup.Item>
                    ))}
                </ListGroup>
            </Card>

            <div className="mt-4 text-end">
                <Button variant="outline-secondary" size="sm">Clear All Notifications</Button>
            </div>
        </>
    );
};

export default Notifications;