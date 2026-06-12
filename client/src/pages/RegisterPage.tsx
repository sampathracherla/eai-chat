import { useState } from "react";
import { Link } from "react-router-dom";
import { MessageCircle, Mail, Lock, User } from "lucide-react";
import { useAuthStore } from "../stores/authStore";
import toast from "react-hot-toast";

export default function RegisterPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { register } = useAuthStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }
    setIsSubmitting(true);
    try {
      await register(email, password, displayName);
      toast.success("Account created! Welcome!");
    } catch (error: any) {
      toast.error(error.response?.data?.error || "Registration failed");
    }
    setIsSubmitting(false);
  };

  return (
    <div className="h-screen flex items-center justify-center bg-chat-bg">
      <div className="w-full max-w-md px-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-whatsapp-green/20 mb-4">
            <MessageCircle className="w-8 h-8 text-whatsapp-green" />
          </div>
          <h1 className="text-2xl font-bold text-gray-100">Create Account</h1>
          <p className="text-gray-400 mt-2">
            Join EAI Chat - Enterprise AI-powered messaging
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">
              Display Name
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full pl-11 pr-4 py-3 bg-chat-input border border-chat-border rounded-lg text-gray-100 placeholder-gray-500 focus:outline-none focus:border-whatsapp-green transition-colors"
                placeholder="Your display name"
                required
                maxLength={50}
              />
            </div>
          </div>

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
                placeholder="At least 8 characters"
                required
                minLength={8}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 bg-whatsapp-green hover:bg-whatsapp-dark text-white font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <p className="text-center mt-6 text-gray-400">
          Already have an account?{" "}
          <Link to="/login" className="text-whatsapp-green hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
