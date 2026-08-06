import '../styles/App.css';
import { useState } from 'react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../db/firebase-config';
import { useNavigate } from 'react-router-dom';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);

  const navigate = useNavigate();

  const handleSignIn = async (e) => {
    e.preventDefault();
    try {
      await signInWithEmailAndPassword(auth, email, password);
      console.log("User signed in successfully");
      navigate('/');
    } catch (error) {
      setError(error.message);
      console.error("Error signing in:", error.message);
    }
  };

  return (
    <main>
    <form onSubmit={handleSignIn} className="loginsignup-container">
      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <br/>
      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <br/>
      <button type="submit" className="loginsignup-submit">Log In</button>
      {error && <p style={{ color: 'red' }}>{error}</p>}
    </form>
    </main>
  );
}

export default Login;
