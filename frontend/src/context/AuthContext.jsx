import { createContext, useState, useEffect } from 'react';
import { jwtDecode } from 'jwt-decode';
import api from '../api';

const AuthContext = createContext();

export default AuthContext;

export const AuthProvider = ({ children }) => {
    let [user, setUser] = useState(() => localStorage.getItem('auth_tokens') ? jwtDecode(localStorage.getItem('auth_tokens')) : null);
    let [authTokens, setAuthTokens] = useState(() => localStorage.getItem('auth_tokens') ? JSON.parse(localStorage.getItem('auth_tokens')) : null);
    let [loading, setLoading] = useState(true);

    let loginUser = async (username, password) => {
        try {
            let response = await api.post('auth/login/', {
                username: username,
                password: password
            });
            if (response.status === 200) {
                setAuthTokens(response.data);
                setUser(jwtDecode(response.data.access));
                localStorage.setItem('auth_tokens', JSON.stringify(response.data));
                localStorage.setItem('access_token', response.data.access);
                localStorage.setItem('refresh_token', response.data.refresh);
                return true;
            }
        } catch (error) {
            console.error("Login failed", error);
            alert("Login failed! Check credentials.");
            return false;
        }
    };

    let registerUser = async (username, email, password, password2) => {
        try {
            await api.post('auth/register/', {
                username, email, password, password2
            });
            return true;
        } catch (error) {
            console.error("Registration failed", error);
            alert("Registration failed!");
            return false;
        }
    };

    let logoutUser = () => {
        setAuthTokens(null);
        setUser(null);
        localStorage.removeItem('auth_tokens');
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
    };

    let contextData = {
        user: user,
        authTokens: authTokens,
        loginUser: loginUser,
        registerUser: registerUser,
        logoutUser: logoutUser,
    };

    useEffect(() => {
        if (loading) {
            setLoading(false);
        }
    }, [authTokens, loading]);

    return (
        <AuthContext.Provider value={contextData}>
            {loading ? null : children}
        </AuthContext.Provider>
    );
};
