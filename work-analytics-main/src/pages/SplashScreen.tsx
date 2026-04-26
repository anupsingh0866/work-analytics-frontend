import { useEffect } from 'react';
import { useNavigate } from 'react-router';
import { TypewriterText } from '../components/TypewriterText';
import { BarChart3 } from 'lucide-react';

export function SplashScreen() {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate('/login');
    }, 3000);
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0a0f] via-[#1a1a24] to-[#0a0a0f] flex items-center justify-center px-6">
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-24 h-24 mb-6 rounded-3xl bg-gradient-to-br from-purple-500 to-purple-700 shadow-2xl shadow-purple-500/30">
          <BarChart3 className="w-12 h-12 text-white" strokeWidth={2.5} />
        </div>
        <h1 className="mb-2">
          <TypewriterText 
            text="WorkAnalytics" 
            speed={120}
            className="text-4xl font-bold text-white"
          />
        </h1>
        <p className="text-gray-400 text-sm mt-4">Track. Manage. Excel.</p>
      </div>
    </div>
  );
}
