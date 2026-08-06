import { storage, db, auth } from "./firebase-config";
import { createUserWithEmailAndPassword } from "firebase/auth";
import {
  connectStorageEmulator,
  getDownloadURL,
  ref,
  uploadBytes,
} from "firebase/storage";
import {
  doc,
  getDoc,
  getDocs,
  setDoc,
  collection,
  query,
  where,
  deleteDoc,
  serverTimestamp,
  updateDoc,
  arrayUnion,
} from "firebase/firestore";

import { useNavigate } from "react-router-dom";

const getUserByUsername = async (username) => {
  try {
    const usersRef = collection(db, "users");
    const q = query(usersRef, where("username", "==", username));
    const foundUser = await getDocs(q);

    if (foundUser.empty) return null;

    const userDoc = foundUser.docs[0];
    return {
      uid: userDoc.id,
      username: userDoc.data().username,
      pfp: userDoc.data().pfp,
    };
  } catch (error) {
    console.error("Error fetching user by username: ", error);
    return null;
  }
};

const createNewUser = async (auth, username, email, password) => {
  try {
    await createUserWithEmailAndPassword(auth, email, password).then(
      (userCredential) => {
        const user = userCredential.user.uid;

        const userRef = doc(db, "users", user);
        const data = {
          username: `${username}`,
          pfp: "profile.jpg",
        };

        setDoc(userRef, data);
      },
    );
  } catch (error) {
    console.error("Error creating new user: ", error);
  }
};
const getPfpById = async (userId) => {
  try {
    const imageRef = ref(storage, `profiles/${userId}.jpg`);
    const url = await getDownloadURL(imageRef);

    console.log("Pfp url: ", url);
    return url;
  } catch (error) {
    console.error("Error fetching user by username: ", error);
    return null;
  }
};

/************************************** UPLOADS **************************************/

const getUpload = async (uploadId) => {
  console.log("getUpload input: ", uploadId);
  const docRef = doc(db, "uploads", uploadId);
  const docSnap = await getDoc(docRef);
  const data = docSnap.data();
  console.log("getUpload data: ", data);
  return data;
};

const getUploadsByUser = async (userId, directory) => {
  if (!userId) {
    console.error("getUserUploads: userId cannot be empty.");
    return [];
  }

  if (!directory) {
    directory = "root";
  }

  try {
    const uploadsRef = collection(db, "uploads");
    const q = await getDocs(
      query(
        uploadsRef,
        where("userId", "==", userId),
        where("folderId", "==", directory),
      ),
    );

    const results = q.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    console.log(`Found ${results.length} uploads`);
    return results;
  } catch (error) {
    console.error("Error fetching user uploads:", error);
    return []; // Return an empty array on error
  }
};

const getUserUploadByFilename = async (userId, filename) => {
  if (!userId) {
    console.error("getUserUploadByFilename: userId cannot be empty.");
    return [];
  }

  if (!filename) {
    console.error("getUserUploadByFilename: filename cannot be empty");
    return [];
  }

  try {
    const uploadsRef = collection(db, "uploads");
    const q = await getDocs(
      query(
        uploadsRef,
        where("userId", "==", userId),
        where("filename", "==", filename),
      ),
    );

    if (q) {
      const results = q.docs.map((doc) => ({
        id: doc.id,
        filename: doc.data().filename,
        user: doc.data().user,
        userId: doc.data().userId,
        title: doc.data().title,
        tags: doc.data().tags,
        uploadTime: doc.data().uploadTime,
      }));

      console.log(`Upload with filename ${filename} found: ${results}`);
      return results;
    } else {
      console.log(`No uploads with filanem ${filename} found.`);
      return [];
    }
  } catch (error) {
    console.error("Error fetching upload by filename:", error);
    return []; // Return an empty array on error
  }
};

