import "../styles/App.css";
import {
  getPfpById,
  getBioById,
  getUsernameById,
  getSocialsById,
  uploadProfilePicture,
  uploadBio,
  uploadUsername,
  usernameAvailability,
  uploadSocials,
  getCroppedImg,
} from "../db/database-functions";
import { storage, auth } from "../db/firebase-config";
import { useState, useEffect } from "react";
import defaultPicture from "../assets/profile.jpeg";
import Cropper from "react-easy-crop";

const Profile = ({ targetUserId }) => {
  const [uploading, setUploading] = useState(false);
  const currentViewedId = targetUserId || auth.currentUser?.uid;
  const isOwnProfile = auth.currentUser?.uid === currentViewedId;

  const [url, setUrl] = useState();
  const [isEditing, setIsEditing] = useState(false);

  const [Bio, setBio] = useState("");
  const [bioInput, setBioInput] = useState("");
  const bio_limit = 150;

  const [username, setUsername] = useState("");
  const [usernameInput, setUsernameInput] = useState("");

  const [insta, setInsta] = useState("");
  const [x, setX] = useState("");

  const [instaInput, setInstaInput] = useState("");
  const [xInput, setXInput] = useState("");

  const [profilePicture, setProfilePicture] = useState(defaultPicture);
  const [image, setImage] = useState("");
  const [previewUrl, setPreviewUrl] = useState(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1.0);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);

  const getPfp = async () => {
    try {
      const pfpUrl = await getPfpById(currentViewedId);
      setUrl(pfpUrl);
    } catch (error) {
      console.error("Error getting url: ", error);
    }
  };

  const getBio = async () => {
    try {
      const data = await getBioById(currentViewedId);
      setBio(data);
    } catch (error) {
      console.error("Error getting bio: ", error);
    }
  };

  const handleBioChange = (e) => {
    const text = e.target.value;

    if (text.length <= bio_limit) {
      setBioInput(text);
    }
  };

  const getUsername = async () => {
    try {
      const data = await getUsernameById(currentViewedId);
      setUsername(data);
    } catch (error) {
      console.error("Error getting username: ", error);
    }
  };

  const getSocials = async () => {
    try {
      const data = await getSocialsById(currentViewedId);
      if (data) {
        setInsta(data.instagram);
        setInstaInput(data.instagram);
        setX(data.x);
        setXInput(data.x);
      }
    } catch (error) {
      console.error("Error getting socials: ", error);
    }
  };

  const onCropComplete = (croppedArea, croppedAreaPixels) => {
    setCroppedAreaPixels(croppedAreaPixels);
  };

  const handleFileChange = (e) => {
    if (e.target.files[0]) {
      setImage(e.target.files[0]);
      setPreviewUrl(URL.createObjectURL(e.target.files[0]));
    }
  };

  const handleSaveProfile = async () => {
    const loggedInUid = auth.currentUser?.uid;
    if (!loggedInUid) return;

    const imageChanged = !!image;
    const bioChanged = bioInput !== Bio;
    const usernameChanged = usernameInput !== username;
    const instaChanged = instaInput !== insta;
    const xChanged = xInput !== x;

    if (
      !imageChanged &&
      !bioChanged &&
      !usernameChanged &&
      !instaChanged &&
      !xChanged
    ) {
      setIsEditing(false);
      return;
    }

    setUploading(true);

    try {
      if (imageChanged) {
        const croppedImageBlob = await getCroppedImg(
          previewUrl,
          croppedAreaPixels,
        );
        const newURL = await uploadProfilePicture(
          croppedImageBlob,
          loggedInUid,
        );
        setUrl(newURL);
        setPreviewUrl(null);
        setImage(null);
      }

      if (bioChanged) {
        await uploadBio(bioInput, currentViewedId);
        setBio(bioInput);
      }

      if (usernameChanged) {
        const available = await usernameAvailability(
          usernameInput,
          loggedInUid,
        );
        if (!available) {
          alert("This username is already taken.");
          setUploading(false);
          return;
        }
        await uploadUsername(usernameInput, currentViewedId);
        setUsername(usernameInput);
      }

      if (instaChanged || xChanged) {
        await uploadSocials(
          { instagram: instaInput, x: xInput },
          currentViewedId,
        );
        setInsta(instaInput);
        setX(xInput);
      }

      setIsEditing(false);
    } catch (error) {
      console.error("Update failed", error);
    } finally {
      setUploading(false);
    }
  };

  useEffect(() => {
    if (currentViewedId) {
      getBio();
      getPfp();
      getUsername();
      getSocials();
    }
  }, [currentViewedId]);

  useEffect(() => {
    if (Bio) {
      setBioInput(Bio);
    }
  }, [Bio]);

  useEffect(() => {
    if (username) {
      setUsernameInput(username);
    }
  }, [username]);

  return (
    <>
      <div className="profile-display">
        <img
          src={url || defaultPicture}
          alt="User Profile"
          style={{ width: 150, borderRadius: "50%" }}
        />

        <div className="username">
          <strong>{username || "No username available"} </strong>
        </div>

        <div className="bio-display">
          <p>
            <strong>Bio:</strong> {Bio || "No bio available"}
          </p>
        </div>

        <div className="social-accounts-display">
          {insta && (
            <div className="social-item">
              <a
                href={`https://instagram.com/${insta}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Instagram
              </a>
            </div>
          )}

          {x && (
            <div className="social-item">
              <a
                href={`https://x.com/${x}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                X
              </a>
            </div>
          )}
        </div>

        {isOwnProfile && (
          <button onClick={() => setIsEditing(true)}>Edit Profile</button>
        )}
      </div>
      
      {isEditing && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>Edit Profile</h3>

            <label>Username</label>
            <input
              type="text"
              value={usernameInput}
              onChange={(e) => setUsernameInput(e.target.value)}
              placeholder="Enter a new username..."
              style={{ width: "100%", marginBottom: "10px" }}
            />

            <label>Bio</label>
            <textarea
              value={bioInput}
              onChange={handleBioChange}
              placeholder="Tell us about yourself..."
              rows="4"
              style={{ width: "100%", resize: "none" }}
            />
            <small>{bioInput.length} / 150</small>
            <br></br>

            <label>Instagram Handle</label>
            <input
              type="text"
              value={instaInput}
              onChange={(e) => setInstaInput(e.target.value)}
              placeholder="Instagram username..."
              style={{ width: "100%", marginBottom: "10px" }}
            />

            <label>X Handle</label>
            <input
              type="text"
              value={xInput}
              onChange={(e) => setXInput(e.target.value)}
              placeholder="X username..."
              style={{ width: "100%", marginBottom: "10px" }}
            />

            <div className="upload-section">
              Upload New Photo
              <input type="file" accept="image/*" onChange={handleFileChange} />
            </div>

            {previewUrl && (
              <div className="cropper-wrapper">
                <div
                  style={{
                    position: "relative",
                    height: 400,
                    width: "100%",
                    maxwidth: 500,
                    margin: "20px auto",
                  }}
                >
                  <Cropper
                    image={previewUrl}
                    crop={crop}
                    zoom={zoom}
                    aspect={1}
                    cropShape="round"
                    objectFit="cover"
                    onCropChange={setCrop}
                    onZoomChange={setZoom}
                    onCropComplete={onCropComplete}
                  />
                </div>
                <input
                  type="range"
                  value={zoom}
                  min={1}
                  max={3}
                  step={0.1}
                  onChange={(e) => setZoom(e.target.value)}
                />
              </div>
            )}

            <div className="modal-actions">
              <button
                onClick={handleSaveProfile}
                disabled={
                  uploading ||
                  (!image &&
                    bioInput === Bio &&
                    usernameInput === username &&
                    instaInput === insta &&
                    xInput === x)
                }
              >
                {uploading ? "Saving..." : "Save All Changes"}
              </button>
              <button onClick={() => setIsEditing(false)} disabled={uploading}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Profile;
