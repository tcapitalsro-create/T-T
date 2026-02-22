import React, { useState } from 'react';
import { X, Lock, User as UserIcon, Mail } from 'lucide-react';
import { User } from '../types';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: (user: User) => void;
  users: User[]; // List of existing users to check against
  onRegister: (user: User) => void; // Function to add new user
}

export const LoginModal: React.FC<LoginModalProps> = ({ isOpen, onClose, onLogin, users, onRegister }) => {
  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // --- REGISTRATION LOGIC ---
    if (isRegistering) {
        if (!email || !password || !name) {
            setError('All fields are required.');
            return;
        }
        
        // Check if email already exists
        const existingUser = users.find(u => u.email.toLowerCase() === email.toLowerCase());
        if (existingUser) {
            setError('This email is already registered.');
            return;
        }

        const newUser: User = {
            id: `user-${Date.now()}`,
            name: name,
            email: email,
            role: 'USER', // Default role for new signups
            avatar: name.substring(0, 2).toUpperCase()
        };

        onRegister(newUser); // Add to App state
        onLogin(newUser);    // Log them in immediately
        onClose();
    } 
    // --- LOGIN LOGIC ---
    else {
        // Hardcoded Admin Check
        if (email === 'admin' && password === 'admin') {
            onLogin({
                id: '1',
                name: 'Tiến Tiền (CEO)',
                email: 'admin@tt.sk',
                role: 'ADMIN',
                avatar: 'TT'
            });
            onClose();
            return;
        }

        // Check against registered users
        const foundUser = users.find(u => u.email.toLowerCase() === email.toLowerCase());
        
        // Simple password check (In real app, hash this!)
        if (foundUser && password.length > 0) {
            onLogin(foundUser);
            onClose();
        } else {
            setError('Invalid email or password. (Try "admin" / "admin")');
        }
    }
  };

  const toggleMode = () => {
      setIsRegistering(!isRegistering);
      setError('');
      setEmail('');
      setPassword('');
      setName('');
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-lg shadow-2xl overflow-hidden relative animate-in fade-in zoom-in duration-200">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-black z-10"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="p-8">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-display font-bold mb-2">
                {isRegistering ? 'Create Account' : 'Welcome Back'}
            </h2>
            <p className="text-gray-500 text-sm">
                {isRegistering ? 'Join the community platform.' : 'Enter your credentials to access.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegistering && (
                <div>
                    <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">Full Name</label>
                    <div className="relative">
                        <UserIcon className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
                        <input 
                        type="text" 
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded focus:outline-none focus:border-editorial-black focus:ring-1 focus:ring-editorial-black transition-colors"
                        placeholder="Nguyen Van A"
                        />
                    </div>
                </div>
            )}

            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
                <input 
                  type="text" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded focus:outline-none focus:border-editorial-black focus:ring-1 focus:ring-editorial-black transition-colors"
                  placeholder={isRegistering ? "name@example.com" : "admin"}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded focus:outline-none focus:border-editorial-black focus:ring-1 focus:ring-editorial-black transition-colors"
                  placeholder="••••••"
                />
              </div>
            </div>

            {error && (
              <div className="text-red-600 text-xs font-bold text-center bg-red-50 p-2 rounded">
                {error}
              </div>
            )}

            <button 
              type="submit"
              className="w-full bg-editorial-black text-white font-bold py-3 rounded hover:bg-gray-800 transition-colors"
            >
              {isRegistering ? 'Register' : 'Login'}
            </button>
          </form>

          <div className="mt-6 text-center text-sm">
              <span className="text-gray-500">
                  {isRegistering ? 'Already have an account?' : 'Don\'t have an account?'}
              </span>
              <button 
                onClick={toggleMode}
                className="ml-2 font-bold text-editorial-accent hover:underline"
              >
                  {isRegistering ? 'Login here' : 'Register here'}
              </button>
          </div>
        </div>
      </div>
    </div>
  );
};