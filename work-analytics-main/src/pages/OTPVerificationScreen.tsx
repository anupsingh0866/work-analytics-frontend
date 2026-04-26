import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { Button } from '../components/ui/button';

export function OTPVerificationScreen() {
  const navigate = useNavigate();
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [timer, setTimer] = useState(60);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (timer > 0) {
      const interval = setInterval(() => {
        setTimer(prev => prev - 1);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [timer]);

  const handleChange = (index: number, value: string) => {
    if (value.length > 1) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value !== '' && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && otp[index] === '' && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = () => {
    navigate('/dashboard');
  };

  const handleResend = () => {
    setTimer(60);
    setOtp(['', '', '', '', '', '']);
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

      {/* Right OTP Verification Panel */}
      <div className="flex-1 flex items-center justify-center p-8 lg:p-24 relative overflow-y-auto">
        <div className="w-full max-w-md">
          <div className="mb-10 text-center lg:text-left">
            <h2 className="text-3xl font-bold text-white mb-2">Verify OTP</h2>
            <p className="text-gray-400">Enter the 6-digit code sent to your mobile</p>
            <p className="text-purple-400 mt-2 font-medium">+91 98765 43210</p>
          </div>

          <div className="flex justify-center lg:justify-start gap-2 sm:gap-3 mb-8">
            {otp.map((digit, index) => (
              <input
                key={index}
                ref={el => { inputRefs.current[index] = el; }}
                type="text"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                className="w-12 h-12 sm:w-14 sm:h-14 text-center text-2xl font-bold bg-[#1e1e2e] border-2 border-[#2a2a3e] text-white rounded-xl focus:border-purple-500 focus:outline-none transition-colors"
              />
            ))}
          </div>

          <div className="mb-6 lg:text-left text-center">
            {timer > 0 ? (
              <p className="text-gray-400">
                Resend code in <span className="text-purple-400 font-medium">{timer}s</span>
              </p>
            ) : (
              <button
                onClick={handleResend}
                className="text-purple-400 hover:text-purple-300 font-medium transition-colors"
              >
                Resend OTP
              </button>
            )}
          </div>

          <Button
            onClick={handleVerify}
            disabled={otp.some(digit => digit === '')}
            className="w-full h-14 bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white rounded-xl shadow-lg shadow-purple-500/25 transition-all disabled:opacity-50 text-base font-semibold"
          >
            Verify & Continue
          </Button>

          <div className="text-center mt-8">
            <button
              onClick={() => navigate('/login')}
              className="text-purple-400 hover:text-purple-300 text-sm font-medium transition-colors"
            >
              Back to Login
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
