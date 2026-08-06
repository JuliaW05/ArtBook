import { useState } from "react";
import { storage, auth } from "../db/firebase-config";
import { ref, getDownloadURL } from "firebase/storage";
import "../styles/App.css";
import {

    getUploadsBySearchTags,
    getUserByUsername,

} from '../db/database-functions.jsx';
import PostDisplay from "./PostDisplay.jsx";
import PostCard from './PostCard.jsx';
import UserCard from "./UserCard.jsx";


const ExploreDisplay =  () => {
    
    const userIdToShow = auth.currentUser?.uid;

    const [search, setSearch]  = useState("");
    const [loading, setLoading] = useState(false);
    const [uploads, setUploads] = useState([]);
    const [error, setError] = useState("");
    const [selectedPost, setSelectedPost] = useState(null);
    const [sortBy, setSortBy] = useState("date-desc");
    const [searchType, setSearchType] = useState("tags");
    const [users, setUsers] = useState([]);
    
    const handleSearch =  async() => {
        try {
            setError("");
            setLoading(true);

            if (!search) {
                setError("Enter a search.");
                setLoading(false);
                return;
            }
            displayUploads();

        } catch (error) {
            console.error("Error handleSearch: ", error);

        }
    }

    const displayUploads = async () => {
        
        if(searchType == "tags") {
        try {
            setLoading(true);
            setError("");

            if (!userIdToShow) {
                setError("No user found.");
                return;
            }

            console.log("Beginning getUploadsBySearchTags");
            const uploads = await getUploadsBySearchTags(userIdToShow, search);
            console.log("Uploads array: ", uploads);
            const uploadsWithUrls = await Promise.all(
                uploads.map(async (upload) => {
                    const imageRef = ref(storage, `images/${upload.userId}/${upload.filename}`);
                    const url = await getDownloadURL(imageRef);

                    const processedUpload = { ...upload, url };
                    if (upload.uploadTime?.toDate) {
                        // Changes timestamp data to readable string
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

            const timeA = a.uploadTime?.toDate 
                ? a.uploadTime.toDate().getTime() 
                : new Date(a.uploadTime).getTime();

            const timeB = b.uploadTime?.toDate
                ? b.uploadTime.toDate().getTime()
                : new Date(b.uploadTime).getTime();

            return sortBy === "date-asc" ? timeA - timeB : timeB - timeA;
            });
            
            setUploads(sortedUploads);
            
        } catch (err) {
            console.error(err);
            setError("Failed to load uploads. Try adjusting your search.");
        } finally {
            setLoading(false);
        }
        }

        if (searchType == "users") {
            try {
                setLoading(true);
                setError("");

                if (!userIdToShow) {
                    setError("No user found.");
                    return;
                }

                const user = await getUserByUsername(search);
                console.log("Full user object:", user);
                console.log("Original pfp value:", user?.pfp);

                if (!user) {
                    setUsers([]);
                    setUploads([]);
                    setError("No users found.");
                    return;
                }

                
                const fixedPfp = (user.pfp || "profile.jpg").replace(".jpeg", ".jpg");
                const pfpPath = `profiles/${fixedPfp}`;

                console.log("Trying fixed profile path:", pfpPath);

                const pfpRef = ref(storage, pfpPath);
                const pfpUrl = await getDownloadURL(pfpRef);

                const processedUser = {
                    ...user,
                    url: pfpUrl,
                };

                setUsers([processedUser]);
                setUploads([]);

            } catch (err) {
                console.error("User search error: ", err);
                setError(err.message);
            } finally {
                setLoading(false);
            }
        }
                    
        }
    

    return (<>
        <main>
            <div className="search-controls">
            <input
            type="text"
            placeholder="Enter Search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            />

            <button onClick={handleSearch} disabled={loading}>
            {loading ? "Searching..." : "Search"}
            </button>

            <select value={searchType} onChange={(e) => setSearchType(e.target.value)}>
                <option value="tags">Tags</option>
                <option value="users">Users</option>
            </select> 
            </div>

            {loading && <p>Loading...</p>}
            {error && <p>{error}</p>}
        
            
            {/* Container for searched uploads */}
            <div className="uploads-container">
                {uploads.map((upload) => (
                    <PostCard post={upload} selectPost={setSelectedPost} key={upload.id} />
                ))}
            
                {users.map((user) => (
                    <UserCard user={user} key={user.uid} />
                ))}
            </div>

            <PostDisplay
            post={selectedPost}
            onClose={() => setSelectedPost(null)}
            currentUserId={auth.currentUser?.uid}
            folderName={selectedPost?.folderId === "root" ? "Root" : selectedPost?.folderId}
            folders={[]}
            onDelete={displayUploads}
            />
        </main>
    </>)
}

export default ExploreDisplay;