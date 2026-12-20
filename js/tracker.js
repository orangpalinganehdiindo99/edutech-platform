import { db } from "./firebase.js";
import {
  collection, addDoc, getDocs, updateDoc, doc, serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

export async function addSubject(uid, name, targetHours, level = "Umum", source = "buatan sendiri") {
  return addDoc(collection(db, "users", uid, "subjects"), {
    name, targetHours, level, source, createdAt: serverTimestamp()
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

export async function addQuestion(uid, q) {
  return addDoc(collection(db, "users", uid, "questions"), {
    source: "buatan sendiri", explanation: "", solution: "",
    ...q, createdAt: serverTimestamp()
  });
}

export async function saveQuizResult(uid, r) {
  return addDoc(collection(db, "users", uid, "quizzes"), {
    ...r, date: new Date().toISOString(), createdAt: serverTimestamp()
  });
}

export async function loadAll(uid) {
  const get = (name) => getDocs(collection(db, "users", uid, name));
  const [s, p, t, q, z] = await Promise.all([
    get("subjects"), get("progress"), get("topics"), get("questions"), get("quizzes")
  ]);
  const rows = (snap) => snap.docs.map(d => ({ id: d.id, ...d.data() }));
  return {
    subjects: rows(s), sessions: rows(p), topics: rows(t),
    questions: rows(q), quizzes: rows(z)
  };
}