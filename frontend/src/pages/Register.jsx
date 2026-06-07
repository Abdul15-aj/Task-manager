import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../api';

export default function Register() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      await API.post('/auth/register', { username, email, password });
      navigate('/'); // Redirect straight to login after registration success
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md space-y-8 rounded-2xl bg-white p-8 shadow-xl">
        <h2 className="text-center text-3xl font-extrabold text-gray-900">Create your account</h2>
        {error && <div className="rounded-md bg-red-50 p-3 text-sm text-red-500">{error}</div>}
        <form className="mt-8 space-y-6" onSubmit={handleRegister}>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-700">Username</label>
              <input type="text" required className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2" value={username} onChange={(e) => setUsername(e.target.value)} />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Email Address</label>
              <input type="email" required className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Password</label>
              <input type="password" required className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2" value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
          </div>
          <button type="submit" className="w-full rounded-lg bg-green-600 py-2 text-white font-semibold hover:bg-green-700 transition">Register</button>
        </form>
        <p className="text-center text-sm text-gray-600">Already have an account? <Link to="/" className="text-blue-600 hover:underline">Log in</Link></p>
      </div>
    </div>
  );
}