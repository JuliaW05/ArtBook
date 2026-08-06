import { useState, useEffect } from 'react';
import { storage, auth } from '../db/firebase-config.jsx'
import { ref, getDownloadURL, getMetadata } from 'firebase/storage'
import {
    getUpload,
    getUploadsByUser,
    getUserUploadsBySearchTags,
    getFoldersByUserDirectory,
    updateUploadFolder,
    deleteFolderFromDatabase,
    getUploadsBySearchTags
} from '../db/database-functions.jsx'
import { fetchMetadata } from "./fetchMetadata";
import PostDisplay from './PostDisplay.jsx'
import PostCard from './PostCard.jsx'
import FolderCard from './FolderCard.jsx'
import CreateNew from './CreateNew.jsx'
import ExploreDisplay from './ExploreDisplay.jsx'
import FolderEdit from './FolderEdit.jsx'
import '../styles/App.css'

const FileDisplay = ({ targetUserId }) => {
    const userIdToShow = targetUserId || auth.currentUser?.uid;
    const canEdit = userIdToShow == auth.currentUser?.uid;
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [uploads, setUploads] = useState([]);
    const [folders, setFolders] = useState([]);
    const [allFolders, setAllFolders] = useState([]);
    const [directory, setDirectory] = useState("root");
    const [folderName, setFolderName] = useState("root");
    const [selectedPost, setSelectedPost] = useState(null);
    const [editFolder, setEditFolder] = useState(null);
    const [editingFolder, setEditingFolder] = useState(false);
    const [createType, setCreateType] = useState(null);
    const [sortBy, setSortBy] = useState("date-desc");
    const [search, setSearch] = useState("");
    const [searching, setSearching] = useState(false);

    const handleSearch =  async() => {
        try {
            setError("");
            setLoading(true);

            if (!search) {
                setError("Enter a search.");
                setLoading(false);
                return;
            }
            setSearching(true)
            displayUploads(true);

        } catch (error) {
            console.error("Error handleSearch: ", error);

        }
    }

    const handleDropPostToFolder = async (postId, folderId) => {
        try {
            await updateUploadFolder(postId, folderId);
            await displayUploads();
        } catch (error) {
            console.error("Failed to move post:", error);
        }
    };

    // Gets all uploads from a given user
    const displayUploads = async (isSearching = false) => {
        try {

            if (!userIdToShow) {
                setError("No user found.");
                return;
            }

            // Gets user's folders from db
            const unsortedFolders = await getFoldersByUserDirectory(userIdToShow, auth.currentUser?.uid, directory);

            const userFolders = [...unsortedFolders].sort((a, b) => {
                return (a.name || "").localeCompare(b.name || "");
            });
            
            // Gets uploads from db, then gets image URLs and metadata from storage and adds it to the upload data
            let userUploads;
            if (isSearching) {
                userUploads = await getUserUploadsBySearchTags(userIdToShow, search, directory);
            }
            else {
                userUploads = await getUploadsByUser(userIdToShow, directory);
            }
            if (userUploads.length === 0 && isSearching) {
                setError("No uploads found.");
                displayUploads(false);
                setLoading(false);
                return;
            }
            const uploadsWithUrls = await Promise.all(
                userUploads.map(async (upload) => {
                    const imageRef = ref(storage, `images/${userIdToShow}/${upload.filename}`);
                    const url = await getDownloadURL(imageRef);
                    const metadata = await fetchMetadata(upload.filename);

                    const processedUpload = { ...upload, url, metadata };
                    if (upload.uploadTime?.toDate) {
                        processedUpload.uploadTime = upload.uploadTime.toDate().toLocaleString();
                    }
                    return processedUpload;
                })
            );

            // Sort uploads by selected sorting method
            const sortedUploads = [...uploadsWithUrls].sort((a, b) => {
            if (sortBy === "title-asc") {
                return (a.title || "").localeCompare(b.title || "");
            }

            if (sortBy === "title-desc") {
                return (b.title || "").localeCompare(a.title || "");
            }

            if (sortBy === "size-asc") {
                return (a.metadata.size) - (b.metadata.size)
            }
                
            if (sortBy === "size-desc") {
                return (b.metadata.size) - (a.metadata.size)
            }

            const timeA = a.uploadTime?.toDate 
                ? a.uploadTime.toDate().getTime() 
                : new Date(a.uploadTime).getTime();

            const timeB = b.uploadTime?.toDate
                ? b.uploadTime.toDate().getTime()
                : new Date(b.uploadTime).getTime();

            return sortBy === "date-asc" ? timeA - timeB : timeB - timeA;
            });
        
            setFolders(userFolders);
            setUploads(sortedUploads);
            
        } catch (err) {
            console.error(err);
            setError("Failed to load uploads.");
        } finally {
            setLoading(false);
        }
    }

    const handleChangeFolder = async (postId, folderId) => {
        try {
            await updateUploadFolder(postId, folderId);
            await displayUploads();
        } catch (error) {
            console.error("Failed to change folder: ", error);
        }
    };

    const handleFolderOpen = (folder) => {
        setDirectory(folder.id);
        setFolderName(folder.name);
    };

    const handleCreateNew = (type) => {
        console.log(type.type);
        setCreateType(type.type);
    };

    const handleFolderCreated = () => {
        setCreateType(null);
        displayUploads();
    };

    const handleOpenEditFolder = (folder) => {
        setEditFolder(folder);
        setEditingFolder(true);
        console.log("Edit folder: ", folder);
        console.log(editingFolder);
    }

    // Loads display automatically, as well as when the user or folder changes
    useEffect(() => {
        if (userIdToShow) {
            displayUploads();
        }
    }, [userIdToShow, directory, sortBy]);
    useEffect(() => {
        const loadData = async () => {
            const allfolders = await getFoldersByUserDirectory(userIdToShow, "root");
            setAllFolders(allfolders);
            console.log("Setting allfolders");
        }
        loadData();
    }, [userIdToShow]);

    return (<>
        <main>
            <h2>Current folder: {directory === "root" ? "Home"  : `${folderName}`}</h2>

            {loading && <p>Loading...</p>}
            {error && <p>{error}</p>}
            <div className="search-controls">
                <input 
                    type="text"
                    placeholder="Enter Search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}>
                </input>
                <button onClick={handleSearch} disabled={loading}>Search</button>
            
                <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                    <option value="date-desc">Newest first</option>
                    <option value="date-asc">Oldest first</option>
                    <option value="title-asc">Title A-Z</option>
                    <option value="title-desc">Title Z-A</option>
                </select>
            </div>
            {error && <p>{error}</p>}

            <div className="folders-container">
                { directory !== "root" && (<FolderCard folder={{ id:"root", name:"Main", icon:"Home"}} onOpen={handleFolderOpen} onDropPost={handleDropPostToFolder} key="returntoroot"/>)}
                {folders.length > 0 && (
                    folders.map((folder) => (
                        <FolderCard
                        folder={folder}
                        onOpen={handleFolderOpen}
                        onEdit={handleOpenEditFolder}
                        canEdit={canEdit}
                        onDropPost={handleDropPostToFolder}
                        key={folder.id} />
                )))}
                { userIdToShow === auth.currentUser?.uid && directory === "root" && (<FolderCard folder = {{id:"folder", name:"New Folder", type: "folder",  icon:"New"}} onOpen={handleCreateNew} key="createnew"/>)}
            </div>

            <div className="uploads-container">
                {uploads.map((upload) => (
                    <PostCard post={upload} selectPost={setSelectedPost} userId={auth.currentUser?.id} key={upload.id} />
                ))}
            </div>

            {/* Modal displays */}
            <PostDisplay
            post={selectedPost}
            onClose={() => setSelectedPost(null)}
            currentUserId={auth.currentUser?.uid}
            folderName={selectedPost?.folderId === "root" ? "Root" : selectedPost?.folderId}
            folders={allFolders}
            onChangeFolder={handleChangeFolder}
            onDelete={displayUploads}
            />
            <CreateNew
            user={userIdToShow}
            type={createType}
            onClose={() => setCreateType(null)}
            onCreate={handleFolderCreated}
            />
            <FolderEdit
            user={userIdToShow}
            editing={editingFolder}
            folder={editFolder}
            onFinish={() => displayUploads()}
            onClose={() => setEditingFolder(false)}
            />
        </main>
    </>);
};

export default FileDisplay;