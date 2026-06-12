import { useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { useAuthStore } from "./stores/authStore";
import { useChatStore } from "./stores/chatStore";
import { getSocket } from "./services/socket";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ChatPage from "./pages/ChatPage";
import AuthCallbackPage from "./pages/AuthCallbackPage";

function App() {
  const { isAuthenticated, isLoading, checkAuth } = useAuthStore();
  const {
    addMessage,
    addTypingUser,
    removeTypingUser,
    setUserOnline,
    setUserOffline,
    updateMessageReactions,
  } = useChatStore();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    if (!isAuthenticated) return;

    const socket = getSocket();
    if (!socket) return;

    socket.on("message:received", (data) => {
      addMessage(data.message);
    });

    socket.on("typing:start", (data) => {
      addTypingUser(data.conversationId, data.userId);
    });

    socket.on("typing:stop", (data) => {
      removeTypingUser(data.conversationId, data.userId);
    });

    socket.on("user:status", (data) => {
      if (data.status === "online") {
        setUserOnline(data.userId);
      } else {
        setUserOffline(data.userId);
      }
    });

    socket.on("message:reacted", (data) => {
      updateMessageReactions(data.messageId, data.reactions);
    });

    return () => {
      socket.off("message:received");
      socket.off("typing:start");
      socket.off("typing:stop");
      socket.off("user:status");
      socket.off("message:reacted");
    };
  }, [
    isAuthenticated,
    addMessage,
    addTypingUser,
    removeTypingUser,
    setUserOnline,
    setUserOffline,
    updateMessageReactions,
  ]);

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-chat-bg">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-whatsapp-green border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            background: "#202c33",
            color: "#e9edef",
            border: "1px solid #2a3942",
          },
        }}
      />
      <Routes>
        <Route
          path="/login"
          element={!isAuthenticated ? <LoginPage /> : <Navigate to="/" />}
        />
        <Route
          path="/register"
          element={!isAuthenticated ? <RegisterPage /> : <Navigate to="/" />}
        />
        <Route path="/auth/callback" element={<AuthCallbackPage />} />
        <Route
          path="/"
          element={isAuthenticated ? <ChatPage /> : <Navigate to="/login" />}
        />
      </Routes>
    </>
  );
}

export default App;
