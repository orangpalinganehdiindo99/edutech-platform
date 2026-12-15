import { db } from "./firebase.js";
import {
  collection, addDoc, getDocs, serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

export async function addSubject(uid, name, targetHours) {
  return addDoc(collection(db, "users", uid, "subjects"), {
    name, targetHours, createdAt: serverTimestamp()
  });
}

export async function addSession(uid, subjectId, minutes, score) {
  return addDoc(collection(db, "users", uid, "progress"), {
    subjectId, minutes, score, date: new Date().toISOString(),
    createdAt: serverTimestamp()
  });
}

export async function loadAll(uid) {
  const [s, p] = await Promise.all([
    getDocs(collection(db, "users", uid, "subjects")),
    getDocs(collection(db, "users", uid, "progress"))
  ]);
  return {
    subjects: s.docs.map(d => ({ id: d.id, ...d.data() })),
    sessions: p.docs.map(d => ({ id: d.id, ...d.data() }))
  };
}