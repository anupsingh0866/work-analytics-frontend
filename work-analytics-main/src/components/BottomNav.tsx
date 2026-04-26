import { motion } from 'motion/react';
import { LayoutDashboard, FolderKanban, Users, UserCircle, UserCog } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router';

export function BottomNav() {
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
    { icon: FolderKanban, label: 'Projects', path: '/projects' },
    { icon: Users, label: 'Team', path: '/team' },
    { icon: UserCircle, label: 'Profile', path: '/profile' },
    { icon: UserCog, label: 'Users', path: '/users' },
  ];

  const isActive = (path: string) => {
    return location.pathname === path;
  };

  return (
    <motion.div
      className="w-64 h-full flex flex-col border-r border-[#2a2a3e] bg-[#1a1a24]/90 backdrop-blur-xl z-50 py-6"
      initial={{ x: -100 }}
      animate={{ x: 0 }}
      transition={{ type: 'spring', damping: 20 }}
    >
      <div className="px-6 mb-8">
        <h1 className="text-xl font-bold bg-gradient-to-r from-purple-400 to-purple-600 bg-clip-text text-transparent">WorkAnalytics</h1>
      </div>
      <div className="flex flex-col gap-2 px-4">
        {navItems.map((item, index) => {
          const Icon = item.icon;
          const active = isActive(item.path);

          return (
            <motion.button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`flex items-center gap-3 w-full px-4 py-3 rounded-xl transition-all relative overflow-hidden group ${active ? 'text-white' : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              whileTap={{ scale: 0.98 }}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              {active && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute inset-0 bg-gradient-to-r from-purple-500 to-purple-600 opacity-20"
                  transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                />
              )}
              {active && (
                <motion.div
                  layoutId="activeIndicator"
                  className="absolute left-0 top-0 bottom-0 w-1 bg-purple-500"
                  transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                />
              )}
              <div
                className={`flex items-center justify-center relative z-10 transition-transform ${active ? '' : 'group-hover:scale-110'
                  }`}
              >
                <Icon
                  className={`w-5 h-5 ${active ? 'text-purple-400' : 'text-gray-500 group-hover:text-gray-300'
                    }`}
                  strokeWidth={active ? 2.5 : 2}
                />
              </div>
              <span
                className={`text-sm relative z-10 font-medium ${active ? 'text-white' : 'text-gray-400 group-hover:text-gray-300'
                  }`}
              >
                {item.label}
              </span>
            </motion.button>
          );
        })}
      </div>
    </motion.div>
  );
}
