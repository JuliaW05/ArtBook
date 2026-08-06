import '../styles/App.css';
import { useState } from 'react';
import { auth } from '../db/firebase-config';
import { Link, useNavigate } from 'react-router-dom';


const Home = () => {

    const navigate = useNavigate();

    const handleLogout = (e) => {
        e.preventDefault();
        auth.signOut().then(() => {
            console.log("User signed out successfully")
            navigate('/login');
        })
    }

    return (<header>
        <h1>ArtBook </h1>
        <nav>
            <Link to="/" className='nav-item' title="Click to go to dashboard">Dashboard</Link>
            <Link to="/explore" className='nav-item'>Explore</Link>
            <Link to="/account" className='nav-item'>Account</Link>
            <button onClick={handleLogout} title="Click to log out of your account">Log out</button>
        </nav>
    </header>);
}

export default Home;
