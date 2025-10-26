// frontend/src/pages/OnboardingWelcome.jsx

import React from 'react';
import OnboardingLayout from '../components/OnboardingLayout';
import { useNavigate } from 'react-router-dom';
import useAuth from '../useAuth'; // Import useAuth to access logout (for skip/exit logic)


const OnboardingWelcome = () => {
    const navigate = useNavigate();
    const { logout } = useAuth();

    // Handler for the 'Next Step' button in the Layout
    const handleContinue = () => {
        // Navigate to the next step: Profile Setup
        navigate('/onboarding/profile');
    };

    // Handler for the 'Previous' button in the Layout (used as Skip/Exit here)
    const handlePrevious = () => {
        // Skips onboarding and logs out
        logout(); 
    };

    return (
        <OnboardingLayout 
            stepIndex={0} // Step 1 of 4
            onNext={handleContinue}
            onPrevious={handlePrevious}
        >
            <h2 className="fw-bold mb-4" style={{ color: '#333' }}>
                Welcome to Your Personalized Learning Path!
            </h2>
            <div className="mb-4">
                <p className="lead text-muted">
                    Before we generate your AI-optimized curriculum, we need to understand a few things about you. This process takes less than 5 minutes.
                </p>
                <p className="mt-4 fw-medium">
                    **What you'll gain:**
                    <ul>
                        <li>A learning plan perfectly aligned with your career goals.</li>
                        <li>Recommendations based on your unique learning style.</li>
                        <li>Efficient use of your study time.</li>
                    </ul>
                </p>
            </div>
        </OnboardingLayout>
    );
};

export default OnboardingWelcome;