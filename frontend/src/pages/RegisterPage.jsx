import { useContext, useState } from 'react';
import AuthContext from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';

const RegisterPage = () => {
    let { registerUser } = useContext(AuthContext);
    const navigate = useNavigate();
    const [errors, setErrors] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        const username = e.target.username.value;
        const email = e.target.email.value;
        const password = e.target.password.value;
        const password2 = e.target.password_confirm.value;

        if (password !== password2) {
            setErrors("Passwords do not match");
            return;
        }

        const success = await registerUser(username, email, password, password2);
        if (success) {
            navigate('/login');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white">
            <div className="glass p-8 rounded-xl max-w-md w-full">
                <h2 className="text-3xl font-bold mb-6 text-center text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-500">Create Account</h2>
                {errors && <p className="text-red-500 text-sm text-center mb-4">{errors}</p>}
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-400">Username</label>
                        <input type="text" name="username" className="mt-1 block w-full bg-gray-800 border border-gray-700 rounded-md p-2 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500" required />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-400">Email</label>
                        <input type="email" name="email" className="mt-1 block w-full bg-gray-800 border border-gray-700 rounded-md p-2 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500" required />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-400">Password</label>
                        <input type="password" name="password" className="mt-1 block w-full bg-gray-800 border border-gray-700 rounded-md p-2 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500" required />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-400">Confirm Password</label>
                        <input type="password" name="password_confirm" className="mt-1 block w-full bg-gray-800 border border-gray-700 rounded-md p-2 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500" required />
                    </div>
                    <button type="submit" className="w-full py-2 px-4 bg-gradient-to-r from-emerald-500 to-cyan-600 hover:from-emerald-600 hover:to-cyan-700 rounded-md text-white font-bold transition duration-300 transform hover:scale-105">Register</button>
                    <p className="text-center text-gray-400 mt-4">
                        Already have an account? <Link to="/login" className="text-emerald-400 hover:underline">Login</Link>
                    </p>
                </form>
            </div>
        </div>
    );
};

export default RegisterPage;
