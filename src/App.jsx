import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { auth, db, storage } from "./db/firebase-config";
import "./styles/App.css";

//Pages & Components
import Home from "./components/Home";
import Explore from "./components/Explore";
import Login from "./components/Login";
import Signup from "./components/Signup";
import Dashboard from "./components/Dashboard";
import Account from "./components/Account";
import Profile from "./components/Profile";
import Navigation from "./components/Navigation";
import FileDisplay from "./components/FileDisplay";
import FileUpload from "./components/FileUpload";
import DisplayMetadata from "./components/DisplayMetadata";

import ExploreDisplay from './components/ExploreDisplay'


function App() {
  const [count, setCount] = useState(0);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Attach the observer to the global authentication object
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <>
        <BrowserRouter>
          <div>
            {user ? (
              <>
                <Navigation />
                <div id="routewrapper">
                  <main>
                    <Routes>
                      <Route path="/" element={<Home />} />
                      <Route path="/explore" element={<Explore />} />
                      <Route path="/dashboard" element={<Dashboard />} />
                      <Route path="/account" element={<Account />} />
                      <Route path="/account/:user" element={<Account />} />
                    </Routes>
                  </main>
                </div>
              </>
            ) : (
              <>
                <h1>ArtBook</h1>
                <p></p>
                <Link to="/login">Log in</Link>
                <Link to="/signup">Sign Up</Link>

                <div id="routewrapper" className="entrancewrapper">
                  <main>
                    <Routes>
                      <Route path="/login" element={<Login />} />
                      <Route path="/signup" element={<Signup />} />
                    </Routes>
                  </main>
                </div>
              </>
            )}
          </div>

        </BrowserRouter>
        
    </>
  );
}

export default App;
