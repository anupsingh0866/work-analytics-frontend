import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Mail, ArrowLeft } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';

export function ForgotPasswordScreen() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');

  const handleReset = (e: React.FormEvent) => {
    e.preventDefault();
    navigate('/otp-verification');
  };

  return (
    <div className="min-h-screen flex bg-[#0a0a0f] text-white">
      {/* Left Branding Panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-[#12121c] to-[#0a0a0f] p-12 flex-col justify-between border-r border-[#2a2a3e] relative overflow-hidden">
        <div className="relative z-10">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-purple-600 bg-clip-text text-transparent mb-4">WorkAnalytics</h1>
          <p className="text-gray-400 text-xl max-w-md">Your team's productivity intelligence center.</p>
        </div>
        <div className="relative z-10">
          <blockquote className="space-y-4">
            <p className="text-2xl font-medium leading-relaxed max-w-xl text-gray-300">
              "This platform revolutionized how our teams collaborate, keeping focus exactly where it matters."
            </p>
            <footer className="text-lg text-purple-400 font-medium">— Sarah Jenkins, Product Lead</footer>
          </blockquote>
        </div>
        <div className="absolute top-1/4 -left-1/4 w-[500px] h-[500px] bg-purple-600/20 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute -bottom-1/4 -right-1/4 w-[500px] h-[500px] bg-indigo-600/20 rounded-full blur-[100px] pointer-events-none" />
      </div>

      {/* Right Reset Panel */}
      <div className="flex-1 flex items-center justify-center p-8 lg:p-24 relative overflow-y-auto">
        <div className="w-full max-w-md">
          <button
            onClick={() => navigate('/login')}
            className="flex items-center gap-2 text-purple-400 hover:text-purple-300 transition-colors mb-10 text-sm font-medium"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Login</span>
          </button>

          <div className="mb-10 lg:text-left text-center">
            <h2 className="text-3xl font-bold text-white mb-2">Forgot Password?</h2>
            <p className="text-gray-400">Enter your email or mobile to reset your password</p>
          </div>

          <form onSubmit={handleReset} className="space-y-8">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">Email or Mobile</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Enter your email or mobile"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-12 h-14 bg-[#1e1e2e] border-[#2a2a3e] text-white placeholder:text-gray-500 rounded-xl focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all text-base"
                />
              </div>
            </div>

            <Button
              type="submit"
              className="w-full h-14 bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white rounded-xl shadow-lg shadow-purple-500/25 transition-all text-base font-semibold"
            >
              Send Reset Code
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
