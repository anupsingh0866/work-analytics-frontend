import { useState } from 'react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router';
import { Edit, Settings, Mail, Phone, MapPin, Briefcase, Calendar, Award, Trophy, Target, Zap, Star, TrendingUp, ArrowLeft } from 'lucide-react';
import { Card } from '../components/ui/card';
import { Avatar, AvatarFallback } from '../components/ui/avatar';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Progress } from '../components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip } from 'recharts';

import { useProfile, useAchievements, useActivityHistory, usePerformanceHistory } from '../api';

export function ProfileScreen() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');

  const { data: userProfile, isLoading: isProfileLoading } = useProfile();
  const { data: userAchievements } = useAchievements();
  const { data: userActivity } = useActivityHistory();
  const { data: perfHistory } = usePerformanceHistory('MONTH');

  const user = userProfile ? {
    name: userProfile.name,
    role: userProfile.designation || userProfile.role || 'Team Member',
    email: userProfile.email,
    phone: userProfile.phone || 'N/A',
    location: userProfile.location || 'N/A',
    department: userProfile.department || 'N/A',
    joinDate: userProfile.createdAt ? new Date(userProfile.createdAt).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' }) : 'N/A',
    avatar: (userProfile.name?.[0] || 'U') + (userProfile.name?.split(' ')?.[1]?.[0] || ''),
    level: userProfile.level || 1,
    xp: userProfile.xp || 0,
    nextLevelXp: userProfile.nextLevelXp || 1000,
    performanceScore: userProfile.performanceScore || 0,
    activeTasks: userProfile.activeTasks || 0,
    completedTasks: userProfile.completedTasks || 0,
    teamSize: userProfile.teamSize || 0,
  } : null;

  const achievements = [
    { id: 1, icon: '🏆', name: 'Top Performer', description: 'Achieved 95%+ performance for 3 months', unlocked: true, rarity: 'legendary' },
    { id: 2, icon: '⚡', name: 'Speed Demon', description: 'Completed 10 tasks in a day', unlocked: true, rarity: 'epic' },
    { id: 3, icon: '🔥', name: '10 Day Streak', description: 'Maintained productivity for 10 days', unlocked: true, rarity: 'rare' },
    { id: 4, icon: '⭐', name: 'Team Player', description: 'Helped 5 team members', unlocked: true, rarity: 'rare' },
    { id: 5, icon: '🎯', name: 'Perfectionist', description: 'Completed 50 tasks with 100% quality', unlocked: false, rarity: 'epic', progress: 38 },
    { id: 6, icon: '👑', name: 'Master Leader', description: 'Lead 5 successful projects', unlocked: false, rarity: 'legendary', progress: 3 },
  ];

  const performanceHistory = [
    { month: 'Aug', performance: 82 },
    { month: 'Sep', performance: 85 },
    { month: 'Oct', performance: 88 },
    { month: 'Nov', performance: 91 },
    { month: 'Dec', performance: 93 },
    { month: 'Jan', performance: 95 },
    { month: 'Feb', performance: 95 },
  ];

  const recentActivity = [
    { action: 'Completed', item: 'Database Optimization', time: '2 hours ago', type: 'task' },
    { action: 'Achieved', item: 'Speed Demon Badge', time: '1 day ago', type: 'achievement' },
    { action: 'Updated', item: 'Profile Information', time: '3 days ago', type: 'profile' },
    { action: 'Joined', item: 'Mobile Development Team', time: '1 week ago', type: 'team' },
  ];

  const accomplishments = userAchievements?.length ? userAchievements : achievements;
  const history = perfHistory?.length ? perfHistory : performanceHistory;
  const activities = userActivity?.length ? userActivity : recentActivity;

  const unlockedAchievements = accomplishments.filter((a: any) => a.unlocked).length;
  const totalAchievements = accomplishments.length;

  if (isProfileLoading) {
    return <div className="min-h-screen flex items-center justify-center bg-[#0a0a0f] text-white">Loading profile...</div>;
  }

  if (!user) {
    return <div className="min-h-screen flex items-center justify-center bg-[#0a0a0f] text-white">Profile not found.</div>;
  }

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'legendary': return 'from-yellow-500 to-orange-500';
      case 'epic': return 'from-purple-500 to-pink-500';
      case 'rare': return 'from-blue-500 to-cyan-500';
      default: return 'from-gray-500 to-gray-600';
    }
  };

  const getRarityBg = (rarity: string) => {
    switch (rarity) {
      case 'legendary': return 'bg-yellow-500/20 border-yellow-500/30';
      case 'epic': return 'bg-purple-500/20 border-purple-500/30';
      case 'rare': return 'bg-blue-500/20 border-blue-500/30';
      default: return 'bg-gray-500/20 border-gray-500/30';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0a0a0f] pb-20">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 pt-8">
        {/* Header */}
        <motion.div
          className="flex items-center justify-between mb-8"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center gap-4">
            <Button
              onClick={() => navigate(-1)}
              variant="outline"
              className="w-10 h-10 rounded-xl bg-white dark:bg-[#12121c] border-gray-200 dark:border-[#2a2a3e] p-0 text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white dark:hover:bg-[#1a1a28] shadow-sm transition-all"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <h1 className="text-gray-900 dark:text-white text-2xl font-bold tracking-tight">Your Profile</h1>
          </div>
          <div className="flex items-center gap-3">
            <Button
              onClick={() => navigate('/settings')}
              variant="outline"
              className="h-10 px-4 bg-white dark:bg-[#12121c] border-gray-200 dark:border-[#2a2a3e] hover:bg-gray-50 dark:hover:bg-[#1a1a28] text-gray-700 dark:text-gray-300 rounded-xl shadow-sm font-medium"
            >
              <Settings className="w-4 h-4 mr-2" />
              Settings
            </Button>
            <Button
              onClick={() => navigate('/edit-profile')}
              className="h-10 px-5 bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white rounded-xl shadow-md font-medium"
            >
              <Edit className="w-4 h-4 mr-2" />
              Edit Profile
            </Button>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Sidebar */}
          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
              className="sticky top-6 space-y-6"
            >
              {/* Profile Header Card */}
              <Card className="bg-white dark:bg-[#12121c] border-gray-200 dark:border-[#2a2a3e] p-8 rounded-2xl relative overflow-hidden shadow-sm">
                {/* Background Pattern */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-purple-100 dark:bg-purple-500/10 rounded-full blur-3xl" />
                <div className="absolute bottom-0 left-0 w-24 h-24 bg-blue-100 dark:bg-blue-500/10 rounded-full blur-3xl" />

                <div className="relative flex flex-col items-center text-center">
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    transition={{ duration: 0.3 }}
                    className="relative mb-6"
                  >
                    <Avatar className="w-32 h-32 border-4 border-white dark:border-[#1e1e2e] shadow-xl">
                      <AvatarFallback className="bg-gradient-to-br from-purple-500 to-purple-700 text-white text-4xl font-bold">
                        {user.avatar}
                      </AvatarFallback>
                    </Avatar>
                    <div className="absolute bottom-1 right-1 w-6 h-6 bg-green-500 border-2 border-white dark:border-[#1e1e2e] rounded-full"></div>
                  </motion.div>

                  <h2 className="text-gray-900 dark:text-white text-2xl font-bold mb-1 tracking-tight">{user.name}</h2>
                  <p className="text-purple-600 dark:text-purple-400 text-lg font-medium mb-4">{user.role}</p>

                  {/* Level Badge */}
                  <div className="flex flex-col gap-3 w-full mb-6">
                    <div className="flex items-center justify-center gap-2">
                      <Badge className="bg-gradient-to-r from-purple-500 to-purple-600 text-white border-0 px-4 py-1.5 text-sm shadow-sm">
                        Level {user.level}
                      </Badge>
                      <Badge className="bg-green-50 text-green-700 border-green-200 dark:bg-green-500/10 dark:text-green-400 dark:border-green-500/20 px-3 py-1.5 shadow-sm">
                        95% Performance
                      </Badge>
                    </div>
                  </div>

                  {/* XP Progress */}
                  <div className="w-full bg-gray-50 dark:bg-[#0a0a0f] rounded-xl p-4 border border-gray-100 dark:border-[#2a2a3e]">
                    <div className="flex items-center justify-between mb-3 text-sm">
                      <span className="text-gray-600 dark:text-gray-400 font-medium">XP Progress</span>
                      <span className="text-purple-600 dark:text-purple-400 font-bold">{user.xp} / {user.nextLevelXp}</span>
                    </div>
                    <div className="relative h-2.5 bg-gray-200 dark:bg-[#1a1a28] rounded-full overflow-hidden shadow-inner">
                      <motion.div
                        className="absolute top-0 left-0 h-full bg-gradient-to-r from-purple-500 to-purple-600 rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: `${(user.xp / user.nextLevelXp) * 100}%` }}
                        transition={{ duration: 1, delay: 0.5 }}
                      />
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-500 mt-2 text-left">{user.nextLevelXp - user.xp} XP to next level</p>
                  </div>
                </div>
              </Card>

              {/* Account Details - Moved to sidebar on desktop */}
              <Card className="bg-white dark:bg-[#12121c] border-gray-200 dark:border-[#2a2a3e] rounded-2xl overflow-hidden shadow-sm">
                <div className="p-5 border-b border-gray-100 dark:border-[#2a2a3e] bg-gray-50/50 dark:bg-[#0a0a0f]/50">
                  <h3 className="text-gray-900 dark:text-white font-bold text-lg">Contact Info</h3>
                </div>
                <div className="divide-y divide-gray-100 dark:divide-[#2a2a3e]">
                  {[
                    { icon: Mail, label: 'Email', value: user.email, color: 'purple' },
                    { icon: Phone, label: 'Phone', value: user.phone, color: 'blue' },
                    { icon: MapPin, label: 'Location', value: user.location, color: 'green' },
                    { icon: Briefcase, label: 'Department', value: user.department, color: 'yellow' },
                    { icon: Calendar, label: 'Member Since', value: user.joinDate, color: 'red' },
                  ].map((item, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="flex items-center gap-4 p-4 hover:bg-gray-50 dark:hover:bg-[#1a1a28]/50 transition-colors"
                    >
                      <div className={`w-10 h-10 rounded-xl bg-${item.color}-50 dark:bg-${item.color}-500/10 flex items-center justify-center border border-${item.color}-100 dark:border-${item.color}-500/20`}>
                        <item.icon className={`w-5 h-5 text-${item.color}-600 dark:text-${item.color}-400`} />
                      </div>
                      <div className="flex-1 overflow-hidden">
                        <p className="text-gray-500 dark:text-gray-400 text-xs font-medium uppercase tracking-wider mb-0.5">{item.label}</p>
                        <p className="text-gray-900 dark:text-white font-medium truncate">{item.value}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </Card>
            </motion.div>
          </div>

          {/* Right Main Content */}
          <div className="lg:col-span-2">
            <Tabs defaultValue="overview" className="w-full" onValueChange={setActiveTab}>
              <div className="bg-white dark:bg-[#12121c] p-2 rounded-2xl border border-gray-200 dark:border-[#2a2a3e] shadow-sm mb-6">
                <TabsList className="w-full h-12 bg-transparent grid grid-cols-3 gap-2">
                  <TabsTrigger
                    value="overview"
                    className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-500 data-[state=active]:to-purple-600 data-[state=active]:text-white data-[state=active]:shadow-md rounded-xl text-sm font-bold tracking-tight text-gray-500 dark:text-gray-400"
                  >
                    Overview Dashboard
                  </TabsTrigger>
                  <TabsTrigger
                    value="achievements"
                    className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-500 data-[state=active]:to-purple-600 data-[state=active]:text-white data-[state=active]:shadow-md rounded-xl text-sm font-bold tracking-tight text-gray-500 dark:text-gray-400"
                  >
                    Badges & Achievements
                  </TabsTrigger>
                  <TabsTrigger
                    value="activity"
                    className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-500 data-[state=active]:to-purple-600 data-[state=active]:text-white data-[state=active]:shadow-md rounded-xl text-sm font-bold tracking-tight text-gray-500 dark:text-gray-400"
                  >
                    Recent Activity
                  </TabsTrigger>
                </TabsList>
              </div>

              <TabsContent value="overview" className="space-y-6 mt-0">
                {/* Quick Stats Grid */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                >
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                      { value: user.activeTasks.toString(), label: 'Active Tasks', color: 'purple', icon: Target },
                      { value: user.completedTasks.toString(), label: 'Completed', color: 'green', icon: Trophy },
                      { value: `${user.performanceScore}%`, label: 'Performance', color: 'blue', icon: TrendingUp },
                      { value: user.teamSize.toString(), label: 'Team Members', color: 'yellow', icon: Star },
                    ].map((stat, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.2 + index * 0.05 }}
                        whileHover={{ scale: 1.05 }}
                        className="h-full"
                      >
                        <Card className="bg-white dark:bg-[#12121c] border-gray-200 dark:border-[#2a2a3e] p-6 rounded-2xl text-center h-full flex flex-col items-center justify-center shadow-sm hover:shadow-md transition-shadow group">
                          <div className={`w-14 h-14 rounded-2xl bg-${stat.color}-50 dark:bg-${stat.color}-500/10 border border-${stat.color}-100 dark:border-${stat.color}-500/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                            <stat.icon className={`w-7 h-7 text-${stat.color}-600 dark:text-${stat.color}-400`} />
                          </div>
                          <p className={`text-4xl font-bold text-${stat.color}-600 dark:text-${stat.color}-400 mb-2 tracking-tight`}>{stat.value}</p>
                          <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">{stat.label}</p>
                        </Card>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>

                {/* Performance History */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  <Card className="bg-white dark:bg-[#12121c] border-gray-200 dark:border-[#2a2a3e] p-6 sm:p-8 rounded-2xl shadow-sm">
                    <div className="flex items-center justify-between mb-8">
                      <h3 className="text-gray-900 dark:text-white font-bold text-xl">Performance History</h3>
                      <Badge className="bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-500/10 dark:text-purple-400 dark:border-purple-500/20 px-3 py-1 font-bold">
                        Last 7 Months
                      </Badge>
                    </div>
                    <div className="h-[300px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={history} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                          <defs>
                            <linearGradient id="profilePerformanceGradient" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#9b87f5" stopOpacity={0.4} />
                              <stop offset="95%" stopColor="#9b87f5" stopOpacity={0} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="currentColor" className="text-gray-200 dark:text-[#2a2a3e] opacity-50" />
                          <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#8b8b9b', fontSize: 12, fontWeight: 500 }} dy={10} />
                          <YAxis axisLine={false} tickLine={false} tick={{ fill: '#8b8b9b', fontSize: 12, fontWeight: 500 }} domain={[75, 100]} />
                          <Tooltip
                            contentStyle={{ backgroundColor: '#1e1e2e', border: '1px solid #2a2a3e', borderRadius: '12px', color: '#fff', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.5)' }}
                            itemStyle={{ color: '#fff', fontWeight: 'bold' }}
                            labelStyle={{ color: '#8b8b9b', marginBottom: '4px' }}
                          />
                          <Area type="monotone" dataKey="performance" stroke="#9b87f5" strokeWidth={3} fillOpacity={1} fill="url(#profilePerformanceGradient)" />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </Card>
                </motion.div>
              </TabsContent>

              <TabsContent value="achievements" className="space-y-6 mt-0">
                {/* Achievement Progress Overview */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <Card className="bg-white dark:bg-[#12121c] border-gray-200 dark:border-[#2a2a3e] p-6 sm:p-8 rounded-2xl shadow-sm text-center sm:text-left">
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
                      <div>
                        <h3 className="text-gray-900 dark:text-white font-bold text-xl mb-2">Achievement Progress</h3>
                        <p className="text-gray-500 dark:text-gray-400 text-sm">You are in the top 5% of users this month.</p>
                      </div>
                      <div className="flex flex-col items-center sm:items-end w-full sm:w-1/2">
                        <div className="flex items-center gap-2 mb-3 w-full justify-between sm:justify-end">
                          <span className="text-gray-900 dark:text-white font-bold text-2xl">{unlockedAchievements} <span className="text-gray-500 dark:text-gray-400 text-sm">/ {totalAchievements} Unlocked</span></span>
                          <Badge className="bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-400 dark:border-purple-500/30 ml-4 py-1">
                            {Math.round((unlockedAchievements / totalAchievements) * 100)}%
                          </Badge>
                        </div>
                        <Progress value={(unlockedAchievements / totalAchievements) * 100} className="h-3 w-full bg-gray-100 dark:bg-[#0a0a0f]" />
                      </div>
                    </div>
                  </Card>
                </motion.div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {accomplishments.map((achievement: any, index: number) => (
                    <motion.div
                      key={achievement.id}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: index * 0.05 }}
                      whileHover={{ scale: achievement.unlocked ? 1.02 : 1 }}
                      className="h-full"
                    >
                      <Card className={`bg-white dark:bg-[#12121c] border-gray-200 dark:border-[#2a2a3e] p-6 rounded-2xl shadow-sm h-full flex flex-col transition-all ${!achievement.unlocked ? 'opacity-60 bg-gray-50 dark:bg-[#0a0a0f]' : 'hover:shadow-md cursor-pointer hover:border-purple-200 dark:hover:border-[#3a3a4e]'
                        }`}>
                        <div className="flex items-start gap-4">
                          <div className={`w-16 h-16 shrink-0 rounded-2xl bg-gradient-to-br ${getRarityColor(achievement.rarity)} flex items-center justify-center text-3xl shadow-sm ${!achievement.unlocked ? 'grayscale opacity-50' : ''
                            }`}>
                            {achievement.icon}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2 mb-1">
                              <h4 className="text-gray-900 dark:text-white font-bold text-base truncate">{achievement.name}</h4>
                              <Badge className={`${getRarityBg(achievement.rarity)} text-[10px] uppercase font-bold tracking-wider rounded-md px-2 py-0.5 shrink-0`}>
                                {achievement.rarity}
                              </Badge>
                            </div>
                            <p className="text-gray-500 dark:text-gray-400 text-sm mb-4 leading-relaxed line-clamp-2">{achievement.description}</p>

                            {!achievement.unlocked && achievement.progress && (
                              <div className="mt-auto pt-4 border-t border-gray-100 dark:border-[#2a2a3e]">
                                <div className="flex items-center justify-between mb-2">
                                  <span className="text-gray-500 dark:text-gray-400 text-xs font-medium uppercase tracking-wider">Progress</span>
                                  <span className="text-gray-900 dark:text-white text-xs font-bold">
                                    {achievement.progress} / {achievement.rarity === 'legendary' ? 5 : 50}
                                  </span>
                                </div>
                                <Progress value={(achievement.progress / (achievement.rarity === 'legendary' ? 5 : 50)) * 100} className="h-2 bg-gray-200 dark:bg-[#1a1a28]" />
                              </div>
                            )}
                          </div>
                        </div>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="activity" className="space-y-4 mt-0">
                <Card className="bg-white dark:bg-[#12121c] border-gray-200 dark:border-[#2a2a3e] p-6 lg:p-8 rounded-2xl shadow-sm">
                  <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-100 dark:border-[#2a2a3e]">
                    <h3 className="text-gray-900 dark:text-white font-bold text-xl">Recent Activity Log</h3>
                    <Badge className="bg-gray-100 text-gray-600 border-gray-200 dark:bg-[#1a1a28] dark:text-gray-300 dark:border-[#3a3a4e]">
                      Last 30 Days
                    </Badge>
                  </div>
                  <div className="space-y-6">
                    {activities.map((activity: any, index: number) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="relative pl-6 before:absolute before:left-0 before:top-2 before:w-2 before:h-2 before:bg-gray-200 dark:before:bg-[#2a2a3e] before:rounded-full after:absolute after:left-[3px] after:top-6 after:w-0.5 after:h-full after:bg-gray-100 dark:after:bg-[#1a1a28] last:after:hidden"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-gray-50 dark:bg-[#1a1a28]/50 border border-gray-100 dark:border-[#2a2a3e] hover:border-purple-100 dark:hover:border-purple-500/30 transition-colors">
                          <div className="flex items-center gap-4">
                            <div className={`w-12 h-12 rounded-xl flex shrink-0 items-center justify-center border shadow-sm bg-white dark:bg-[#12121c] ${activity.type === 'task' ? 'border-purple-100 dark:border-purple-500/30' :
                              activity.type === 'achievement' ? 'border-yellow-100 dark:border-yellow-500/30' :
                                activity.type === 'profile' ? 'border-blue-100 dark:border-blue-500/30' :
                                  'border-green-100 dark:border-green-500/30'
                              }`}>
                              {activity.type === 'task' && <Target className="w-6 h-6 text-purple-500 dark:text-purple-400" />}
                              {activity.type === 'achievement' && <Trophy className="w-6 h-6 text-yellow-500 dark:text-yellow-400" />}
                              {activity.type === 'profile' && <Edit className="w-6 h-6 text-blue-500 dark:text-blue-400" />}
                              {activity.type === 'team' && <Star className="w-6 h-6 text-green-500 dark:text-green-400" />}
                            </div>
                            <div>
                              <p className="text-gray-900 dark:text-white font-medium text-base">
                                <span className="text-gray-500 dark:text-gray-400">{activity.action}</span>{' '}
                                <span className="font-bold">{activity.item}</span>
                              </p>
                            </div>
                          </div>
                          <span className="text-gray-400 dark:text-gray-500 text-sm font-medium whitespace-nowrap bg-white dark:bg-[#0a0a0f] px-3 py-1 rounded-lg border border-gray-100 dark:border-[#2a2a3e]">{activity.time}</span>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </div>
  );
}
