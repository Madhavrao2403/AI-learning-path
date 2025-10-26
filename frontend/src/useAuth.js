// frontend/src/useAuth.js (Updated)

import { useNavigate } from 'react-router-dom';

const useAuth = () => {
    const navigate = useNavigate();

    const isAuthenticated = () => {
        return !!sessionStorage.getItem('access_token');
    };

    const logout = () => {
        sessionStorage.removeItem('access_token');
        sessionStorage.removeItem('user_id');
        sessionStorage.removeItem('onboarding_complete');
        
        // CRITICAL FIX: Use { replace: true } to prevent going back to the protected page
        navigate('/login', { replace: true });
    };

    return {
        isAuthenticated,
        logout,
    };
};

export default useAuth;