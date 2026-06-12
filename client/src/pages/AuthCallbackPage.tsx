import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuthStore } from "../stores/authStore";

export default function AuthCallbackPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { setToken, checkAuth } = useAuthStore();

  useEffect(() => {
    const token = searchParams.get("token");
    if (token) {
      setToken(token);
      checkAuth().then(() => navigate("/"));
    } else {
      navigate("/login");
    }
  }, [searchParams, setToken, checkAuth, navigate]);

  return (
    <div className="h-screen flex items-center justify-center bg-chat-bg">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-4 border-whatsapp-green border-t-transparent rounded-full animate-spin" />
        <p className="text-gray-400">Authenticating...</p>
      </div>
    </div>
  );
}
