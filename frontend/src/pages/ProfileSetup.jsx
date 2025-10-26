// frontend/src/pages/ProfileSetup.jsx

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Form, Row, Col } from 'react-bootstrap';
import OnboardingLayout from '../components/OnboardingLayout';

const ProfileSetup = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        educationLevel: '',
        currentSkillAssessment: '',
        careerGoals: '',
    });

    // Options derived from user requirements
    const OPTIONS = {
        education: ['Select level...', 'High School', 'Associate Degree', 'Bachelor\'s Degree', 'Master\'s Degree', 'PhD or Equivalent', 'Professional Certifications'],
        skills: ['Select skill level...', 'Beginner (Just Started)', 'Novice (Basic Concepts)', 'Intermediate (Can build small projects)', 'Advanced (Industry Ready)', 'Expert (Teaching others)'],
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleNext = () => {
        // Simple client-side validation
        if (Object.values(formData).some(value => !value || value.includes('Select'))) {
            alert("Please fill out all required fields.");
            return;
        }

        // Action: Store data in session storage for final submission later
        console.log("Profile Data Captured:", formData);
        sessionStorage.setItem('onboarding_profile', JSON.stringify(formData));
        
        // Navigate to the next step
        navigate('/onboarding/learning-style');
    };

    const handlePrevious = () => {
        navigate('/onboarding/welcome');
    };

    return (
        <OnboardingLayout 
            stepIndex={1} // Step 2 of 4
            onNext={handleNext}
            onPrevious={handlePrevious}
            loading={loading}
        >
            <h2 className="fw-bold mb-4" style={{ color: 'var(--color-primary)', fontFamily: 'var(--font-heading)' }}>
                Step 2: Profile Setup
            </h2>
            <p className="text-muted mb-4">
                Tell us about your background and ambitions so our AI can tailor your curriculum.
            </p>
            
            <Form>
                {/* 1. Education Level Selection */}
                <Form.Group as={Row} className="mb-4" controlId="educationLevel">
                    <Form.Label column sm="4" className="fw-medium">
                        Highest Education Level <span className="text-danger">*</span>
                    </Form.Label>
                    <Col sm="8">
                        <Form.Select 
                            name="educationLevel" 
                            value={formData.educationLevel} 
                            onChange={handleChange} 
                            required
                        >
                            {OPTIONS.education.map((opt) => (
                                <option key={opt} value={opt}>{opt}</option>
                            ))}
                        </Form.Select>
                    </Col>
                </Form.Group>

                {/* 2. Current Skill Assessment */}
                <Form.Group as={Row} className="mb-4" controlId="currentSkillAssessment">
                    <Form.Label column sm="4" className="fw-medium">
                        Current Overall Skill Level <span className="text-danger">*</span>
                    </Form.Label>
                    <Col sm="8">
                        <Form.Select 
                            name="currentSkillAssessment" 
                            value={formData.currentSkillAssessment} 
                            onChange={handleChange} 
                            required
                        >
                            {OPTIONS.skills.map((opt) => (
                                <option key={opt} value={opt}>{opt}</option>
                            ))}
                        </Form.Select>
                    </Col>
                </Form.Group>

                {/* 3. Career Goals Selection */}
                <Form.Group as={Row} className="mb-4" controlId="careerGoals">
                    <Form.Label column sm="4" className="fw-medium">
                        Primary Career Goals <span className="text-danger">*</span>
                    </Form.Label>
                    <Col sm="8">
                        <Form.Control
                            as="textarea"
                            rows={3}
                            name="careerGoals"
                            placeholder="e.g., Land a Senior Data Scientist role, Transition to UI/UX design..."
                            value={formData.careerGoals}
                            onChange={handleChange}
                            required
                        />
                        <Form.Text className="text-muted">
                            Be specific! This guides the AI recommendation engine.
                        </Form.Text>
                    </Col>
                </Form.Group>
            </Form>
        </OnboardingLayout>
    );
};

export default ProfileSetup;