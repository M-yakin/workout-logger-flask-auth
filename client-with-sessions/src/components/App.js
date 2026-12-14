import React, { useEffect, useState } from "react";
import NavBar from "./NavBar";
import LoginForm from "./LoginForm";
import SignUpForm from "./SignUpForm";

const buttonStyle = {
  color: "white",
  border: "none",
  padding: "6px 12px",
  borderRadius: "4px",
  cursor: "pointer",
};

function App() {
  const [user, setUser] = useState(null);
  const [workouts, setWorkouts] = useState([]);
  const [showLogin, setShowLogin] = useState(true);

  // New workout form
  const [exercise, setExercise] = useState("");
  const [duration, setDuration] = useState("");
  const [notes, setNotes] = useState("");

  // Edit mode: which workout is being edited, and its form values
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ exercise: "", duration_minutes: "", notes: "" });
  const [error, setError] = useState("");

  // Check if someone is already logged in when the page opens
  useEffect(() => {
    fetch("/me").then((response) => {
      if (response.ok) {
        response.json().then((user) => setUser(user));
      }
    });
  }, []);

  // Load workouts whenever the user changes (login, signup, logout)
  useEffect(() => {
    if (user) {
      fetchWorkouts();
    } else {
      setWorkouts([]);
    }
  }, [user]);

  const fetchWorkouts = () => {
    fetch("/workouts")
      .then((r) => {
        if (r.ok) return r.json();
      })
      .then((data) => {
        if (data) setWorkouts(data);
      });
  };

  const handleAddWorkout = (e) => {
    e.preventDefault();
    setError("");
    fetch("/workouts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        exercise,
        duration_minutes: parseInt(duration),
        notes,
      }),
    }).then((r) => {
      if (r.ok) {
        r.json().then((newWorkout) => {
          setWorkouts([newWorkout, ...workouts]);
          setExercise("");
          setDuration("");
          setNotes("");
        });
      } else {
        r.json().then((err) => setError(err.error));
      }
    });
  };

  const handleDeleteWorkout = (id) => {
    fetch(`/workouts/${id}`, { method: "DELETE" }).then((r) => {
      if (r.ok) {
        setWorkouts(workouts.filter((w) => w.id !== id));
      }
    });
  };

  const startEditing = (workout) => {
    setError("");
    setEditingId(workout.id);
    setEditForm({
      exercise: workout.exercise,
      duration_minutes: workout.duration_minutes,
      notes: workout.notes || "",
    });
  };

  const cancelEditing = () => {
    setEditingId(null);
    setError("");
  };

  const handleEditChange = (e) => {
    setEditForm({ ...editForm, [e.target.name]: e.target.value });
  };

  const handleUpdateWorkout = (e, id) => {
    e.preventDefault();
    setError("");
    fetch(`/workouts/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        exercise: editForm.exercise,
        duration_minutes: parseInt(editForm.duration_minutes),
        notes: editForm.notes,
      }),
    }).then((r) => {
      if (r.ok) {
        r.json().then((updated) => {
          setWorkouts(workouts.map((w) => (w.id === id ? updated : w)));
          setEditingId(null);
        });
      } else {
        r.json().then((err) => setError(err.error));
      }
    });
  };

  if (!user) {
    return (
      <>
        <NavBar user={user} setUser={setUser} />
        <div style={{ padding: "20px", maxWidth: "400px", margin: "auto" }}>
          {showLogin ? (
            <>
              <LoginForm onLogin={setUser} />
              <p style={{ marginTop: "15px" }}>
                Don't have an account?{" "}
                <button onClick={() => setShowLogin(false)}>Sign Up</button>
              </p>
            </>
          ) : (
            <>
              <SignUpForm onLogin={setUser} />
              <p style={{ marginTop: "15px" }}>
                Already have an account?{" "}
                <button onClick={() => setShowLogin(true)}>Log In</button>
              </p>
            </>
          )}
        </div>
      </>
    );
  }

  return (
    <>
      <NavBar user={user} setUser={setUser} />
      <div style={{ padding: "20px", maxWidth: "800px", margin: "auto" }}>
        <h2>Welcome back, {user.username}!</h2>

        <section style={{ background: "#f9f9f9", padding: "15px", borderRadius: "8px", marginBottom: "30px" }}>
          <h3>Log a New Workout</h3>
          <form onSubmit={handleAddWorkout} style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            <input
              type="text"
              placeholder="Exercise (e.g. Bench Press, Running)"
              value={exercise}
              onChange={(e) => setExercise(e.target.value)}
              required
              style={{ padding: "8px" }}
            />
            <input
              type="number"
              min="1"
              placeholder="Duration (minutes)"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              required
              style={{ padding: "8px" }}
            />
            <textarea
              placeholder="Notes / Sets / Reps"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              style={{ padding: "8px", height: "60px" }}
            />
            <button type="submit" style={{ padding: "10px", background: "#8a2be2", color: "white", border: "none", borderRadius: "4px", cursor: "pointer" }}>
              Add Workout
            </button>
          </form>
        </section>

        {error && <p style={{ color: "#d93025", fontWeight: "bold" }}>{error}</p>}

        <section>
          <h3>🏋️ Your Workouts</h3>
          {workouts.length === 0 ? (
            <p>No workouts recorded yet. Get moving!</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
              {workouts.map((w) =>
                editingId === w.id ? (
                  <form
                    key={w.id}
                    onSubmit={(e) => handleUpdateWorkout(e, w.id)}
                    style={{ border: "2px solid #8a2be2", borderRadius: "6px", padding: "15px", display: "flex", flexDirection: "column", gap: "8px" }}
                  >
                    <input name="exercise" value={editForm.exercise} onChange={handleEditChange} required style={{ padding: "8px" }} />
                    <input
                      name="duration_minutes"
                      type="number"
                      min="1"
                      value={editForm.duration_minutes}
                      onChange={handleEditChange}
                      required
                      style={{ padding: "8px" }}
                    />
                    <textarea name="notes" value={editForm.notes} onChange={handleEditChange} style={{ padding: "8px", height: "50px" }} />
                    <div style={{ display: "flex", gap: "8px" }}>
                      <button type="submit" style={{ ...buttonStyle, background: "#8a2be2" }}>
                        Save
                      </button>
                      <button type="button" onClick={cancelEditing} style={{ ...buttonStyle, background: "#888" }}>
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <div key={w.id} style={{ border: "1px solid #ddd", borderRadius: "6px", padding: "15px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                      <h4 style={{ margin: "0 0 5px 0" }}>{w.exercise}</h4>
                      <p style={{ margin: "0 0 5px 0", color: "#666" }}>
                        ⏱️ {w.duration_minutes} mins | 📅 {w.date}
                      </p>
                      {w.notes && <p style={{ margin: 0, fontStyle: "italic" }}>"{w.notes}"</p>}
                    </div>
                    <div style={{ display: "flex", gap: "8px" }}>
                      <button onClick={() => startEditing(w)} style={{ ...buttonStyle, background: "#8a2be2" }}>
                        Edit
                      </button>
                      <button onClick={() => handleDeleteWorkout(w.id)} style={{ ...buttonStyle, background: "#ff4d4d" }}>
                        Delete
                      </button>
                    </div>
                  </div>
                )
              )}
            </div>
          )}
        </section>
      </div>
    </>
  );
}

export default App;