import { useEffect, useState } from "react";
import FileDelete from "./FileDelete";
import { updateUploadTags, getUsernameById } from "../db/database-functions";
import "../styles/App.css";
import DisplayMetadata from "./DisplayMetadata.jsx";

const PostDisplay = ({
  post,
  onClose,
  currentUserId,
  folderName,
  folders = [],
  onChangeFolder,
  onDelete,
}) => {
  const [isEditingTags, setIsEditingTags] = useState(false);
  const [currentTags, setCurrentTags] = useState([]);
  const [tagInput, setTagInput] = useState("");
  const [showFolderPicker, setShowFolderPicker] = useState(false);
  const [username, setUsername] = useState("Loading...");

  useEffect(() => {
    const tagsArray = Array.isArray(post?.tags)
      ? post.tags
      : typeof post?.tags === "string"
        ? post.tags
            .split(",")
            .map((tag) => tag.trim())
            .filter(Boolean)
        : [];
    setCurrentTags(tagsArray);
    setTagInput("");
    setIsEditingTags(false);
    setShowFolderPicker(false);
  }, [post]);

  useEffect(() => {
    const fetchUsername = async () => {
      if (post?.userId) {
        const name = await getUsernameById(post.userId);
        setUsername(name || "Unknown User");
      }
    };
    fetchUsername();
  }, [post?.userId]);

  if (!post) return null;

  const canDelete = currentUserId === post.userId;

  const replaceTags = async (nextTags) => {
    const cleanTags = [
      ...new Set(
        nextTags.map((tag) => tag.trim().toLowerCase()).filter(Boolean),
      ),
    ];
    try {
      await updateUploadTags(post.id, cleanTags);
      setCurrentTags(cleanTags);
      setTagInput("");
      setIsEditingTags(false);
    } catch (error) {
      console.error("Error updating tags:", error);
    }
  };

  const addTags = async () => {
    const incomingTags = tagInput.split(",");

    const cleanIncoming = [
      ...new Set(
        incomingTags.map((tag) => tag.trim().toLowerCase()).filter(Boolean),
      ),
    ];

    const mergedTags = [...new Set([...currentTags, ...cleanIncoming])];
    await replaceTags(mergedTags);
  };

  const handleRemoveTag = async (tagToRemove) => {
    const newTags = currentTags.filter((tag) => tag !== tagToRemove);
    await replaceTags(newTags);
  };

  // const handleSaveEditedTags = async () => {
  //   const newTags = tagInput.split(",");
  //   await saveTags(newTags);
  // };

  const handleDeleteSuccess = () => {
    if (onDelete) onDelete();
    if (onClose) onClose();
  };

  const handleFolderChange = async (folderId) => {
    if (onChangeFolder) {
      await onChangeFolder(post.id, folderId);
    }
    setShowFolderPicker(false);
  };

  const resolveFolderLabel = () => {
    if (!post.folderId || post.folderId === "root") return "Root";
    const match = folders.find((folder) => folder.id === post.folderId);
    return match ? match.name : post.folderId;
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content post-display"
        onClick={(e) => e.stopPropagation()}
      >
        <button onClick={onClose} title="Close post" className="close-button">
          X
        </button>

        <h2>{post.title}</h2>

        {currentUserId === post.userId && folders?.length > 0 && (
          <div>
            <label>Folder: </label>
            <select
              value={post.folderId}
              onChange={(e) => onChangeFolder(post.id, e.target.value)}
            >
              <option value="root">Root</option>
              {folders.map((folder) => (
                <option key={folder.id} value={folder.id}>
                  {folder.name}
                </option>
              ))}
            </select>
          </div>
        )}

        <p>
          <strong>Folder:</strong> {folderName}
        </p>

        <div>
          <img src={post.url} alt={post.title} width="400" />
          <div className=""></div>
        </div>

        <p>
          <strong>Uploaded:</strong> {post.uploadTime}
        </p>

        <p>
          <strong>Posted by:</strong> 
          <a href={`/account/${username}`} className="profile-link"> {username}</a>
        </p>

        <div className="tags-section">
          <p>
            <strong>Tags:</strong>{" "}
            {currentTags.length > 0 ? currentTags.join(", ") : "No tags"}
          </p>
          <button type="button" onClick={() => setIsEditingTags((v) => !v)}>
            {isEditingTags ? "Cancel" : "Add Tags"}
          </button>
          {isEditingTags && (
            <>
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                placeholder="Type tags separated by commas"
              />
              <button type="button" onClick={addTags}>
                Save Tags
              </button>
            </>
          )}
          <div>
            {currentTags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => handleRemoveTag(tag)}
              >
                {tag} ×
              </button>
            ))}
          </div>
        </div>

        <p></p>
        <div>
          <DisplayMetadata imageTitle={post.filename} />
        </div>
        <p></p>

        {canDelete && (
          <FileDelete
            fileName={post.filename}
            onDeleteSuccess={handleDeleteSuccess}
          />
        )}
      </div>
    </div>
  );
};

export default PostDisplay;
