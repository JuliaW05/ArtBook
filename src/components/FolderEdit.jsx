import { useEffect, useState } from 'react';
import { folderIcons } from '../assets/assetmaps';
import { removeUploadsFromFolder, deleteFolderFromDatabase, updateFolder } from '../db/database-functions';

const FolderEdit = ({user, editing, folder, onFinish, onClose}) =>  {
    const [selectedIcon, setSelectedIcon] = useState("");
    const [newName, setNewName] = useState("");
    const [privacy, setPrivacy] = useState("public");

    useEffect(() => {
        if (folder?.icon) {
            setSelectedIcon(folder.icon);
        } else {
            setSelectedIcon("Blue");
        }
        if (folder?.name) {
            setNewName(folder.name);
        } else {
            setNewName("");
        }
        setPrivacy(folder?.privacy || "public");
    }, [folder]);


    if (!editing || !folder) return null;

    const handleFolderDelete = async (folderId) => {
        try {
            await removeUploadsFromFolder(folderId, "root");
            await deleteFolderFromDatabase(folderId);
            onFinish();
            onClose();
            console.log("Successfully deleted folder");
        } catch (error) {
            console.error("Error handleFolderDelete: ", error);
        }
    };

    const handleUpdateFolder = async (folderId) => {
        try {
            await updateFolder(folderId, selectedIcon, newName, privacy);
            onFinish();
            onClose();
        } catch (error) {
            console.error("Error handleUpdateFolder: ", error);
        }
    }

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e)=> e.stopPropagation()}>
                <button onClick={onClose} title="Close folder editor" className="close-button">
                    X
                </button>
                <div id="edit-container">
                    <h2>{folder.name}</h2>

                    <label for="chooseicon">Change Icon</label>
                    <select
                    name="chooseicon"
                    id="icons"
                    value={selectedIcon}
                    onChange={(e) => setSelectedIcon(e.target.value)}
                    >
                        {Object.keys(folderIcons).map((name) => (
                            <option key={name} value={name}>
                                {name}
                            </option>
                        ))}
                    </select>
                    <label for="rename">Rename Folder</label>
                    <input
                    name="rename"
                    id="rename-input"
                    value={newName}
                    type="text"
                    onChange={(e) => setNewName(e.target.value)}
                    />

                    <label>Folder Privacy</label>
                    <select value={privacy} onChange={(e) => setPrivacy(e.target.value)}>
                        <option value="public">Public</option>
                        <option value="private">Private</option>
                    </select>

                    <button onClick={() => handleUpdateFolder(folder.id)}>
                        Confirm Changes
                    </button>

                    <button className="delete-folder-btn" onClick={() => handleFolderDelete(folder.id)}>
                        Delete Folder
                    </button>
                </div>

            </div>
        </div>
    )
}

export default FolderEdit;