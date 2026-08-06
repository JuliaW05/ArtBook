import { useState } from "react";
import { getStorage, ref, getMetadata } from "firebase/storage";
import {auth} from "../db/firebase-config";

export const fetchMetadata = async (imageTitle) => {
  const storage = getStorage();
  if (!auth.currentUser) {
  console.error("User not authenticated yet");
  return null;
}
  const storageRef = ref(
    storage,
    `images/${auth.currentUser.uid}/${imageTitle}`
  );

  try {
    const meta = await getMetadata(storageRef);
    return meta;
  } catch (error) {
    console.error(error);
    return null;
  }
};