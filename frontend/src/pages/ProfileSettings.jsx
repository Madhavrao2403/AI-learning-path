// frontend/src/pages/ProfileSettings.jsx

import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Form, Button, Alert, Spinner } from 'react-bootstrap';
import { Link } from 'react-router-dom';

const BACKEND_URL = 'http://localhost:8000';

const ProfileSettings = () => {
    const [formData, setFormData] = useState({});
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [statusMessage, setStatusMessage] = useState(null);
    const [error, setError] = useState(null);

    // Hardcoded options (consistent with onboarding)
    const OPTIONS = {
        education: ['High School', 'Bachelor\'s Degree', 'Master\'s Degree', 'PhD or Equivalent', 'Professional Certifications'],
        skills: ['Beginner', 'Intermediate', 'Advanced', 'Expert'],
        difficulty: ['Beginner', 'Intermediate', 'Advanced'],
        domains: ['Programming', 'Data Science', 'Design', 'Business'],
    };
    
    // 1. Fetch current user data on component load
    useEffect(() => {
        const fetchUserData = async () => {
            const token = sessionStorage.getItem('access_token');
            if (!token) return;

            try {
                const response = await fetch(`${BACKEND_URL}/auth/profile/me`, {
                    method: 'GET',
                    headers: { 'Authorization': `Bearer ${token}` },
                });

                if (response.ok) {
                    const userData = await response.json();
                    setFormData({
                        fullName: userData.full_name || '',
                        educationLevel: userData.education_level || '',
                        currentSkillAssessment: userData.current_skill_assessment || '',
                        careerGoals: userData.career_goals || '',
                        learningStyle: userData.learning_style || '',
                        domainsOfInterest: userData.domains_of_interest || [],
                        difficultyPreference: userData.difficulty_preference || '',
                    });
                } else {
                    setError("Failed to fetch user profile data.");
                }
            } catch (err) {
                setError("Network error fetching data.");
            } finally {
                setLoading(false);
            }
        };

        fetchUserData();
    }, []); 

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleDomainChange = (domain) => {
        const domains = formData.domainsOfInterest;
        if (domains.includes(domain)) {
            setFormData({...formData, domainsOfInterest: domains.filter(d => d !== domain)});
        } else {
            setFormData({...formData, domainsOfInterest: [...domains, domain]});
        }
    };

    // 2. Handle form submission (PATCH request)
    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setStatusMessage(null);
        
        const token = sessionStorage.getItem('access_token');

        // Map frontend state keys to backend Pydantic model keys
        const payload = {
            full_name: formData.fullName,
            education_level: formData.educationLevel,
            current_skill_assessment: formData.currentSkillAssessment,
            career_goals: formData.careerGoals,
            learning_style: formData.learningStyle,
            domains_of_interest: formData.domainsOfInterest,
            difficulty_preference: formData.difficultyPreference,
        };

        try {
            const response = await fetch(`${BACKEND_URL}/auth/profile/me`, {
                method: 'PATCH', // CRITICAL: Use PATCH for partial updates
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify(payload),
            });

            if (response.ok) {
                setStatusMessage({ type: 'success', text: 'Profile updated successfully!' });
            } else {
                const errorData = await response.json();
                setStatusMessage({ type: 'danger', text: errorData.detail || 'Failed to update profile.' });
            }
        } catch (err) {
            setStatusMessage({ type: 'danger', text: 'Network error during save.' });
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <div className="text-center p-5"><Spinner animation="border" variant="primary" /> <p className="mt-2">Loading profile settings...</p></div>;
    }

    if (error) {
        return <Alert variant="danger" className="mt-4">{error}</Alert>;
    }


    return (
        <>
            <h1 className="fw-bolder mb-4" style={{ fontFamily: 'var(--font-heading)', color: '#1F2937' }}>
                Profile Settings
            </h1>
            <p className="lead text-muted mb-5">
                Manage your personal information, preferences, and learning goals.
            </p>

            <Form onSubmit={handleSubmit}>
                <Row className="g-4">
                    {/* Left Column: Personal and Account Info */}
                    <Col lg={6}>
                        <Card className="shadow-sm p-4 h-100" style={{ border: 'none', borderRadius: '10px' }}>
                            <Card.Title className="fw-bold mb-4" style={{ color: 'var(--color-primary)' }}>Personal & Account</Card.Title>
                            
                            {/* Full Name */}
                            <Form.Group className="mb-3" controlId="fullName">
                                <Form.Label>Full Name</Form.Label>
                                <Form.Control name="fullName" type="text" value={formData.fullName} onChange={handleChange} />
                            </Form.Group>
                            
                            {/* Email (Read-only for security) */}
                            <Form.Group className="mb-3" controlId="email">
                                <Form.Label>Email Address (Cannot change)</Form.Label>
                                <Form.Control type="email" value="[Fetched Email Here]" readOnly disabled />
                            </Form.Group>

                            {/* Education Level */}
                            <Form.Group className="mb-3" controlId="educationLevel">
                                <Form.Label>Education Level</Form.Label>
                                <Form.Select name="educationLevel" value={formData.educationLevel} onChange={handleChange}>
                                    {OPTIONS.education.map(opt => <option key={opt}>{opt}</option>)}
                                </Form.Select>
                            </Form.Group>
                            
                        </Card>
                    </Col>

                    {/* Right Column: Learning Preferences and Goals */}
                    <Col lg={6}>
                        <Card className="shadow-sm p-4 h-100" style={{ border: 'none', borderRadius: '10px' }}>
                            <Card.Title className="fw-bold mb-4" style={{ color: 'var(--color-primary)' }}>Learning Preferences</Card.Title>
                            
                            {/* Career Goals */}
                            <Form.Group className="mb-3" controlId="careerGoals">
                                <Form.Label>Career Goals</Form.Label>
                                <Form.Control as="textarea" rows={3} name="careerGoals" value={formData.careerGoals} onChange={handleChange} />
                            </Form.Group>

                            {/* Learning Style */}
                            <Form.Group className="mb-3" controlId="learningStyle">
                                <Form.Label>Learning Style (Assessed)</Form.Label>
                                <Form.Control type="text" name="learningStyle" value={formData.learningStyle} onChange={handleChange} disabled />
                                <Form.Text className="text-muted">Assessed during onboarding. Re-run assessment in Analytics.</Form.Text>
                            </Form.Group>
                            
                            {/* Domains of Interest */}
                            <Form.Group className="mb-4" controlId="domainsOfInterest">
                                <Form.Label className="d-block">Domains of Interest</Form.Label>
                                {OPTIONS.domains.map(domain => (
                                    <Form.Check 
                                        inline
                                        key={domain}
                                        label={domain}
                                        type="checkbox"
                                        checked={formData.domainsOfInterest.includes(domain)}
                                        onChange={() => handleDomainChange(domain)}
                                    />
                                ))}
                            </Form.Group>
                            
                        </Card>
                    </Col>
                </Row>
                
                {/* Save Button and Status */}
                <Row className="mt-4">
                    <Col lg={12}>
                        {statusMessage && (
                            <Alert variant={statusMessage.type} className={`fw-bold ${statusMessage.type === 'success' ? 'bg-success text-white' : ''}`}>
                                {statusMessage.text}
                            </Alert>
                        )}
                        <Button 
                            variant="primary" 
                            type="submit" 
                            disabled={saving} 
                            className="text-white fw-bold py-2 px-5"
                        >
                            {saving ? (
                                <><Spinner animation="border" size="sm" className="me-2" /> Saving Changes</>
                            ) : (
                                'Save Changes'
                            )}
                        </Button>
                    </Col>
                </Row>
            </Form>
        </>
    );
};

export default ProfileSettings;