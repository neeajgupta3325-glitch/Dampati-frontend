
/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable react-hooks/preserve-manual-memoization */

import { useState, useEffect, useCallback, useRef } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Client } from "@stomp/stompjs";
import Sidebar from "../components/Sidebar";
import "../styles/Message.css";

const API = "https://dampati-backend.onrender.com";

function Messages() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const receiverId = searchParams.get("receiverId") || "";
  const userId = Number(localStorage.getItem("userid"));
  const token = localStorage.getItem("token");

  const [receiverName, setReceiverName] = useState("Select a conversation");
  const [content, setContent] = useState("");
  const [messages, setMessages] = useState([]);
  const [chats, setChats] = useState([]);
  const [chatSearch, setChatSearch] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [connected, setConnected] = useState(false);
  const [partnerTyping, setPartnerTyping] = useState(false);
  const [partnerOnline, setPartnerOnline] = useState(false);
  const [contactsWidth, setContactsWidth] = useState(280);
  const [mobileView, setMobileView] = useState(receiverId ? "chat" : "contacts");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeMenu, setActiveMenu] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [notice, setNotice] = useState("");

  const dragRef = useRef(null);
  const clientRef = useRef(null);
  const connectedRef = useRef(false);
  const chatContainerRef = useRef(null);
  const typingTimerRef = useRef(null);
  const lastTypingSentRef = useRef(0);

  const validReceiver =
    /^\d+$/.test(receiverId) &&
    Number(receiverId) > 0 &&
    Number(receiverId) !== userId;

  useEffect(() => {
    setMobileView(receiverId ? "chat" : "contacts");
    setActiveMenu(null);
  }, [receiverId]);

  const openConversation = (id) => {
    setActiveMenu(null);
    setMobileView("chat");
    navigate(`/messages?receiverId=${id}`);
  };

  const backToContacts = () => {
    setActiveMenu(null);
    setMobileView("contacts");
  };

  const fetchChats = useCallback(async () => {
    if (!token) return;

    try {
      const response = await fetch(`${API}/api/messages/chats`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) throw new Error("Unable to load conversations.");

      const data = await response.json();
      setChats(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    }
  }, [token]);

  const mergeMessages = useCallback((incoming) => {
    if (!Array.isArray(incoming)) return;

    setMessages((previous) => {
      const combined = [...previous];

      incoming.forEach((message) => {
        const index = combined.findIndex(
          (item) => String(item.id) === String(message.id)
        );

        if (index === -1) combined.push(message);
        else combined[index] = { ...combined[index], ...message };
      });

      return combined.sort(
        (a, b) =>
          new Date(a.sentAt || 0).getTime() -
          new Date(b.sentAt || 0).getTime()
      );
    });
  }, []);

  const fetchMessages = useCallback(async () => {
    if (!token || !validReceiver) return;

    const response = await fetch(
      `${API}/api/messages?receiverId=${encodeURIComponent(receiverId)}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );

    if (!response.ok) {
      throw new Error(`Unable to load messages (${response.status})`);
    }

    mergeMessages(await response.json());
  }, [token, validReceiver, receiverId, mergeMessages]);

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    fetchChats();
    const interval = setInterval(fetchChats, 5000);
    return () => clearInterval(interval);
  }, [token, navigate, fetchChats]);

  useEffect(() => {
    if (!token) return;

    if (!validReceiver) {
      setReceiverName("Select a conversation");
      setMessages([]);
      return;
    }

    let cancelled = false;

    async function loadConversation() {
      try {
        const [userResponse, messageResponse] = await Promise.all([
          fetch(`${API}/api/users/${receiverId}`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(`${API}/api/messages?receiverId=${encodeURIComponent(receiverId)}`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        if (!userResponse.ok) throw new Error("Unable to load receiver profile.");
        if (!messageResponse.ok) throw new Error("Unable to load messages.");

        const user = await userResponse.json();
        const history = await messageResponse.json();

        if (!cancelled) {
          setReceiverName(user.name || "Messages");
          setMessages(Array.isArray(history) ? history : []);
          setError("");
        }
      } catch (err) {
        if (!cancelled) setError(err.message);
      }
    }

    setMessages([]);
    loadConversation();

    return () => {
      cancelled = true;
    };
  }, [receiverId, token, validReceiver]);

  useEffect(() => {
    if (!token || !validReceiver) return;

    const client = new Client({
      brokerURL: `${API.replace("http", "ws")}/ws`,
      connectHeaders: { Authorization: `Bearer ${token}` },
      reconnectDelay: 3000,
      heartbeatIncoming: 10000,
      heartbeatOutgoing: 10000,

      onConnect: () => {
        connectedRef.current = true;
        setConnected(true);
        setError("");

        client.subscribe("/user/queue/messages", (frame) => {
          try {
            const message = JSON.parse(frame.body);
            const senderId = Number(message.senderId ?? message.sender?.id);
            const targetId = Number(message.receiverId ?? message.receiver?.id);

            if (
              (senderId === userId && targetId === Number(receiverId)) ||
              (senderId === Number(receiverId) && targetId === userId)
            ) {
              mergeMessages([message]);
              fetchChats();
            }
          } catch {
            setError("Invalid message received.");
          }
        });

        client.subscribe("/user/queue/seen", (frame) => {
          try {
            const { readerId } = JSON.parse(frame.body);
            if (Number(readerId) !== Number(receiverId)) return;

            setMessages((prev) =>
              prev.map((message) =>
                Number(message.senderId ?? message.sender?.id) === userId
                  ? { ...message, seen: true }
                  : message
              )
            );
            fetchChats();
          } catch {}
        });

        client.subscribe("/user/queue/typing", (frame) => {
          try {
            const { senderId, typing } = JSON.parse(frame.body);
            if (Number(senderId) !== Number(receiverId)) return;

            setPartnerTyping(Boolean(typing));
            clearTimeout(typingTimerRef.current);

            if (typing) {
              typingTimerRef.current = setTimeout(
                () => setPartnerTyping(false),
                4000
              );
            }
          } catch {}
        });

        client.subscribe("/user/queue/message-deleted", (frame) => {
          try {
            const event = JSON.parse(frame.body);

            setMessages((prev) => {
              if (event.scope === "me") {
                return prev.filter(
                  (m) => String(m.id) !== String(event.messageId)
                );
              }

              return prev.map((m) =>
                String(m.id) === String(event.messageId)
                  ? {
                      ...m,
                      content: "This message was deleted",
                      deletedForEveryone: true,
                    }
                  : m
              );
            });

            setActiveMenu(null);
            fetchChats();
          } catch {}
        });

        fetchMessages().catch((err) => setError(err.message));
      },

      onDisconnect: () => {
        connectedRef.current = false;
        setConnected(false);
      },

      onWebSocketClose: () => {
        connectedRef.current = false;
        setConnected(false);
      },

      onStompError: (frame) => {
        setError(frame.headers?.message || "WebSocket connection error.");
      },

      onWebSocketError: () => {
        setError("WebSocket connection failed. Check the backend.");
      },
    });

    clientRef.current = client;
    client.activate();

    return () => {
      connectedRef.current = false;
      setConnected(false);
      clientRef.current = null;
      client.deactivate();
      clearTimeout(typingTimerRef.current);
    };
  }, [
    token,
    validReceiver,
    receiverId,
    userId,
    mergeMessages,
    fetchMessages,
    fetchChats,
  ]);

  useEffect(() => {
    if (!validReceiver || !token) return;

    let cancelled = false;

    const checkOnline = async () => {
      try {
        const response = await fetch(
          `${API}/api/messages/online?userId=${receiverId}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        if (!response.ok) return;

        const data = await response.json();
        if (!cancelled) setPartnerOnline(Boolean(data.online));
      } catch {}
    };

    checkOnline();
    const interval = setInterval(checkOnline, 15000);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [validReceiver, token, receiverId]);

  const sendTyping = (isTyping) => {
    if (!clientRef.current?.connected || !validReceiver) return;

    const now = Date.now();
    if (isTyping && now - lastTypingSentRef.current < 2000) return;

    lastTypingSentRef.current = isTyping ? now : 0;

    clientRef.current.publish({
      destination: "/app/chat.typing",
      body: JSON.stringify({
        receiverId: Number(receiverId),
        typing: isTyping,
      }),
    });
  };

  const sendMessage = () => {
    if (!validReceiver || !token) {
      setError("Invalid receiver. Open a conversation from Chat List.");
      return;
    }

    const trimmedContent = content.trim();

    if (!trimmedContent) {
      setError("Please enter a message.");
      return;
    }

    if (trimmedContent.length > 2000) {
      setError("Message cannot exceed 2000 characters.");
      return;
    }

    if (sending) return;

    if (!connectedRef.current || !clientRef.current?.connected) {
      setError("Connecting to chat. Please try again.");
      return;
    }

    setSending(true);
    setError("");

    try {
      clientRef.current.publish({
        destination: "/app/chat.send",
        body: JSON.stringify({
          receiverId: Number(receiverId),
          content: trimmedContent,
        }),
      });

      setContent("");
      sendTyping(false);
    } catch {
      setError("Message could not be sent.");
    } finally {
      setSending(false);
    }
  };

  const copyMessage = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setNotice("Message copied.");
    } catch {
      setError("Unable to copy message. Check clipboard permission.");
    }

    setActiveMenu(null);
  };

  const deleteMessage = async (message, scope) => {
    if (!token || actionLoading) return;

    if (scope === "everyone") {
      const senderId = Number(message.senderId ?? message.sender?.id);
      if (senderId !== userId) {
        setError("You can only delete your own messages for everyone.");
        return;
      }

      if (!window.confirm("Delete this message for everyone?")) return;
    }

    setActionLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${API}/api/messages/${message.id}/${scope}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (!response.ok) {
        const body = await response.text();
        throw new Error(body || "Message deletion failed.");
      }

      if (scope === "me") {
        setMessages((prev) =>
          prev.filter((m) => String(m.id) !== String(message.id))
        );
      } else {
        setMessages((prev) =>
          prev.map((m) =>
            String(m.id) === String(message.id)
              ? {
                  ...m,
                  content: "This message was deleted",
                  deletedForEveryone: true,
                }
              : m
          )
        );
      }

      setNotice("Message deleted.");
      fetchChats();
    } catch (err) {
      setError(err.message);
    } finally {
      setActionLoading(false);
      setActiveMenu(null);
    }
  };

  useEffect(() => {
    if (!validReceiver || !token) return;

    const hasUnseenIncoming = messages.some(
      (message) =>
        Number(message.senderId ?? message.sender?.id) ===
          Number(receiverId) && !message.seen
    );

    if (!hasUnseenIncoming) return;

    fetch(`${API}/api/messages/seen?partnerId=${receiverId}`, {
      method: "PUT",
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((response) => {
        if (!response.ok) return;

        setMessages((prev) =>
          prev.map((message) =>
            Number(message.senderId ?? message.sender?.id) ===
            Number(receiverId)
              ? { ...message, seen: true }
              : message
          )
        );

        fetchChats();
      })
      .catch(() => {});
  }, [validReceiver, token, receiverId, messages, fetchChats]);

  useEffect(() => {
    if (!receiverId || !token || connected) return;

    const interval = setInterval(
      () => fetchMessages().catch(() => {}),
      5000
    );

    return () => clearInterval(interval);
  }, [receiverId, token, connected, fetchMessages]);

  useEffect(() => {
    const container = chatContainerRef.current;
    if (!container) return;

    requestAnimationFrame(() => {
      container.scrollTop = container.scrollHeight;
    });
  }, [receiverId, messages.length]);

  const startResize = (event) => {
    if (window.innerWidth <= 700) return;

    event.preventDefault();

    dragRef.current = {
      startX: event.clientX,
      contactsWidth,
    };

    document.body.classList.add("messages-resizing");
  };

  useEffect(() => {
    const handlePointerMove = (event) => {
      if (!dragRef.current) return;

      const delta = event.clientX - dragRef.current.startX;

      setContactsWidth(
        Math.min(450, Math.max(200, dragRef.current.contactsWidth + delta))
      );
    };

    const handlePointerUp = () => {
      dragRef.current = null;
      document.body.classList.remove("messages-resizing");
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
      document.body.classList.remove("messages-resizing");
    };
  }, []);

  const formatTime = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const initials = (name) =>
    (name || "?")
      .split(" ")
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

  const filteredChats = chats.filter((chat) =>
    (chat.name || "").toLowerCase().includes(chatSearch.toLowerCase())
  );

  return (
    <div
      className="messages-layout"
      data-sidebar-collapsed={sidebarCollapsed ? "true" : "false"}
    >
      <Sidebar
        collapsible
        onCollapsedChange={setSidebarCollapsed}
      />

      <div
        className="messages-page"
        data-mobile-view={mobileView}
        style={{ "--contacts-width": `${contactsWidth}px` }}
      >
        <section
          className="messages-contacts"
          onClick={() => setActiveMenu(null)}
        >
          <div className="messages-contacts-header">
            <h2>▣ Conversations</h2>

            <input
              className="messages-search"
              type="text"
              placeholder="⌕ Search conversations..."
              value={chatSearch}
              onChange={(event) => setChatSearch(event.target.value)}
            />

            <p>ALL CHATS ({chats.length})</p>
          </div>

          <div className="messages-contact-list">
            {filteredChats.map((chat) => (
              <div
                key={chat.userId}
                className={`messages-contact ${
                  String(chat.userId) === String(receiverId) ? "selected" : ""
                }`}
                onClick={() => openConversation(chat.userId)}
                role="button"
                tabIndex={0}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    openConversation(chat.userId);
                  }
                }}
              >
                <div className="messages-avatar">{initials(chat.name)}</div>

                <div className="messages-contact-info">
                  <strong>{chat.name || "Dampati Member"}</strong>
                  <p>{chat.lastMessage || "Start a conversation"}</p>
                  <p>{formatTime(chat.lastMessageTime)}</p>
                </div>

                {chat.unreadCount > 0 && (
                  <span className="messages-unread">{chat.unreadCount}</span>
                )}
              </div>
            ))}

            {filteredChats.length === 0 && (
              <p className="messages-empty">
                {chatSearch ? "No matching conversations." : "No conversations yet."}
              </p>
            )}

            <button
              className="messages-new-chat"
              onClick={() => navigate("/search-profile")}
            >
              + New Chat
            </button>
          </div>
        </section>

        <div
          className="messages-resizer"
          onPointerDown={startResize}
          title="Drag to resize chat list"
          role="separator"
          aria-orientation="vertical"
        />

        <main
          className="messages-conversation"
          onClick={() => setActiveMenu(null)}
        >
          <header className="messages-topbar">
            <div className="messages-person">
              <button
                type="button"
                className="messages-mobile-back"
                onClick={backToContacts}
                aria-label="Back to conversations"
              >
                ←
              </button>

              <div className="messages-avatar">{initials(receiverName)}</div>

              <div className="messages-person-details">
                <h3>{receiverName}</h3>
                <p className="messages-status">
                  {partnerTyping
                    ? "Typing..."
                    : partnerOnline
                      ? "● Online"
                      : "○ Offline"}
                  {" · "}
                  {connected ? "Live" : "Connecting..."}
                </p>
              </div>
            </div>

            <div className="messages-toolbar">
              <button
                type="button"
                onClick={() => navigate("/search-profile")}
                title="Search profiles"
              >
                ♙
              </button>

              <button
                type="button"
                onClick={() => navigate("/chats")}
                title="Back to chats"
              >
                ⋮
              </button>
            </div>
          </header>

          {error && <div className="messages-error" role="alert">{error}</div>}

          {notice && (
            <div className="messages-notice" role="status">
              {notice}
              <button type="button" onClick={() => setNotice("")}>×</button>
            </div>
          )}

          <div
            className="messages-chat-body"
            ref={chatContainerRef}
            aria-live="polite"
          >
            {!validReceiver && (
              <p className="messages-empty messages-welcome">
                Select a conversation from the contacts list.
              </p>
            )}

            {validReceiver && messages.length === 0 && (
              <p className="messages-empty messages-welcome">
                No messages yet. Start a conversation!
              </p>
            )}

            {messages.map((message, index) => {
              const senderId = Number(message.senderId ?? message.sender?.id);
              const isMine = senderId === userId;
              const deleted = Boolean(message.deletedForEveryone);
              const menuOpen = String(activeMenu) === String(message.id);

              return (
                <div
                  key={message.id ?? `${message.sentAt}-${index}`}
                  className={`messages-bubble ${isMine ? "sent" : "received"} ${
                    deleted ? "deleted" : ""
                  }`}
                >
                  <div className="messages-bubble-content">
                    {deleted ? "This message was deleted" : message.content}
                  </div>

                  {!deleted && (
                    <div
                      className="messages-actions-wrap"
                      onClick={(event) => event.stopPropagation()}
                    >
                      <button
                        type="button"
                        className="messages-action-trigger"
                        title="Message options"
                        aria-expanded={menuOpen}
                        onClick={(event) => {
                          event.stopPropagation();
                          setActiveMenu((current) =>
                            String(current) === String(message.id)
                              ? null
                              : message.id
                          );
                        }}
                      >
                        ⋮
                      </button>

                      {menuOpen && (
                        <div
                          className="messages-action-menu"
                          onClick={(event) => event.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => copyMessage(message.content)}
                          >
                            Copy message
                          </button>

                          <button
                            type="button"
                            disabled={actionLoading}
                            onClick={() => deleteMessage(message, "me")}
                          >
                            Delete for me
                          </button>

                          {isMine && (
                            <button
                              type="button"
                              disabled={actionLoading}
                              onClick={() => deleteMessage(message, "everyone")}
                            >
                              Delete for everyone
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  <small>
                    {formatTime(message.sentAt)}
                    {isMine && !deleted && (
                      <span className="messages-seen">
                        {message.seen ? "✓✓" : "✓"}
                      </span>
                    )}
                  </small>
                </div>
              );
            })}
          </div>

          {validReceiver && (
            <form
              className="messages-composer"
              onSubmit={(event) => {
                event.preventDefault();
                setActiveMenu(null);
                sendMessage();
              }}
            >
              <input
                className="messages-input"
                type="text"
                maxLength={2000}
                placeholder={`Write a respectful message to ${receiverName}...`}
                value={content}
                onChange={(event) => {
                  setContent(event.target.value);
                  sendTyping(event.target.value.length > 0);
                }}
                onFocus={() => setActiveMenu(null)}
                onBlur={() => sendTyping(false)}
              />

              <button
                className="messages-send"
                type="submit"
                disabled={sending || !connected}
              >
                {sending ? "Sending..." : "Send ➤"}
              </button>
            </form>
          )}
        </main>
      </div>
    </div>
  );
}

export default Messages;

