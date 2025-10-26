// frontend/src/pages/LearningStyleAssessment.jsx

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Form, Row, Col, Card, Alert } from 'react-bootstrap';
import OnboardingLayout from '../components/OnboardingLayout';

const LearningStyleAssessment = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [selections, setSelections] = useState({}); // Stores user's choice for each question
    const [learningStyle, setLearningStyle] = useState(''); // Final computed style
    
    // Questions designed to distinguish between VAK styles
    const QUESTIONS = [
        {
            id: 1,
            text: "When learning a new software tool, I prefer:",
            options: [
                { value: 'visual', label: "Watching a detailed video tutorial or reviewing diagrams." },
                { value: 'auditory', label: "Listening to an instructor explain the steps clearly." },
                { value: 'kinesthetic', label: "Just diving in and trying out the features hands-on." },
            ],
        },
        {
            id: 2,
            text: "When describing a recent event, I tend to:",
            options: [
                { value: 'visual', label: "Mention colors, shapes, and how things looked." },
                { value: 'auditory', label: "Use descriptive language and recount conversations." },
                { value: 'kinesthetic', label: "Gesticulate wildly and describe the feeling or action." },
            ],
        },
        // Add more questions for better accuracy (2-3 more questions recommended)
    ];
    
    const handleChange = (questionId, style) => {
        const newSelections = { ...selections, [questionId]: style };
        setSelections(newSelections);
        
        // Simple majority count to determine the dominant style
        const counts = Object.values(newSelections).reduce((acc, style) => {
            acc[style] = (acc[style] || 0) + 1;
            return acc;
        }, {});

        // Find the style with the highest count
        let dominantStyle = 'Mixed';
        let maxCount = 0;
        for (const [style, count] of Object.entries(counts)) {
            if (count > maxCount) {
                maxCount = count;
                dominantStyle = style.charAt(0).toUpperCase() + style.slice(1); // Capitalize
            }
        }
        setLearningStyle(dominantStyle);
    };

    const handleNext = () => {
        if (Object.keys(selections).length !== QUESTIONS.length) {
            alert("Please answer all questions before continuing.");
            return;
        }

        // 1. Retrieve previous steps data
        const profileData = JSON.parse(sessionStorage.getItem('onboarding_profile') || '{}');

        // 2. Combine and store this step's data
        const currentData = { learningStyle: learningStyle };
        sessionStorage.setItem('onboarding_style', JSON.stringify(currentData));
        
        console.log("Learning Style Data Captured:", { ...profileData, ...currentData });

        // Navigate to the next step
        navigate('/onboarding/interests');
    };

    const handlePrevious = () => {
        navigate('/onboarding/profile');
    };

    return (
        <OnboardingLayout 
            stepIndex={2} // Step 3 of 4
            onNext={handleNext}
            onPrevious={handlePrevious}
            loading={loading}
        >
            <h2 className="fw-bold mb-4" style={{ color: 'var(--color-primary)', fontFamily: 'var(--font-heading)' }}>
                Step 3: Learning Style Assessment
            </h2>
            <p className="text-muted mb-4">
                Select the statement that best describes you for each scenario. This helps us optimize your content format.
            </p>
            
            <Form>
                {QUESTIONS.map((q) => (
                    <Card key={q.id} className="mb-4 p-3" style={{borderLeft: '4px solid var(--color-primary)'}}>
                        <Card.Body className="p-0">
                            <h5 className="fw-bold mb-3">{q.id}. {q.text}</h5>
                            {q.options.map((opt) => (
                                <Form.Check 
                                    key={opt.value}
                                    type="radio"
                                    id={`q${q.id}-${opt.value}`}
                                    name={`question-${q.id}`}
                                    label={opt.label}
                                    value={opt.value}
                                    checked={selections[q.id] === opt.value}
                                    onChange={() => handleChange(q.id, opt.value)}
                                    className="mb-2"
                                />
                            ))}
                        </Card.Body>
                    </Card>
                ))}
            </Form>

            <Alert variant="info" className="mt-4 p-3" style={{backgroundColor: '#E6E8FF', borderColor: '#C3C9FF'}}>
                <h6 className="fw-bold m-0" style={{color: 'var(--color-primary)'}}>
                    Computed Style: {learningStyle || 'Answer all questions to see your result'}
                </h6>
            </Alert>
        </OnboardingLayout>
    );
};

export default LearningStyleAssessment;