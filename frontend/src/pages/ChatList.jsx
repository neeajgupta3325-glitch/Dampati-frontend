/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Client } from "@stomp/stompjs";
import "../styles/ChatList.css";

function ChatList() {
  const [chats, setChats] = useState([]);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const fetchChats = useCallback(async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      setError("Please log in first.");
      return;
    }

    try {
      const response = await fetch("https://dampati-backend.onrender.com/api/messages/chats", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to load chats: ${response.status}`);
      }

      const data = await response.json();
      setChats(data);
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    fetchChats();

    const token = localStorage.getItem("token");
    if (!token) return;

    const client = new Client({
      brokerURL: "wss://dampati-backend.onrender.com/ws",
      connectHeaders: {
        Authorization: `Bearer ${token}`,
      },
      reconnectDelay: 3000,

      onConnect: () => {
        client.subscribe("/user/queue/messages", () => fetchChats());
        client.subscribe("/user/queue/seen", () => fetchChats());
        fetchChats();
      },
    });

    client.activate();

    return () => {
      client.deactivate();
    };
  }, [fetchChats]);

  const formatTime = (time) => {
    if (!time) return "";

    const date = new Date(time);
    const today = new Date();

    if (date.toDateString() === today.toDateString()) {
      return date.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
    }

    return date.toLocaleDateString([], {
      day: "2-digit",
      month: "short",
    });
  };

  return (
    <div className="chat-list">
      <div className="chat-list-header">
        <h2>My Chats</h2>

        <button onClick={() => navigate("/search-profile")}>+ New Chat</button>
      </div>

      {error && <p className="chat-error">{error}</p>}

      {!error && chats.length === 0 && (
        <p className="chat-empty">No conversations yet.</p>
      )}

      {chats.map((chat) => (
        <div
          className="chat-item"
          key={chat.userId}
          onClick={() =>
            navigate(`/messages?receiverId=${chat.userId}`, {
              replace: true,
            })
          }
        >
          <div className="chat-avatar">
            {chat.name?.charAt(0)?.toUpperCase() || "U"}
          </div>

          <div className="chat-details">
            <strong>{chat.name}</strong>
            <p>{chat.lastMessage || "Start a conversation"}</p>
          </div>

          <div className="chat-meta">
            <small>{formatTime(chat.lastMessageTime)}</small>

            {chat.unreadCount > 0 && (
              <span className="unread-badge">{chat.unreadCount}</span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

export default ChatList;

