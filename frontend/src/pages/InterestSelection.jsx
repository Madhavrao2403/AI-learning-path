// frontend/src/pages/InterestSelection.jsx

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Form, Row, Col, Button, Alert } from 'react-bootstrap';
import OnboardingLayout from '../components/OnboardingLayout';

const InterestSelection = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [formData, setFormData] = useState({
        domains: [],
        topics: [],
        difficulty: '',
    });
    
    const BACKEND_URL = 'http://localhost:8000';

    const OPTIONS = {
        domains: ['Programming', 'Data Science', 'Design', 'Business', 'Marketing'],
        difficulty: ['Beginner', 'Intermediate', 'Advanced'],
        allTopics: [
            'Python', 'JavaScript', 'React', 'SQL', 
            'Machine Learning', 'UX/UI Design', 'Data Visualization', 'Cloud Computing'
        ],
    };

    const handleCheckChange = (listName, value) => {
        setFormData(prev => {
            const list = prev[listName];
            if (list.includes(value)) {
                return { ...prev, [listName]: list.filter(item => item !== value) };
            } else {
                return { ...prev, [listName]: [...list, value] };
            }
        });
    };

    const handleSelectChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleComplete = async () => {
        setError(null);
        if (formData.domains.length === 0 || !formData.difficulty) {
            setError("Please select at least one domain and a difficulty preference.");
            return;
        }

        setLoading(true);

        // 1. COLLECT ALL SAVED DATA from sessionStorage
        const profileData = JSON.parse(sessionStorage.getItem('onboarding_profile') || '{}');
        const styleData = JSON.parse(sessionStorage.getItem('onboarding_style') || '{}');
        
        const finalPayload = {
            // Data from Step 2
            education_level: profileData.educationLevel,
            current_skill_assessment: profileData.currentSkillAssessment,
            career_goals: profileData.careerGoals,
            
            // Data from Step 3
            learning_style: styleData.learningStyle,
            
            // Data from Step 4
            domains_of_interest: formData.domains,
            topic_preferences: formData.topics,
            difficulty_preference: formData.difficulty,
        };
        
        if (!finalPayload.education_level || !finalPayload.learning_style) {
            setError("Error: Missing data from previous steps. Please restart onboarding.");
            setLoading(false);
            return;
        }

        // 3. SEND the final payload to the protected backend endpoint
        try {
            // Token is stored in sessionStorage
            const token = sessionStorage.getItem('access_token'); 
            const response = await fetch(`${BACKEND_URL}/auth/onboarding/complete`, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`, 
                },
                body: JSON.stringify(finalPayload),
            });

            if (response.ok) {
                // CRITICAL FIX: Update completion status in sessionStorage
                sessionStorage.setItem('onboarding_complete', 'true');
                sessionStorage.removeItem('onboarding_profile');
                sessionStorage.removeItem('onboarding_style');
                
                alert("Setup Complete! Redirecting to your Dashboard...");
                navigate('/dashboard');

            } else {
                const data = await response.json();
                setError(data.detail || "Failed to complete onboarding. Check your token/session.");
            }

        } catch (err) {
            setError('Network error: Could not connect to the backend.');
        } finally {
            setLoading(false);
        }
    };

    const handlePrevious = () => {
        navigate('/onboarding/learning-style');
    };

    return (
        <OnboardingLayout 
            stepIndex={3} // Step 4 of 4
            onNext={handleComplete} // Calls the final submission function
            onPrevious={handlePrevious}
            loading={loading}
        >
            <h2 className="fw-bold mb-4" style={{ color: 'var(--color-primary)', fontFamily: 'var(--font-heading)' }}>
                Step 4: Interest Selection
            </h2>
            <p className="text-muted mb-4">
                Select the domains and topics you are most interested in pursuing.
            </p>
            
            {error && (
                <Alert variant="danger" className="text-white fw-medium mb-4" style={{ backgroundColor: 'var(--color-warning)', borderColor: 'var(--color-warning)' }}>
                    {error}
                </Alert>
            )}

            <Form>
                {/* 1. Domain Selection (Checkboxes) */}
                <Form.Group as={Row} className="mb-5" controlId="domains">
                    <Form.Label column sm="4" className="fw-medium">
                        Select Core Domains <span className="text-danger">*</span>
                    </Form.Label>
                    <Col sm="8">
                        <div className="d-flex flex-wrap gap-3">
                            {OPTIONS.domains.map((domain) => (
                                <Form.Check
                                    key={domain}
                                    type="checkbox"
                                    id={`domain-${domain}`}
                                    label={domain}
                                    checked={formData.domains.includes(domain)}
                                    onChange={() => handleCheckChange('domains', domain)}
                                    style={{minWidth: '120px'}}
                                />
                            ))}
                        </div>
                    </Col>
                </Form.Group>
                
                {/* 2. Specific Topic Checkboxes */}
                <Form.Group as={Row} className="mb-5" controlId="topics">
                    <Form.Label column sm="4" className="fw-medium">
                        Specific Topics of Interest 
                    </Form.Label>
                    <Col sm="8">
                        <div className="d-flex flex-wrap gap-3">
                            {OPTIONS.allTopics.map((topic) => (
                                <Form.Check
                                    key={topic}
                                    type="checkbox"
                                    id={`topic-${topic}`}
                                    label={topic}
                                    checked={formData.topics.includes(topic)}
                                    onChange={() => handleCheckChange('topics', topic)}
                                    style={{minWidth: '120px'}}
                                />
                            ))}
                        </div>
                        <Form.Text className="text-muted">
                            Select topics that matter most to you.
                        </Form.Text>
                    </Col>
                </Form.Group>

                {/* 3. Difficulty Preference Selection */}
                <Form.Group as={Row} className="mb-4" controlId="difficulty">
                    <Form.Label column sm="4" className="fw-medium">
                        Preferred Learning Difficulty <span className="text-danger">*</span>
                    </Form.Label>
                    <Col sm="8">
                        <Form.Select 
                            name="difficulty" 
                            value={formData.difficulty} 
                            onChange={handleSelectChange} 
                            required
                        >
                            <option value="">Select preference...</option>
                            {OPTIONS.difficulty.map((opt) => (
                                <option key={opt} value={opt}>{opt}</option>
                            ))}
                        </Form.Select>
                    </Col>
                </Form.Group>
            </Form>
        </OnboardingLayout>
    );
};

export default InterestSelection;