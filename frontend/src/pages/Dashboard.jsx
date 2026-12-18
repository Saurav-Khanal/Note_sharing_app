import React, { useEffect, useState } from "react";
import api from "../api/api";
import "./Dashboard.css";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import RoomCard from "../components/RoomCard";

const Dashboard = () => {
  const navigate = useNavigate();
  const [rooms, setRooms] = useState([]);
  const user = JSON.parse(localStorage.getItem("user"));
  const [showCreate, setShowCreate] = useState(false);
  const [roomName, setRoomName] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [showJoin, setShowJoin] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [error, setError] = useState("");
  const [loadingRooms, setLoadingRooms] = useState(true);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    const fetchRooms = async () => {
      try {
        const res = await api.get("/rooms/my");
        setRooms(res.data.rooms);
      } catch (err) {
        console.log(err);
      } finally {
        setLoadingRooms(false);
      }
    };
    fetchRooms();
  }, []);

  const handleCreateRoom = async () => {
    if (!roomName.trim()) return;
    setError("");
    try {
      const res = await api.post("/rooms", { name: roomName });
      setRooms([...rooms, res.data.room]);
      setRoomName("");
      setShowCreate(false);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create room.");
    }
  };

  const handleJoinRoom = async () => {
    if (!joinCode.trim()) return;
    setError("");
    try {
      const res = await api.post("/rooms/join", { code: joinCode });
      setRooms([...rooms, res.data.room]);
      setJoinCode("");
      setShowJoin(false);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to join room.");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const handleSearch = async (e) => {
    if (e) e.preventDefault();
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }
    setSearching(true);
    try {
      const res = await api.get(`/notes/search?q=${searchQuery}`);
      setSearchResults(res.data.notes);
    } catch (err) {
      console.log(err);
    } finally {
      setSearching(false);
    }
  };

  const handleDeleteRoom = async (roomId) => {
    if (!window.confirm("Delete this room permanently?")) return;
    try {
      await api.delete(`/rooms/${roomId}`);
      setRooms(rooms.filter((r) => r._id !== roomId));
    } catch (err) {
      console.log(err);
      alert(err.response?.data?.message || "Failed to delete room");
    }
  };

  // NEW: Student leaves a room
  const handleLeaveRoom = async (roomId) => {
    if (!window.confirm("Leave this classroom?")) return;
    try {
      await api.post(`/rooms/${roomId}/leave`);
      setRooms(rooms.filter((r) => r._id !== roomId));
    } catch (err) {
      console.log(err);
      // If backend doesn't have /leave yet, tell the user clearly instead of silent fail
      alert(
        err.response?.data?.message ||
          "Leave room endpoint not available on server."
      );
    }
  };

  if (!user) return null;

  const isTeacher = user.role === "teacher";

  return (
    <div className="dash-container">
      <Navbar user={user} onLogout={handleLogout} />

      <main className="dash-main">
        <section className="hero-panel">
          <div>
            <span className="hero-eyebrow">Classroom workspace</span>
            <h2 className="section-heading">
              {isTeacher ? "Manage your classrooms" : "Your classrooms"}
            </h2>
            <p className="hero-sub">
              {isTeacher
                ? "Create rooms, share invite codes, and organize notes for your students."
                : "Join with a code and access all notes shared by your teachers."}
            </p>
          </div>
          <div className="hero-actions">
            {isTeacher ? (
              <button
                className="create-room"
                onClick={() => {
                  setShowCreate(true);
                  setError("");
                }}
              >
                + Create Room
              </button>
            ) : (
              <button
                className="create-room"
                onClick={() => {
                  setShowJoin(true);
                  setError("");
                }}
              >
                + Join Room
              </button>
            )}
          </div>
        </section>

        <div className="rooms-grid">
          {loadingRooms ? (
            <p className="dash-empty">Loading rooms...</p>
          ) : rooms.length === 0 ? (
            <p className="dash-empty">
              {isTeacher
                ? "No rooms yet. Create your first classroom."
                : "No rooms yet. Join a classroom with a code."}
            </p>
          ) : (
            rooms.map((room) => (
              <RoomCard
                key={room._id}
                room={room}
                isTeacher={isTeacher}
                onOpen={(id) => navigate(`/room/${id}`)}
                onDelete={handleDeleteRoom}
                onLeave={handleLeaveRoom}
              />
            ))
          )}
        </div>

        <section className="notes-search-panel">
          <h3 className="panel-title">Search notes across your classrooms</h3>
          <form className="search-bar" onSubmit={handleSearch}>
            <input
              className="search-input"
              placeholder="Search by title or subject..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search notes"
            />
            <button type="submit" disabled={searching}>
              {searching ? "Searching..." : "Search"}
            </button>
          </form>

          {searchResults.length > 0 && (
            <div className="search-results">
              {searchResults.map((note) => (
                <div className="search-note-row" key={note._id}>
                  <div>
                    <h3>{note.title}</h3>
                    <p>{note.subject}</p>
                  </div>
                  <a
                    href={`${
                      (
                        import.meta.env.VITE_API_URL ||
                        "http://localhost:5000/api"
                      ).replace("/api", "")
                    }${note.fileUrl}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    View
                  </a>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      {showCreate && isTeacher && (
        <div className="modal-overlay" onClick={() => setShowCreate(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h3>Create a new room</h3>
            <input
              placeholder="Room name"
              value={roomName}
              onChange={(e) => setRoomName(e.target.value)}
              autoFocus
            />
            {error && <p className="dash-error">{error}</p>}
            <div className="modal-actions">
              <button className="btn-ghost" onClick={() => setShowCreate(false)}>
                Cancel
              </button>
              <button className="btn-primary" onClick={handleCreateRoom}>
                Create Room
              </button>
            </div>
          </div>
        </div>
      )}

      {showJoin && !isTeacher && (
        <div className="modal-overlay" onClick={() => setShowJoin(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h3>Join a classroom</h3>
            <input
              placeholder="Enter room code"
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value)}
              autoFocus
            />
            {error && <p className="dash-error">{error}</p>}
            <div className="modal-actions">
              <button className="btn-ghost" onClick={() => setShowJoin(false)}>
                Cancel
              </button>
              <button className="btn-primary" onClick={handleJoinRoom}>
                Join Room
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;