import React, { useState, useEffect } from "react";
import { db } from "./FirebaseConfig";
import {
  collection,
  addDoc,
  deleteDoc,
  onSnapshot,
  doc,
} from "firebase/firestore";

export default function App() {
  const [notes, setNotes] = useState([]);
  const [input, setInput] = useState("");
  const [time, setTime] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [reminders, setReminders] = useState([]);
  const [reminderText, setReminderText] = useState("");
  const [reminderTime, setReminderTime] = useState("");
  const [focusMode, setFocusMode] = useState(false);
  const [quote, setQuote] = useState("");

  const motivationalQuotes = [
    "Push yourself because no one else is going to do it for you.",
    "Success doesn’t come from what you do occasionally, it comes from what you do consistently.",
    "Discipline beats motivation.",
    "Dream it. Wish it. Do it.",
    "You don’t have to be great to start, but you have to start to be great.",
    "Don’t let distractions steal your future.",
    "Study hard now, shine later ✨",
  ];

  // Live sync Firebase
  useEffect(() => {
    const unsubNotes = onSnapshot(collection(db, "notes"), (snap) => {
      setNotes(snap.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
    });
    const unsubRem = onSnapshot(collection(db, "reminders"), (snap) => {
      setReminders(snap.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
    });
    return () => {
      unsubNotes();
      unsubRem();
    };
  }, []);

  // Timer
  useEffect(() => {
    let interval;
    if (isRunning) interval = setInterval(() => setTime((t) => t + 1), 1000);
    return () => clearInterval(interval);
  }, [isRunning]);

  const formatTime = (s) =>
    `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(
      2,
      "0"
    )}`;

  // Notes
  const addNote = async () => {
    if (input.trim()) {
      await addDoc(collection(db, "notes"), { text: input });
      setInput("");
    }
  };
  const deleteNote = async (id) => await deleteDoc(doc(db, "notes", id));

  // Reminders
  const addReminder = async () => {
    if (reminderText && reminderTime) {
      await addDoc(collection(db, "reminders"), {
        text: reminderText,
        time: reminderTime,
      });
      setReminderText("");
      setReminderTime("");
    }
  };
  const deleteReminder = async (id) => await deleteDoc(doc(db, "reminders", id));

  // Check reminders
  useEffect(() => {
    const checkReminders = setInterval(() => {
      const now = new Date();
      const currentTime = `${String(now.getHours()).padStart(
        2,
        "0"
      )}:${String(now.getMinutes()).padStart(2, "0")}`;
      reminders.forEach((r) => {
        if (r.time === currentTime) {
          alert(`Reminder: ${r.text}`);
          const audio = new Audio("/sounds/ding.mp3");
          audio.play();
        }
      });
    }, 10000);
    return () => clearInterval(checkReminders);
  }, [reminders]);

  // Focus Mode
  const toggleFocus = () => {
    if (!focusMode) {
      setQuote(motivationalQuotes[Math.floor(Math.random() * motivationalQuotes.length)]);
      setIsRunning(true); // auto start timer
      alert("Focus Mode ON — distractions blocked!");
    } else {
      setIsRunning(false);
      alert("Focus Mode OFF — you can relax a bit now 😊");
    }
    setFocusMode(!focusMode);
  };

  // 🧠 Block distracting sites while focus mode is ON
useEffect(() => {
  const handleClick = (e) => {
    if (isFocusMode) {
      const target = e.target.closest("a");
      if (target) {
        const url = target.href || "";
        const blockedSites = ["youtube.com", "instagram.com", "facebook.com", "twitter.com", "tlauncher.org"];
        if (blockedSites.some((site) => url.includes(site))) {
          e.preventDefault();
          alert("🚫 Focus Mode is ON — Stay focused!");
        }
      }
    }
  };

  document.addEventListener("click", handleClick);
  return () => document.removeEventListener("click", handleClick);
}, [focusMode]);


  return (
    <div
      style={{
        padding: 30,
        fontFamily: "Poppins, sans-serif",
        textAlign: "center",
        background: focusMode ? "#101820" : "#fafafa",
        color: focusMode ? "#fff" : "#000",
        minHeight: "100vh",
        transition: "0.5s",
      }}
    >
      <h1>NEETBOT 🧠</h1>

      {/* Focus Mode */}
      <button
        onClick={toggleFocus}
        style={{
          padding: 10,
          marginBottom: 20,
          borderRadius: 10,
          background: focusMode ? "#ff4b5c" : "#28a745",
          color: "white",
          border: "none",
          cursor: "pointer",
        }}
      >
        {focusMode ? "Exit Focus Mode" : "Enter Focus Mode"}
      </button>
      {focusMode && (
        <h2 style={{ marginBottom: 40, fontStyle: "italic" }}>{quote}</h2>
      )}

      {/* Notes */}
      <section style={{ marginBottom: 40 }}>
        <h2>Notes</h2>
        <input
          disabled={focusMode}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Write a note..."
          style={{ padding: 8 }}
        />
        <button
          disabled={focusMode}
          onClick={addNote}
          style={{ marginLeft: 10, padding: 8 }}
        >
          Add
        </button>
        <ul style={{ listStyle: "none", padding: 0 }}>
        {notes.map((n) => (
  <li key={n.id}>
    {n.text.startsWith("http") ? (
      <a href={n.text} target="_blank" rel="noopener noreferrer">
        {n.text}
      </a>
    ) : (
      n.text
    )}
    <button onClick={() => deleteNote(n.id)}>❌</button>
  </li>
))}

        </ul>
      </section>

      {/* Timer */}
      <section style={{ marginBottom: 40 }}>
        <h2>Study Timer ⏱️</h2>
        <h3>{formatTime(time)}</h3>
        {!focusMode && (
          <>
            <button onClick={() => setIsRunning(true)} style={{ padding: 8 }}>
              Start
            </button>
            <button
              onClick={() => setIsRunning(false)}
              style={{ marginLeft: 10, padding: 8 }}
            >
              Pause
            </button>
            <button
              onClick={() => {
                setTime(0);
                setIsRunning(false);
              }}
              style={{ marginLeft: 10, padding: 8 }}
            >
              Reset
            </button>
          </>
        )}
      </section>

      {/* Reminders */}
      <section style={{ marginBottom: 40 }}>
        <h2>Reminders 🔔</h2>
        <input
          disabled={focusMode}
          value={reminderText}
          onChange={(e) => setReminderText(e.target.value)}
          placeholder="Reminder..."
          style={{ padding: 8 }}
        />
        <input
          disabled={focusMode}
          type="time"
          value={reminderTime}
          onChange={(e) => setReminderTime(e.target.value)}
          style={{ marginLeft: 10, padding: 8 }}
        />
        <button
          disabled={focusMode}
          onClick={addReminder}
          style={{ marginLeft: 10, padding: 8 }}
        >
          Set
        </button>
        <ul style={{ listStyle: "none", padding: 0 }}>
          {reminders.map((r) => (
            <li key={r.id}>
              {r.text} — {r.time}
              {!focusMode && (
                <button
                  onClick={() => deleteReminder(r.id)}
                  style={{ marginLeft: 10 }}
                >
                  ❌
                </button>
              )}
            </li>
          ))}
        </ul>
      </section>

      <p style={{ fontSize: 12, color: focusMode ? "#aaa" : "gray" }}>
        Stay focused — NEETBOT’s got your back 💪
      </p>
    </div>
  );
}
