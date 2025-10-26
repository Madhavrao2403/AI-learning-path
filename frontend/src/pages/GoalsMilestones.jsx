// frontend/src/pages/GoalsMilestones.jsx

import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Button, Alert, Spinner, ListGroup, ProgressBar, Form, Modal } from 'react-bootstrap';
import { Link } from 'react-router-dom';

const BACKEND_URL = 'http://localhost:8000';

// --- Helper Component: Goal Creation Modal ---
const GoalCreationModal = ({ show, handleClose, onGoalCreated }) => {
    const [formData, setFormData] = useState({
        name: '',
        criteria: '',
        target_date: '',
        priority: 'Medium',
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const priorities = ['Low', 'Medium', 'High'];
    const today = new Date().toISOString().split('T')[0];

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        
        const token = sessionStorage.getItem('access_token');
        
        try {
            const response = await fetch(`${BACKEND_URL}/auth/goals`, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`, 
                },
                body: JSON.stringify(formData),
            });
            
            if (response.ok) {
                const newGoal = await response.json();
                onGoalCreated(newGoal); // Call parent function to update goal list
                handleClose(); // Close modal on success
                setFormData({ name: '', criteria: '', target_date: '', priority: 'Medium' }); // Reset form
            } else {
                const data = await response.json();
                setError(data.detail || "Failed to create goal.");
            }
        } catch (err) {
            setError("Network error occurred during goal creation.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal show={show} onHide={handleClose} centered>
            <Modal.Header closeButton>
                <Modal.Title style={{ fontFamily: 'var(--font-heading)', color: 'var(--color-primary)' }}>
                    Create New SMART Goal
                </Modal.Title>
            </Modal.Header>
            <Modal.Body>
                {error && <Alert variant="danger">{error}</Alert>}
                <Form onSubmit={handleSubmit}>
                    
                    {/* Goal Name */}
                    <Form.Group className="mb-3" controlId="goalName">
                        <Form.Label>Goal Name</Form.Label>
                        <Form.Control type="text" name="name" value={formData.name} onChange={handleChange} required />
                    </Form.Group>
                    
                    {/* Goal Criteria (SMART) */}
                    <Form.Group className="mb-3" controlId="goalCriteria">
                        <Form.Label>Specific Criteria / Milestone</Form.Label>
                        <Form.Control as="textarea" rows={2} name="criteria" value={formData.criteria} onChange={handleChange} placeholder="e.g., Complete 80% of Java modules." required />
                    </Form.Group>
                    
                    {/* Target Date */}
                    <Row className="mb-3">
                        <Form.Group as={Col} controlId="goalTargetDate">
                            <Form.Label>Target Date</Form.Label>
                            <Form.Control type="date" name="target_date" value={formData.target_date} onChange={handleChange} min={today} required />
                        </Form.Group>
                        
                        {/* Priority */}
                        <Form.Group as={Col} controlId="goalPriority">
                            <Form.Label>Priority</Form.Label>
                            <Form.Select name="priority" value={formData.priority} onChange={handleChange}>
                                {priorities.map(p => <option key={p} value={p}>{p}</option>)}
                            </Form.Select>
                        </Form.Group>
                    </Row>

                    <Button 
                        variant="primary" 
                        type="submit" 
                        className="w-100 mt-3 text-white fw-bold"
                        disabled={loading}
                    >
                        {loading ? <><Spinner animation="border" size="sm" className="me-2" /> Creating Goal</> : 'Save Goal'}
                    </Button>
                </Form>
            </Modal.Body>
        </Modal>
    );
};
// ---------------------------------------------


const GoalsMilestones = () => {
    const [goals, setGoals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showModal, setShowModal] = useState(false);

    // Function to fetch goals (reusable for initial load and refresh)
    const fetchGoals = async () => {
        setLoading(true);
        const token = sessionStorage.getItem('access_token');
        if (!token) return;

        try {
            const response = await fetch(`${BACKEND_URL}/auth/goals/active`, {
                method: 'GET',
                headers: { 'Authorization': `Bearer ${token}` },
            });

            if (response.ok) {
                const data = await response.json();
                setGoals(data);
            } else {
                setError("Failed to fetch goals data.");
            }
        } catch (err) {
            setError("Network error fetching data.");
        } finally {
            setLoading(false);
        }
    };
    
    // Handler passed to modal: adds the new goal to the list and closes modal
    const handleGoalCreated = (newGoal) => {
        setGoals(prev => [...prev, newGoal]);
        setShowModal(false);
    };

    useEffect(() => {
        fetchGoals();
    }, []);

    if (loading && goals.length === 0) {
        return <div className="text-center p-5"><Spinner animation="border" variant="primary" /> <p className="mt-2">Loading goals...</p></div>;
    }

    if (error) {
        return <Alert variant="danger">{error}</Alert>;
    }

    // Separate goals into active and completed (based on mock status)
    const activeGoals = goals.filter(g => g.status !== 'Completed');
    const completedGoals = goals.filter(g => g.status === 'Completed');


    return (
        <>
            <h1 className="fw-bolder mb-4" style={{ fontFamily: 'var(--font-heading)', color: '#1F2937' }}>
                Goals & Milestones
            </h1>
            <p className="lead text-muted mb-5">
                Set and track your progress toward your SMART goals to stay motivated.
            </p>

            <Button 
                variant="primary" 
                className="text-white fw-bold mb-4"
                onClick={() => setShowModal(true)} // Open the modal
            >
                <i className="bi bi-plus-circle me-2"></i> Create New SMART Goal
            </Button>
            
            
            {/* --- Active Goals Section --- */}
            <h3 className="fw-bold mb-3" style={{ color: '#1F2937' }}>Active Goals ({activeGoals.length})</h3>
            <Row className="g-4 mb-5">
                {activeGoals.length > 0 ? (
                    activeGoals.map((goal) => (
                        <Col lg={4} md={6} key={goal.id}>
                            <Card className="custom-card-hover h-100 p-3" style={{ borderLeft: `5px solid ${goal.priority === 'High' ? 'var(--color-warning)' : 'var(--color-primary)'}`, borderRadius: '10px' }}>
                                <Card.Body>
                                    <h5 className="fw-bold mb-2" style={{ color: 'var(--color-primary)' }}>{goal.name}</h5>
                                    <p className="small text-muted">{goal.criteria}</p>
                                    
                                    <div className="mt-3">
                                        <p className="small fw-bold mb-1">Progress: {goal.progress}%</p>
                                        <ProgressBar 
                                            now={goal.progress} 
                                            label={`${goal.progress}%`}
                                            variant={goal.progress >= 80 ? 'success' : 'primary'}
                                            style={{ height: '10px' }}
                                        />
                                    </div>
                                    <div className="d-flex justify-content-between mt-3 small">
                                        <span className="fw-bold">Status: <span style={{ color: goal.progress >= 80 ? 'var(--color-accent)' : '#000' }}>{goal.status}</span></span>
                                        <span className={`badge ${goal.priority === 'High' ? 'bg-danger' : 'bg-info'} text-white`}>Priority: {goal.priority}</span>
                                    </div>
                                </Card.Body>
                                <Card.Footer className="bg-white border-0 pt-0 pb-0 text-end">
                                    <Button variant="link" size="sm">View Details</Button>
                                </Card.Footer>
                            </Card>
                        </Col>
                    ))
                ) : (
                    <Col><Alert variant="info">No active goals. Click 'Create New SMART Goal' to start!</Alert></Col>
                )}
            </Row>
            
            {/* --- Completed Goals Section --- */}
            <h3 className="fw-bold mt-5 pt-3" style={{ color: '#1F2937' }}>Completed Goals History ({completedGoals.length})</h3>
            <Alert variant="secondary" className="mt-3">This section will show your past achievements.</Alert>

            {/* Render the Modal */}
            <GoalCreationModal 
                show={showModal} 
                handleClose={() => setShowModal(false)} 
                onGoalCreated={handleGoalCreated} 
            />
        </>
    );
};

export default GoalsMilestones;