const getUploadsBySearchTags = async (userId, search) => {
  // TODO: make this function
  const tagRef = doc(db, "tags", search);
  const foundTag = await getDoc(tagRef);
  console.log("foundTag: ", foundTag);

  if (foundTag.empty) return [];

  const uploadIds = foundTag.data().uploads;
  console.log("uploadIds: ", uploadIds);

  const uploads = await Promise.all(
    uploadIds.map(async (uploadId) => {
      const uploadRef = doc(db, "uploads", uploadId);
      const foundUpload = await getDoc(uploadRef);

      if (!foundUpload.exists()) return null;

      const uploadData = foundUpload.data();

      if (uploadData.folderId !== "root") {
        const folderRef = doc(db, "folders", uploadData.folderId);
        const folderSnap = await getDoc(folderRef);

        if (!folderSnap.exists()) return null;

        const folderData = folderSnap.data();
        if (folderData.privacy === "private" && folderData.userId !== userId)
          return null;
      }
      return {
        id: foundUpload.id,
        ...foundUpload.data(),
      };
    }),
  );

  return uploads.filter(Boolean);
};
//WIP - Modify display to account for user information but use search input as well
const getUserUploadsBySearchTags = async (userId, search, directory) => {
  if (!userId) {
    console.error("getUserUploads: userId cannot be empty.");
    return [];
  }

  if (!directory) {
    directory = "root";
  }

  const tagRef = doc(db, "tags", search);
  const foundTag = await getDoc(tagRef);
  console.log("foundTag: ", foundTag);

  if (!foundTag.exists()) return [];

  const uploadIds = foundTag.data().uploads;
  console.log("uploadIds: ", uploadIds);

  const uploads = await Promise.all(
    uploadIds.map(async (uploadId) => {
      const uploadRef = doc(db, "uploads", uploadId);
      const foundUpload = await getDoc(uploadRef);

      if (!foundUpload.exists()) return null;

      const uploadData = foundUpload.data();
      if (uploadData.userId !== userId) return null;
      if (uploadData.folderId !== directory) return null;

      return {
        id: foundUpload.id,
        ...foundUpload.data(),
      };
    }),
  );

  return uploads.filter(Boolean);
};

const uploadToDatabase = async (
  id,
  filename,
  userId,
  user,
  title,
  folder,
  tags,
) => {
  const docRef = doc(db, "uploads", id);
  const data = {
    filename: `${filename}`,
    userId: `${userId}`,
    user: `${user}`,
    title: `${title}`,
    folderId: `${folder}`,
    tags: tags,
    uploadTime: serverTimestamp(),
  };
  setDoc(docRef, data);
};

const deleteFromDatabase = async (filename, userId) => {
  try {
    const uploadsRef = collection(db, "uploads");
    const q = await getDocs(
      query(uploadsRef, where("filename", "==", filename)),
    );

    q.forEach(async (document) => {
      await deleteDoc(document.ref);
    });

    console.log("Database record deleted successfully");
  } catch (error) {
    console.error("Error deleting from database:", error);
  }
};

const updateUploadFolder = async (uploadId, folderId) => {
  try {
    const uploadRef = doc(db, "uploads", uploadId);
    await updateDoc(uploadRef, {
      folderId: folderId,
    });
  } catch (error) {
    console.error("Error updating upload folder: ", error);
  }
};

const removeUploadsFromFolder = async (folderId, newFolderId) => {
  try {
    const uploadsRef = collection(db, "uploads");
    const q = await getDocs(
      query(uploadsRef, where("folderId", "==", folderId)),
    );

    q.forEach(async (document) => {
      await updateDoc(document.ref, {
        folderId: newFolderId,
      });
    });
  } catch (error) {
    console.error("Error removing uploads from folder: ", error);
  }
};

/*************************************** FOLDERS ***************************************/

const getFolder = async (folderId) => {
  try {
    if (!folderId) return null;

    const folderRef = doc(db, "folders", folderId);
    const foundFolder = await getDoc(folderRef);

    if (!foundFolder.exists()) {
      return {
        id: folderId,
        name: "Home",
      };
    }

    return {
      id: folderId,
      ...foundFolder.data(),
    };
  } catch (error) {
    console.error("Error getting folder:", error);
    return null;
  }
};

