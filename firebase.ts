import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore, doc, getDocFromServer } from "firebase/firestore";
// This file will be populated once the user confirms Firebase setup
// For now, I'll create a placeholder that imports from the config file that will be generated
import firebaseConfig from "../../firebase-applet-config.json";

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

async function testConnection() {
  try {
    const user = auth.currentUser;
    console.log("Firebase Connection Test - Auth State:", user ? { uid: user.uid, email: user.email } : "Not Signed In");
    await getDocFromServer(doc(db, "test", "connection"));
    console.log("Firebase Connection Test - SUCCESS");
  } catch (error) {
    console.warn("Firebase Connection Test - FAILED", error);
    if (error instanceof Error && error.message.includes("the client is offline")) {
      console.error("Please check your Firebase configuration.");
    }
  }
}
testConnection();
