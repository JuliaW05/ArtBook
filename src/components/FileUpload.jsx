import { useState } from "react";
import { storage, auth } from "../db/firebase-config";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import {
  uploadTagsToDatabase,
  uploadToDatabase,
  getUserUploadByFilename,
  updateUploadTags,
} from "../db/database-functions";
import FileDelete from "./FileDelete";
import "../styles/App.css";

const FileUpload = () => {
  const [image, setImage] = useState(null);
  const [title, setTitle] = useState("");
  const [uploading, setUploading] = useState(false);
  const [url, setUrl] = useState("");
  const [savedFilename, setSavedFilename] = useState("");
  const [selectedTag, setSelectedTag] = useState("");
  const [postTags, setPostTags] = useState([]);
  const [adding, setAdding] = useState(false);

  const [uploadedPost, setUploadedPost] = useState(null);
  const [isEditingTags, setIsEditingTags] = useState(false);
  const [tagInput, setTagInput] = useState("");
  

  const userId = auth.currentUser?.uid;

  const handleFileChange = (e) => {
    if (e.target.files[0]) {
      setImage(e.target.files[0]);
    }
  };
  
  

  const handleSuccessfulDelete = () => {
    setUrl("");
    setSavedFilename("");
    setUploadedPost(null);
    setIsEditingTags(false);
    setTagInput("");
  };

  const addTag = async () => {
    if (!selectedTag) {
      alert("Tag is required.");
      return;
    }

    if (postTags.includes(selectedTag)) {
      alert("This tag is already added to this post.");
      return;
    }

    setAdding(true);

    try {
      setPostTags([...postTags, selectedTag]);
      setSelectedTag("");
    } catch (error) {
      console.error("Failed to add tag: ", error);
    } finally {
      setAdding(false);
    }
  };

  const handleUpload = async () => {
    if (!image || !title.trim()) {
      alert("Image and title required.");
      return;
    }

    const filename = `${image.name}`;
    const postId = crypto.randomUUID();

    const existingUpload = await getUserUploadByFilename(userId, filename);

    if (existingUpload.length > 0) {
      alert("Upload with filename already exists. Rename image file.");
      return;
    }

    setUploading(true);

    try {
      const imageRef = ref(storage, `images/${userId}/${filename}`);
      await uploadBytes(imageRef, image);

      const downloadURL = await getDownloadURL(imageRef);

      await uploadToDatabase(
        postId,
        filename,
        auth.currentUser.uid,
        auth.currentUser.email,
        title,
        "root",
        postTags
      );

      for (const tag of postTags) {
        await uploadTagsToDatabase(tag, postId);
      }

      setUploadedPost({
        id: postId,
        title: title,
        tags: postTags,
      });

      setTagInput(postTags.join(", "));
      setImage(null);
      setTitle("");
      setUrl(downloadURL);
      setSavedFilename(filename);
      setSelectedTag("");
      setPostTags([]);
    } catch (error) {
      console.error("Upload failed:", error);
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveTag = async (tagToRemove) => {
    if (!uploadedPost) return;

    const newTags = uploadedPost.tags.filter((tag) => tag !== tagToRemove);

    try {
      await updateUploadTags(uploadedPost.id, newTags);
      setUploadedPost({ ...uploadedPost, tags: newTags });
      setTagInput(newTags.join(", "));
    } catch (error) {
      console.error("Error removing tag:", error);
    }
  };

  const handleSaveEditedTags = async () => {
    if (!uploadedPost) return;

    const newTags = tagInput
      .split(",")
      .map((tag) => tag.trim().toLowerCase())
      .filter((tag) => tag !== "");

    const uniqueTags = [...new Set(newTags)];

    try {
      await updateUploadTags(uploadedPost.id, uniqueTags);
      setUploadedPost({ ...uploadedPost, tags: uniqueTags });
      setIsEditingTags(false);
    } catch (error) {
      console.error("Error updating tags:", error);
    }
  };

  return (
    <main>
      <h2>Upload Image</h2>

      <div className="fileupload-container">
        <div className="fileupload-create">
          <input type="file" accept="image/*" onChange={handleFileChange} />

          <input
            type="text"
            placeholder="Tag"
            value={selectedTag}
            onChange={(e) => setSelectedTag(e.target.value.toLowerCase())}
          />

          <input
            type="text"
            placeholder="Post title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          <button onClick={addTag} disabled={adding}>
            {adding ? "Adding Tag..." : "Add Tag"}
          </button>

          <button onClick={handleUpload} disabled={uploading}>
            {uploading ? "Uploading..." : "Upload Image"}
          </button>

          {postTags.length > 0 && (
            <div className="fileupload-currenttags">
              <p>Current Tags:</p>
              <div className="tag-bubbles">
                {postTags.map((tag) => (
                  <span key={tag} className="tag-bubble">
                    {tag}
                    <button 
                      className="tag-remove" 
                      onClick={() => setPostTags(postTags.filter(t => t !== tag))}
                      title="Remove tag"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {url && uploadedPost && (
          <div className="fileupload-result">
            <img src={url} alt="uploaded" width="300" />
            <br />
            <FileDelete
              fileName={savedFilename}
              onDeleteSuccess={handleSuccessfulDelete}
            />

            <div style={{ marginTop: "12px" }}>
              <button onClick={() => setIsEditingTags(!isEditingTags)}>
                {isEditingTags ? "Close Tag Editor" : "Edit Tags"}
              </button>
            </div>

            <div style={{ marginTop: "10px" }} className="fileupload-currenttags"><div className="tag-bubbles">
              {uploadedPost.tags.length > 0 ? (
                
                uploadedPost.tags.map((tag) => (
                  
                  <span key={tag} className="tag-bubble">
                    {tag}
                    
                    <button
                      onClick={() => handleRemoveTag(tag)}
                      style={{ marginLeft: "6px" }}
                    >
                      x
                    </button>
                  </span>
                ))
              ) : (
                <p>No tags yet.</p>
              )}
            </div></div>

            {isEditingTags && (
  <div className="fileupload-tageditor">
    <input
      type="text"
      value={tagInput}
      onChange={(e) => setTagInput(e.target.value)}
      placeholder="Enter tags separated by commas"
      className="tag-editor-input"
    />
    <div className="tag-editor-buttons">
      <button onClick={handleSaveEditedTags} className="tag-save-btn">
        Save Tags
      </button>
      <button onClick={() => setIsEditingTags(false)} className="tag-cancel-btn">
        Cancel
      </button>
    </div>
  </div>
)}
          </div>
        )}
      </div>
    </main>
  );
};

export default FileUpload;