const getFoldersByUserDirectory = async (userId, currUser, directory) => {
  if (!userId) {
    console.error("getFoldersByUserDirectory: userId cannot be empty.");
    return [];
  }

  if (!directory) {
    directory = "root";
  }

  try {
    const foldersRef = collection(db, "folders");

    let q = await getDocs(
      query(
        foldersRef,
        where("userId", "==", userId),
        where("parentId", "==", directory),
        where("privacy", "==", "public")
      ),
    );

    if (userId == currUser) {
    q = await getDocs(
      query(
        foldersRef,
        where("userId", "==", userId),
        where("parentId", "==", directory),
      ),
    );
  }

    const results = q.docs.map((doc) => (
      {
      id: doc.id,
      name: doc.data().name,
      parentId: doc.data().parentId,
      privacy: doc.data().privacy,
      userId: doc.data().userId,
      icon: doc.data().icon,
    }));

    console.log(`Found ${results.length} folders`);
    return results;
  } catch (error) {
    console.error("Error fetching folders in directory:", error);
    return [];
  }
};

const uploadFolderToDatabase = async (
  id,
  name,
  privacy,
  userId,
  parentId,
  icon,
) => {
  const docRef = doc(db, "folders", id);
  const data = {
    name: `${name}`,
    userId: `${userId}`,
    parentId: `${parentId}`,
    privacy: `${privacy}`,
    icon: `${icon}`,
  };
  setDoc(docRef, data);
};

const updateFolder = async (folderId, icon, name, privacy) => {
  try {
    const folderRef = doc(db, "folders", folderId);
    await updateDoc(folderRef, {
      icon: icon,
    });
    if (name) {
      await updateDoc(folderRef, {
        name: name,
      });
    }
    if (privacy) {
      await updateDoc(folderRef, {
        privacy: privacy,
      });
    }
  } catch (error) {
    console.error("Error updating folder icon: ", error);
  }
};

const deleteFolderFromDatabase = async (folderId) => {
  try {
    const folderRef = doc(db, "folders", folderId);
    await deleteDoc(folderRef);
  } catch (error) {
    console.error("Error deleting folder: ", error);
  }
};

/**************************************** TAGS ****************************************/

/* Uploads photos to tags in firebase
   This folder holds photos from every user that has that tag
   It adds to the array*/
const uploadTagsToDatabase = async (tag, uploadID) => {
  try {
    const docRef = doc(db, "tags", tag);

    await setDoc(docRef, { uploads: arrayUnion(uploadID) }, { merge: true });
  } catch (error) {
    console.error("Error updating upload tags: ", error);
  }
};

const updateUploadTags = async (uploadId, newTags) => {
  try {
    const uploadRef = doc(db, "uploads", uploadId);
    const uploadSnap = await getDoc(uploadRef);
    const previousTags = Array.isArray(uploadSnap.data()?.tags)
      ? uploadSnap.data().tags
      : [];
    const nextTags = Array.isArray(newTags) ? newTags : [];

    await updateDoc(uploadRef, { tags: nextTags });

    const removedTags = previousTags.filter((tag) => !nextTags.includes(tag));
    const addedTags = nextTags.filter((tag) => !previousTags.includes(tag));

    for (const tag of removedTags) {
      const tagRef = doc(db, "tags", tag);
      const tagSnap = await getDoc(tagRef);
      const uploads = Array.isArray(tagSnap.data()?.uploads)
        ? tagSnap.data().uploads
        : [];
      const filtered = uploads.filter((id) => id !== uploadId);
      await setDoc(tagRef, { uploads: filtered }, { merge: true });
    }

    for (const tag of addedTags) {
      const tagRef = doc(db, "tags", tag);
      const tagSnap = await getDoc(tagRef);
      const uploads = Array.isArray(tagSnap.data()?.uploads)
        ? tagSnap.data().uploads
        : [];
      const updated = uploads.includes(uploadId)
        ? uploads
        : [...uploads, uploadId];
      await setDoc(tagRef, { uploads: updated }, { merge: true });
    }
  } catch (error) {
    console.error("Error updating upload tags:", error);
  }
};

