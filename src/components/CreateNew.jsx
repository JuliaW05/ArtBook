import { useState } from 'react';
import { uploadFolderToDatabase } from '../db/database-functions.jsx'
import { folderIcons } from '../assets/assetmaps.jsx';

const CreateNew = ({ user, type, onClose, onCreate }) => {
    if (!type) return null;

    const [name, setName] = useState("");
    const [privacy, setPrivacy] = useState("public");
    const  [selectedIcon, setSelectedIcon]  = useState("Blue");
    const [uploading, setUploading] = useState(false);

    const handleNewFolder = async () => {
        if (name == "") {
            alert("Name your folder.");
            return;
        }

        setUploading(true);

        setName("");

        try {
            const id = `${crypto.randomUUID()}`;

            uploadFolderToDatabase(id, name, privacy, user, "root", selectedIcon);

        } catch (error) {
            console.error("Upload failed:", error);
        } finally  {
            setUploading(false);
            onCreate();
        };

        return;
    }

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div  className="modal-content"onClick={(e)=> e.stopPropagation()}>
                <button onClick={onClose}>X</button>
                <h2>Create new {type}</h2>
                <input 
                type="text"
                placeholder="Folder name"
                value={name}
                onChange={(e) => setName(e.target.value)} />

                <select name="chooseicon" id="icons" value={selectedIcon} onChange={(e) => setSelectedIcon(e.target.value)}>
                    {Object.entries(folderIcons).map(([name, icon]) => (
                        <option key={name} value={name}>
                            {name}
                        </option>
                    ))}
                </select>

                <select value={privacy} onChange={(e) => setPrivacy(e.target.value)}>
                    <option value="public">Public</option>
                    <option value="private">Private</option>
                </select>

                <button onClick={handleNewFolder} disabled={uploading}>
                    {uploading ? "Loading..." : "Create"}
                </button>
            </div>
        </div>
    );
};

export default CreateNew;