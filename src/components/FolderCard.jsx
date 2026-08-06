import { useState } from "react";
import {
    removeUploadsFromFolder,
    deleteFolderFromDatabase
} from "../db/database-functions";
import { folderIcons } from "../assets/assetmaps";

const FolderCard = ({folder, onOpen, onEdit, onDelete, onDropPost, canEdit}) => {
    const handleDragOver = (e) => {
        e.preventDefault();
    };

    const handleDrop = (e) => {
        e.preventDefault();
        const postId = e.dataTransfer.getData("postId");
        console.log("Post ID given: ", postId)
        if (onDropPost) onDropPost(postId, folder.id);
    };

    return (
        <div
        className={`folder-card ${canEdit ? 'has-edit' : ''}`}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        >
        <button 
        type="button"
        onClick={() => onOpen(folder)}
        title="Open this folder"
        className="open-folder-btn"
        >
            <div className="folder-card-icon" aria-hidden="true">
                <img className="folder-icon" src={folderIcons[folder.icon] || folderIcons["Blue"]} />
            </div>
            <div className="folder-card-name">{folder.name}</div>
        </button>
        { canEdit && (
            <button id="edit-folder-btn" onClick={() => onEdit(folder)}>+</button>
        )}
        </div>
    );
};

export default FolderCard;