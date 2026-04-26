import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bell, X, CheckCircle2, AlertCircle, Info, Clock } from 'lucide-react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';

interface Notification {
  id: number;
  type: 'success' | 'warning' | 'info' | 'task';
  title: string;
  message: string;
  time: string;
  read: boolean;
}

import { useNotifications, useUnreadCount } from '../api';
import { toast } from 'sonner';

export function NotificationCenter() {
  const [isOpen, setIsOpen] = useState(false);
  const { data: notificationsData, isLoading } = useNotifications();
  const { data: unreadData } = useUnreadCount();

  const notifications = notificationsData?.items || [];
  const unreadCount = unreadData?.count || 0;

  const getIcon = (type: string) => {
    switch (type?.toLowerCase()) {
      case 'success': return <CheckCircle2 className="w-5 h-5 text-green-400" />;
      case 'warning': return <AlertCircle className="w-5 h-5 text-yellow-400" />;
      case 'info': return <Info className="w-5 h-5 text-blue-400" />;
      case 'task': return <Clock className="w-5 h-5 text-purple-400" />;
      default: return <Bell className="w-5 h-5 text-gray-400" />;
    }
  };

  const markAsRead = async (id: number) => {
    // Mutation needed here
    toast.info("Marking as read is simulated for now");
  };

  const markAllAsRead = async () => {
    // Mutation needed here
    toast.info("Marking all as read is simulated for now");
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="relative p-2"
      >
        <Bell className="w-6 h-6 text-gray-300" />
        {unreadCount > 0 && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center text-xs text-white font-bold"
          >
            {unreadCount}
          </motion.div>
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
            />
            <motion.div
              initial={{ opacity: 0, y: -50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -50 }}
              className="fixed top-0 left-0 right-0 z-50 p-4"
            >
              <Card className="bg-gradient-to-br from-[#1e1e2e] to-[#1a1a28] border-[#2a2a3e] rounded-2xl max-h-[70vh] overflow-hidden">
                <div className="p-4 border-b border-[#2a2a3e] flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <h2 className="text-white font-semibold text-lg">Notifications</h2>
                    {unreadCount > 0 && (
                      <Badge className="bg-red-500/20 text-red-400 border-red-500/30">
                        {unreadCount} new
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {unreadCount > 0 && (
                      <Button
                        onClick={markAllAsRead}
                        variant="ghost"
                        size="sm"
                        className="text-purple-400 hover:text-purple-300 hover:bg-purple-500/10"
                      >
                        Mark all read
                      </Button>
                    )}
                    <Button
                      onClick={() => setIsOpen(false)}
                      variant="ghost"
                      size="sm"
                      className="text-gray-400 hover:text-white hover:bg-gray-700/50"
                    >
                      <X className="w-5 h-5" />
                    </Button>
                  </div>
                </div>

                <div className="overflow-y-auto max-h-[calc(70vh-80px)]">
                  {notifications.map((notification: any, index: number) => (
                    <motion.div
                      key={notification.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      onClick={() => markAsRead(notification.id)}
                      className={`p-4 border-b border-[#2a2a3e] cursor-pointer hover:bg-[#2a2a3e]/50 transition-colors ${!notification.read ? 'bg-purple-500/5' : ''
                        }`}
                    >
                      <div className="flex gap-3">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${notification.type === 'success' ? 'bg-green-500/20' :
                          notification.type === 'warning' ? 'bg-yellow-500/20' :
                            notification.type === 'info' ? 'bg-blue-500/20' :
                              'bg-purple-500/20'
                          }`}>
                          {getIcon(notification.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2 mb-1">
                            <h4 className="text-white font-medium">{notification.title}</h4>
                            {!notification.read && (
                              <div className="w-2 h-2 rounded-full bg-purple-500 mt-1 flex-shrink-0" />
                            )}
                          </div>
                          <p className="text-gray-400 text-sm mb-1">{notification.message}</p>
                          <span className="text-gray-500 text-xs">{notification.time}</span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </Card>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
