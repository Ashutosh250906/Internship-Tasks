import { useState, useEffect, useRef } from 'react';
import { Send, Users, Menu, X } from 'lucide-react';
import './App.css';

function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [username, setUsername] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [ws, setWs] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState(['You']);

  const messagesEndRef = useRef(null);

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Connect WebSocket when logged in
  useEffect(() => {
    if (!isLoggedIn) return;

    // Replace with your WebSocket server URL
    const websocket = new WebSocket('ws://localhost:8080');

    websocket.onopen = () => {
      console.log('Connected to chat server');
      // Send username to server
      websocket.send(JSON.stringify({
        type: 'join',
        username
      }));
    };

    websocket.onmessage = (event) => {
      const data = JSON.parse(event.data);

      if (data.type === 'history') {
        // Load message history from server
        setMessages(data.messages);
      }
      else if (data.type === 'message') {
        // New incoming message
        setMessages(prev => [...prev, data]);
      }
      else if (data.type === 'users') {
        // Update online users list
        setOnlineUsers(['You',...data.users.filter(u => u!== username)]);
      }
    };

    websocket.onclose = () => {
      console.log('Disconnected from server');
    };

    setWs(websocket);

    return () => websocket.close();
  }, [isLoggedIn, username]);

  const sendMessage = () => {
    if (input.trim() === '' ||!ws) return;

    const messageData = {
      type: 'message',
      username,
      text: input,
      timestamp: new Date().toISOString()
    };

    ws.send(JSON.stringify(messageData));
    setInput('');
  };

  const handleLogin = (e) => {
    e.preventDefault();
    if (username.trim()!== '') {
      setIsLoggedIn(true);
    }
  };

  // Login Screen
  if (!isLoggedIn) {
    return (
      <div className="login-container">
        <div className="login-box">
          <h1>💬 ChatHub</h1>
          <p>Join the conversation</p>
          <form onSubmit={handleLogin}>
            <input
              type="text"
              placeholder="Enter your username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              maxLength={20}
              required
            />
            <button type="submit">Enter Chat</button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="chat-container">

      {/* Sidebar - Users List */}
      <div className={`sidebar ${sidebarOpen? 'open' : ''}`}>
        <div className="sidebar-header">
          <h3><Users size={20} /> Online</h3>
          <button className="close-btn" onClick={() => setSidebarOpen(false)}>
            <X size={20} />
          </button>
        </div>
        <div className="user-list">
          {onlineUsers.map((user, idx) => (
            <div key={idx} className="user-item">
              <div className="user-avatar">{user[0].toUpperCase()}</div>
              <span>{user}</span>
              <div className="online-dot"></div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="chat-area">

        {/* Header */}
        <header className="chat-header">
          <button className="menu-btn" onClick={() => setSidebarOpen(true)}>
            <Menu size={24} />
          </button>
          <h2>General Chat</h2>
          <span className="user-count">{onlineUsers.length} online</span>
        </header>

        {/* Messages */}
        <div className="messages-container">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`message ${msg.username === username? 'own' : 'other'}`}
            >
              {msg.username!== username && (
                <div className="msg-avatar">{msg.username[0].toUpperCase()}</div>
              )}
              <div className="msg-content">
                {msg.username!== username && (
                  <div className="msg-username">{msg.username}</div>
                )}
                <div className="msg-bubble">{msg.text}</div>
                <div className="msg-time">
                  {new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                </div>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="input-area">
          <input
            type="text"
            placeholder="Type a message..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
          />
          <button onClick={sendMessage}>
            <Send size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;