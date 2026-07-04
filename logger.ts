import { collection, addDoc, serverTimestamp, query, orderBy, limit, getDocs } from "firebase/firestore";
import { db } from "./firebase";

export enum LogType {
  AUTH = "AUTH",
  FILE = "FILE",
  DB = "DB",
  SYSTEM = "SYSTEM",
  ADMIN = "ADMIN",
  ERROR = "ERROR"
}

export interface SystemLog {
  id?: string;
  type: LogType;
  message: string;
  timestamp: any;
  user?: string;
}

export async function logActivity(type: LogType, message: string, user?: string) {
  try {
    await addDoc(collection(db, "logs"), {
      type,
      message,
      user: user || "system",
      timestamp: serverTimestamp()
    });
  } catch (err) {
    console.error("Failed to log activity:", err);
  }
}

export async function getRecentLogs(count = 20) {
  try {
    const q = query(collection(db, "logs"), orderBy("timestamp", "desc"), limit(count));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }) as SystemLog);
  } catch (err) {
    console.error("Error fetching logs:", err);
    return [];
  }
}
