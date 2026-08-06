import { useState } from 'react';
import { storage, auth } from '../db/firebase-config'
import { ref, getDownloadURL } from 'firebase/storage'
import { getUpload } from '../db/database-functions.jsx'
import '../styles/App.css'

const FileSearch = (onSearch) => {

    const [imageTitle, setImageTitle] = useState('bce310cc-8b8d-4fde-9275-e7766bc6b0fc')

    //Testing database read. Finds upload object by ID and displays poster email + image
    const testPostDisplay = async () => {
        try {
            console.log("imageTitle: ",imageTitle)
            const data = await getUpload(imageTitle);
            console.log("Data:", data);
            console.log("filename exists");
            const filename = data.filename;
            const imageRef = ref(storage, `images/${auth.currentUser.uid}/${filename}`);
            const url = await getDownloadURL(imageRef);
            console.log("URL: ", url);

            const userSection = document.getElementById("user-section");
            userSection.innerHTML = "<div>" + data.user + "</div> <img src='" + url + "' width='300px' />";
        } catch (err) {
            console.error("Error fetching upload:", err);
        }
    };

    return (<>
        <h2>Use image ID to find specific images</h2>
        <input
            type="text"
            value={imageTitle}
            onChange={(e) => setImageTitle(e.target.value)}
            placeholder = "Enter Image ID"
        />
        <button onClick={() => testPostDisplay()} className="view-images">Try it!</button>
        <div id="user-section"></div>
    </>)
}

export default FileSearch;