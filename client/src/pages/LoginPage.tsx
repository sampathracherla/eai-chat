import { useState } from "react";
import { Link } from "react-router-dom";
import { MessageCircle, Mail, Lock, Github } from "lucide-react";
import { useAuthStore } from "../stores/authStore";
import toast from "react-hot-toast";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login } = useAuthStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await login(email, password);
      toast.success("Welcome back!");
    } catch (error: any) {
      toast.error(error.response?.data?.error || "Login failed");
    }
    setIsSubmitting(false);
  };

  return (
    <div className="h-screen flex items-center justify-center bg-chat-bg">
      <div className="w-full max-w-md px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-whatsapp-green/20 mb-4">
            <MessageCircle className="w-8 h-8 text-whatsapp-green" />
          </div>
          <h1 className="text-2xl font-bold text-gray-100">Welcome Back</h1>
          <p className="text-gray-400 mt-2">
            Sign in to continue to your chats
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-11 pr-4 py-3 bg-chat-input border border-chat-border rounded-lg text-gray-100 placeholder-gray-500 focus:outline-none focus:border-whatsapp-green transition-colors"
                placeholder="Enter your email"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-11 pr-4 py-3 bg-chat-input border border-chat-border rounded-lg text-gray-100 placeholder-gray-500 focus:outline-none focus:border-whatsapp-green transition-colors"
                placeholder="Enter your password"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 bg-whatsapp-green hover:bg-whatsapp-dark text-white font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? "Signing in..." : "Sign In"}
          </button>
        </form>

        {/* Divider */}
        <div className="flex items-center gap-3 my-6">
          <div className="flex-1 h-px bg-chat-border" />
          <span className="text-gray-500 text-sm">or continue with</span>
          <div className="flex-1 h-px bg-chat-border" />
        </div>

        {/* OAuth Buttons */}
        <div className="flex gap-3">
          <a
            href="/api/auth/google"
            className="flex-1 flex items-center justify-center gap-2 py-3 border border-chat-border rounded-lg hover:bg-chat-hover transition-colors"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            <span className="text-gray-300 text-sm">Google</span>
          </a>
          <a
            href="/api/auth/github"
            className="flex-1 flex items-center justify-center gap-2 py-3 border border-chat-border rounded-lg hover:bg-chat-hover transition-colors"
          >
            <Github className="w-5 h-5 text-gray-300" />
            <span className="text-gray-300 text-sm">GitHub</span>
          </a>
        </div>

        {/* Register link */}
        <p className="text-center mt-6 text-gray-400">
          Don't have an account?{" "}
          <Link to="/register" className="text-whatsapp-green hover:underline">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}
