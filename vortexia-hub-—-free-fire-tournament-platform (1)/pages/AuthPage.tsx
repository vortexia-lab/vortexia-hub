import React, { useState, FormEvent } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';

const AuthPage: React.FC = () => {
  const [isLoginView, setIsLoginView] = useState(true);
  const { isAuthenticated } = useAppContext();

  if (isAuthenticated) {
    return <Navigate to="/matches" />;
  }

  return (
    <div className="min-h-[70vh] flex items-center justify-center">
      <div className="w-full max-w-md bg-brand-secondary p-8 rounded-xl shadow-2xl border border-white/10">
        <div className="flex justify-center mb-6 bg-brand-primary p-1 rounded-full">
          <button
            onClick={() => setIsLoginView(true)}
            className={`w-1/2 py-2 font-bold rounded-full transition-all duration-300 ${isLoginView ? 'bg-brand-accent text-white shadow' : 'text-gray-400'}`}
          >
            Login
          </button>
          <button
            onClick={() => setIsLoginView(false)}
            className={`w-1/2 py-2 font-bold rounded-full transition-all duration-300 ${!isLoginView ? 'bg-brand-accent text-white shadow' : 'text-gray-400'}`}
          >
            Register
          </button>
        </div>
        <div className="transition-all duration-300">
            {isLoginView ? <LoginForm /> : <RegisterForm />}
        </div>
      </div>
    </div>
  );
};

const LoginForm: React.FC = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAppContext();
    const navigate = useNavigate();

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            await login(email, password);
            navigate('/matches');
        } catch (error) {
            // Toast is handled in context
        } finally {
            setLoading(false);
        }
    };
    
    return (
        <form onSubmit={handleSubmit} className="space-y-6 animate-fade-in">
            <h2 className="text-2xl font-bold text-center text-white">Welcome Back!</h2>
            <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Email</label>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} required className="mt-1 w-full p-3 bg-brand-primary rounded-md border border-white/10 focus:ring-2 focus:ring-brand-accent focus:border-brand-accent transition-all" />
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Password</label>
                <input type="password" value={password} onChange={e => setPassword(e.target.value)} required className="mt-1 w-full p-3 bg-brand-primary rounded-md border border-white/10 focus:ring-2 focus:ring-brand-accent focus:border-brand-accent transition-all" />
            </div>
            <button type="submit" disabled={loading} className="w-full bg-brand-accent text-white py-3 rounded-md font-bold hover:bg-red-700 disabled:bg-gray-500 transition-all hover:shadow-[0_0_15px_rgba(255,74,87,0.8)]">
                {loading ? 'Logging in...' : 'Login'}
            </button>
        </form>
    );
};

const RegisterForm: React.FC = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [username, setUsername] = useState('');
    const [inGameName, setInGameName] = useState('');
    const [inGameUID, setInGameUID] = useState('');
    const [phoneNumber, setPhoneNumber] = useState('+92');
    const [referralCode, setReferralCode] = useState('');
    const [loading, setLoading] = useState(false);
    const { register, addToast } = useAppContext();

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            await register({ email, username, inGameName, inGameUID, phoneNumber }, referralCode);
            addToast("Registration successful! Please switch to the login tab.", "success");
        } catch (error) {
             // Toast is handled in context
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4 animate-fade-in">
            <h2 className="text-2xl font-bold text-center text-white">Create Account</h2>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-300">Email</label>
                    <input type="email" value={email} onChange={e => setEmail(e.target.value)} required className="mt-1 w-full p-2 bg-brand-primary rounded-md border border-white/10 focus:ring-2 focus:ring-brand-accent focus:border-brand-accent transition-all" />
                </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-300">Password</label>
                    <input type="password" value={password} onChange={e => setPassword(e.target.value)} required className="mt-1 w-full p-2 bg-brand-primary rounded-md border border-white/10 focus:ring-2 focus:ring-brand-accent focus:border-brand-accent transition-all" />
                </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-300">Username</label>
                    <input type="text" value={username} onChange={e => setUsername(e.target.value)} required className="mt-1 w-full p-2 bg-brand-primary rounded-md border border-white/10 focus:ring-2 focus:ring-brand-accent focus:border-brand-accent transition-all" />
                </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-300">In-Game Name</label>
                    <input type="text" value={inGameName} onChange={e => setInGameName(e.target.value)} required className="mt-1 w-full p-2 bg-brand-primary rounded-md border border-white/10 focus:ring-2 focus:ring-brand-accent focus:border-brand-accent transition-all" />
                </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-300">In-Game UID</label>
                    <input type="text" value={inGameUID} onChange={e => setInGameUID(e.target.value)} required className="mt-1 w-full p-2 bg-brand-primary rounded-md border border-white/10 focus:ring-2 focus:ring-brand-accent focus:border-brand-accent transition-all" />
                </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-300">Phone (+92)</label>
                    <input type="tel" value={phoneNumber} onChange={e => setPhoneNumber(e.target.value)} required pattern="^\+92\d{10}$" className="mt-1 w-full p-2 bg-brand-primary rounded-md border border-white/10 focus:ring-2 focus:ring-brand-accent focus:border-brand-accent transition-all" />
                </div>
                <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-300">Referral Code (Optional)</label>
                    <input type="text" value={referralCode} onChange={e => setReferralCode(e.target.value)} placeholder="Enter referrer's code" className="mt-1 w-full p-2 bg-brand-primary rounded-md border border-white/10 focus:ring-2 focus:ring-brand-accent focus:border-brand-accent transition-all" />
                </div>
             </div>
            <button type="submit" disabled={loading} className="w-full bg-brand-accent text-white py-3 rounded-md font-bold hover:bg-red-700 disabled:bg-gray-500 mt-4 transition-all hover:shadow-[0_0_15px_rgba(255,74,87,0.8)]">
                 {loading ? 'Registering...' : 'Register'}
            </button>
        </form>
    );
};

export default AuthPage;