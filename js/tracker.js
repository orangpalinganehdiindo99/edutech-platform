import { db } from "./firebase.js";
import {
  collection, addDoc, getDocs, updateDoc, doc, serverTimestamp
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

export async function addTopic(uid, subjectId, name) {
  return addDoc(collection(db, "users", uid, "topics"), {
    subjectId, name, status: "belum", createdAt: serverTimestamp()
  });
}

export async function setTopicStatus(uid, topicId, status) {
  return updateDoc(doc(db, "users", uid, "topics", topicId), { status });
}

export async function loadAll(uid) {
  const [s, p, t] = await Promise.all([
    getDocs(collection(db, "users", uid, "subjects")),
    getDocs(collection(db, "users", uid, "progress")),
    getDocs(collection(db, "users", uid, "topics"))
  ]);
  return {
    subjects: s.docs.map(d => ({ id: d.id, ...d.data() })),
    sessions: p.docs.map(d => ({ id: d.id, ...d.data() })),
    topics: t.docs.map(d => ({ id: d.id, ...d.data() }))
  };
}