/**************************************** PROFILE ****************************************/

const uploadProfilePicture = async (croppedPicture, userId) => {
  const imageRef = ref(storage, `profiles/${userId}.jpg`);
  await uploadBytes(imageRef, croppedPicture);

  const profileRef = doc(db, "users", userId);
  // const uploadSnap = await getDoc(profileRef);
  await updateDoc(profileRef, { pfp: `${userId}.jpg` });

  const profileURL = await getDownloadURL(imageRef);
  return profileURL;
};

const uploadBio = async (bio, userId) => {
  try {
    const bioRef = doc(db, "users", userId);
    await updateDoc(bioRef, { bio: `${bio}` }, { merge: true });
  } catch (error) {
    console.error("Error updating bio: ", error);
  }
};

const getBioById = async (userId) => {
  try {
    const bioRef = doc(db, "users", userId);
    const bioSnap = await getDoc(bioRef);
    const bio = bioSnap.data().bio;
    return bio;
  } catch (error) {
    console.error("Error fetching bio: ", error);
    return null;
  }
};

const uploadUsername = async (newUsername, userId) => {
  try {
    const usernameRef = doc(db, "users", userId);
    await updateDoc(usernameRef, { username: `${newUsername}` });
  } catch (error) {
    console.error("Error updating username: ", error);
  }
};

const getUsernameById = async (userId) => {
  try {
    const usernameRef = doc(db, "users", userId);
    const usernameSnap = await getDoc(usernameRef);
    const username = usernameSnap.data().username;
    return username;
  } catch (error) {
    console.error("Error fetching username: ", error);
    return null;
  }
};

const usernameAvailability = async (newUsername, currentUserId) => {
  const usernameRef = collection(db, "users");
  const q = query(usernameRef, where("username", "==", newUsername));
  const querySnap = await getDocs(q);
  if (querySnap.empty) return true;

  const takenBySomeoneElse = querySnap.docs.some(
    (doc) => doc.id !== currentUserId,
  );
  return !takenBySomeoneElse;
};

const getSocialsById = async (userId) => {
  try {
    const socialsRef = doc(db, "users", userId);
    const socialsSnap = await getDoc(socialsRef);

    if (socialsSnap.exists()) {
      const socials = socialsSnap.data().socials;
      return socials;
    }

    return { instagram: "", x: "" };
  } catch (error) {
    console.error("Error fetching socials: ", error);
    return { instagram: "", x: "" };
  }
};

const uploadSocials = async (socials, userId) => {
  try {
    const socialsRef = doc(db, "users", userId);
    await setDoc(socialsRef, { socials }, { merge: true });
  } catch (error) {
    console.error("Error updating socials: ", error);
  }
};

/**************************************** PFP Cropper ****************************************/

const getCroppedImg = async (imageSrc, pixelCrop) => {
  const image = new Image();
  image.src = imageSrc;
  await new Promise((resolve) => (image.onload = resolve));

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  canvas.width = pixelCrop.width;
  canvas.height = pixelCrop.height;

  ctx.drawImage(
    image,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    0,
    0,
    pixelCrop.width,
    pixelCrop.height,
  );

  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      resolve(blob);
    }, "image/jpeg");
  });
};

export {
  getUserByUsername,
  createNewUser,
  getPfpById,
  getUpload,
  getUploadsByUser,
  getUserUploadByFilename,
  getUploadsBySearchTags,
  getUserUploadsBySearchTags,
  uploadToDatabase,
  deleteFromDatabase,
  removeUploadsFromFolder,
  updateUploadFolder,
  getFolder,
  getFoldersByUserDirectory,
  uploadFolderToDatabase,
  updateFolder,
  deleteFolderFromDatabase,
  uploadTagsToDatabase,
  updateUploadTags,
  uploadProfilePicture,
  uploadBio,
  getBioById,
  getUsernameById,
  uploadUsername,
  usernameAvailability,
  getSocialsById,
  uploadSocials,
  getCroppedImg,
};
