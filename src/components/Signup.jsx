import '../styles/App.css';
import { useState } from 'react';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../db/firebase-config';
import { useNavigate } from 'react-router-dom';
import { createNewUser } from  '../db/database-functions';

const SignUp = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [error, setError] = useState(null);

  const navigate = useNavigate();


  const handleSignUp = async (e) => {
    e.preventDefault();
    try {
      await createNewUser(auth, username, email, password);
      console.log("User signed up successfully!");
      navigate('/');
    } catch (error) {
      setError(error.message);
      console.error("Error signing up:", error.message);
    }
  };

  return (
    <main>
      <form onSubmit={handleSignUp} className="loginsignup-container">
        <input
          type="username"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        <br />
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
        <button type="submit" className="loginsignup-submit">Sign Up</button>
        {error && <p style={{ color: 'red' }}>{error}</p>}
      </form>
    </main>
  );
}

export default SignUp;