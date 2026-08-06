import { useState } from "react";
import { storage, auth } from "../db/firebase-config";
import { ref, deleteObject } from "firebase/storage";
import { deleteFromDatabase } from "../db/database-functions";
import "../styles/App.css";

const FileDelete = ({ fileName, onDeleteSuccess }) => {
  //State variables
  const [deleting, setDeleting] = useState(false);
  if (auth.currentUser) {
    const uid = auth.currentUser.uid;
  }

  const handleDelete = async () => {
    const imageRef = ref(storage, `images/${auth.currentUser.uid}/${fileName}`);

    setDeleting(true);

    try {
      await deleteObject(imageRef);
      await deleteFromDatabase(fileName, auth.currentUser.uid);

      console.log("File successfully deleted");
      onDeleteSuccess();
    } catch (error) {
      console.error("Deletion failed:", error);
    }

    setDeleting(false);
  };

  return (
    <>
      <button onClick={handleDelete} disabled={deleting} title="Delete image permanantly.">
        {deleting ? "Deleting..." : "Delete Image"}
      </button>
    </>
  );
};

export default FileDelete;
