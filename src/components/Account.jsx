import "../styles/App.css";
import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { getUserByUsername } from "../db/database-functions";
import FileDisplay from "./FileDisplay";
import Profile from "./Profile";

const Account = () => {
  const { user } = useParams();
  const [targetUserId, setTargetUserId] = useState(null);
  const [loadingUser, setLoadingUser] = useState(false);
  const [userError, setUserError] = useState("");

  useEffect(() => {
    const loadTargetUser = async () => {
      //Show signed-in account for /account route
      if (!user) {
        setTargetUserId(null);
        return;
      }

      //Show account of user passed to /account/:user route
      setLoadingUser(true);
      setUserError("");

      const targetUser = await getUserByUsername(user);
      if (targetUser) {
        setTargetUserId(targetUser.uid);
      } else {
        setUserError(`User '${user}' not found`);
      }
      setLoadingUser(false);
    };

    loadTargetUser();
  }, [user]);
  
  if (loadingUser) return <p>Loading User...</p>;
  if (userError) return <p>{userError}</p>;
  if (user && !targetUserId) return <p>Loading User...</p>;

  return (
    <>
      <Profile targetUserId={targetUserId} />
      <h3>{user ? `${user}'s Uploads` : `Your Uploads`}</h3>
      <FileDisplay targetUserId={targetUserId} />
    </>
  );
};

export default Account;
