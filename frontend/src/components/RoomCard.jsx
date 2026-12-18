import React from "react";

const RoomCard = ({ room, isTeacher, onOpen, onDelete, onLeave }) => {
  return (
    <div className="Rooms">
      <div className="room-card-top">
        <div className="room-icon">#</div>
        <div className="room-info">
          <h2>{room.name}</h2>
          <p className="room-code">Code: {room.code}</p>
        </div>
      </div>

      <div className="room-buttons">
        <button className="open" onClick={() => onOpen(room._id)}>
          Open Room
        </button>

        {isTeacher ? (
          <button className="delete-btn" onClick={() => onDelete(room._id)}>
            Delete
          </button>
        ) : (
          <button className="leave-btn" onClick={() => onLeave(room._id)}>
            Leave
          </button>
        )}
      </div>
    </div>
  );
};

export default RoomCard;