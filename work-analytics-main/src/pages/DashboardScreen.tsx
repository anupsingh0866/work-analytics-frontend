import { useState } from 'react';
import { motion } from 'motion/react';
import { Plus, TrendingUp, CheckCircle2, Clock, Users, Calendar, Target, Activity } from 'lucide-react';
import { useNavigate } from 'react-router';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/avatar';
import { Progress } from '../components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import {
  BarChart, Bar, LineChart, Line, AreaChart, Area, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip, Legend, RadialBarChart, RadialBar
} from 'recharts';
import { NotificationCenter } from '../components/NotificationCenter';
import { PullToRefresh } from '../components/PullToRefresh';
import { StatsSkeleton } from '../components/LoadingSkeleton';

const weeklyData = [
  { day: 'Mon', tasks: 12, completed: 10 },
  { day: 'Tue', tasks: 19, completed: 15 },
  { day: 'Wed', tasks: 15, completed: 12 },
  { day: 'Thu', tasks: 22, completed: 18 },
  { day: 'Fri', tasks: 18, completed: 16 },
  { day: 'Sat', tasks: 8, completed: 7 },
  { day: 'Sun', tasks: 5, completed: 4 },
];

const productivityData = [
  { hour: '9AM', productivity: 65 },
  { hour: '10AM', productivity: 75 },
  { hour: '11AM', productivity: 85 },
  { hour: '12PM', productivity: 70 },
  { hour: '1PM', productivity: 60 },
  { hour: '2PM', productivity: 80 },
  { hour: '3PM', productivity: 90 },
  { hour: '4PM', productivity: 85 },
  { hour: '5PM', productivity: 75 },
];

const taskDistribution = [
  { name: 'Completed', value: 32, color: '#10b981' },
  { name: 'In Progress', value: 12, color: '#9b87f5' },
  { name: 'Pending', value: 16, color: '#6b7280' },
];

const priorityData = [
  { name: 'High', value: 15, fill: '#ef4444' },
  { name: 'Medium', value: 20, fill: '#f59e0b' },
  { name: 'Low', value: 13, fill: '#10b981' },
];

const recentTasks = [
  { id: 1, title: 'Update API Documentation', priority: 'high', deadline: '2026-02-22', status: 'in-progress', assignee: 'John Doe', progress: 65 },
  { id: 2, title: 'Review Pull Requests', priority: 'medium', deadline: '2026-02-23', status: 'pending', assignee: 'Sarah Smith', progress: 0 },
  { id: 3, title: 'Fix Login Bug', priority: 'high', deadline: '2026-02-21', status: 'in-progress', assignee: 'Mike Johnson', progress: 80 },
  { id: 4, title: 'Design New Dashboard', priority: 'low', deadline: '2026-02-25', status: 'pending', assignee: 'Emma Wilson', progress: 0 },
];

const teamActivity = [
  { user: 'Sarah Smith', action: 'completed', task: 'Database Optimization', time: '5m ago' },
  { user: 'Mike Johnson', action: 'started', task: 'Security Audit', time: '15m ago' },
  { user: 'Emma Wilson', action: 'commented on', task: 'UI Redesign', time: '30m ago' },
];

import { useDashboardStats } from '../api';

export function DashboardScreen() {
  const navigate = useNavigate();
  const { data: stats, isLoading, isRefetching, refetch } = useDashboardStats();
  const [activeChart, setActiveChart] = useState('weekly');

  const handleRefresh = async () => {
    await refetch();
  };

  const loading = isLoading || isRefetching;

  const recentTasks = stats?.upcomingDeadlines || [];
  const teamActivity = stats?.recentActivity || [];
  const dashboardStats = [
    { icon: CheckCircle2, value: stats?.totalTasks || 0, label: "Total Tasks", color: "bg-purple-500/20", trend: 12, delay: 0 },
    { icon: TrendingUp, value: stats?.completedTasks || 0, label: "Completed", color: "bg-green-500/20", trend: 8, delay: 0.1 },
    { icon: Clock, value: stats?.pendingTasks || 0, label: "Pending", color: "bg-red-500/20", trend: -3, delay: 0.2 },
    { icon: Users, value: `${stats?.completionRate || 0}%`, label: "Team Performance", color: "bg-blue-500/20", trend: 5, delay: 0.3 },
  ];

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-500/20 text-red-400 border-red-500/30';
      case 'medium': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'low': return 'bg-green-500/20 text-green-400 border-green-500/30';
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-500/20 text-green-400';
      case 'in-progress': return 'bg-purple-500/20 text-purple-400';
      case 'pending': return 'bg-gray-500/20 text-gray-400';
      default: return 'bg-gray-500/20 text-gray-400';
    }
  };

  const StatCard = ({ icon: Icon, value, label, color, trend, delay }: any) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      <Card className="bg-white dark:bg-gradient-to-br dark:from-[#1e1e2e] dark:to-[#1a1a28] border-gray-200 dark:border-[#2a2a3e] p-4 rounded-2xl">
        <div className="flex items-center gap-3 mb-2">
          <motion.div
            className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center`}
            whileHover={{ rotate: 360 }}
            transition={{ duration: 0.5 }}
          >
            <Icon className="w-5 h-5" />
          </motion.div>
          {trend && (
            <span className={`text-xs ${trend > 0 ? 'text-green-400' : 'text-red-400'}`}>
              {trend > 0 ? '+' : ''}{trend}%
            </span>
          )}
        </div>
        <motion.p
          className="text-2xl font-bold text-white"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: delay + 0.2, type: 'spring' }}
        >
          {value}
        </motion.p>
        <p className="text-gray-400 text-sm">{label}</p>
      </Card>
    </motion.div>
  );

  return (
    <PullToRefresh onRefresh={handleRefresh}>
      <div className="min-h-screen bg-gray-50 dark:bg-[#0a0a0f] pb-20">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 pt-8 pb-8">


          {/* Stats Cards */}
          {loading ? (
            <StatsSkeleton />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {dashboardStats.map((stat, i) => (
                <StatCard key={i} {...stat} />
              ))}
            </div>
          )}

          <div className="flex flex-col xl:flex-row gap-8">
            {/* Main Content Area (Charts) */}
            <div className="flex-1 flex flex-col min-w-0">

              {/* Charts Section */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="mb-6"
              >
                <Tabs defaultValue="weekly" className="w-full" onValueChange={setActiveChart}>
                  <TabsList className="w-full bg-[#1e1e2e] border border-[#2a2a3e] rounded-xl p-1 mb-4">
                    <TabsTrigger
                      value="weekly"
                      className="flex-1 data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-500 data-[state=active]:to-purple-600 data-[state=active]:text-white rounded-lg text-xs"
                    >
                      Weekly
                    </TabsTrigger>
                    <TabsTrigger
                      value="productivity"
                      className="flex-1 data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-500 data-[state=active]:to-purple-600 data-[state=active]:text-white rounded-lg text-xs"
                    >
                      Productivity
                    </TabsTrigger>
                    <TabsTrigger
                      value="distribution"
                      className="flex-1 data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-500 data-[state=active]:to-purple-600 data-[state=active]:text-white rounded-lg text-xs"
                    >
                      Distribution
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="weekly">
                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="flex-1 flex flex-col"
                    >
                      <Card className="bg-gradient-to-br from-[#1e1e2e] to-[#1a1a28] border-[#2a2a3e] p-6 rounded-2xl flex-1 flex flex-col">
                        <h3 className="text-white font-semibold mb-4">Weekly Progress</h3>
                        <div className="flex-1 min-h-[350px]">
                          <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={weeklyData}>
                              <defs>
                                <linearGradient id="dashboardColorTasks" x1="0" y1="0" x2="0" y2="1">
                                  <stop offset="5%" stopColor="#9b87f5" stopOpacity={0.8} />
                                  <stop offset="95%" stopColor="#9b87f5" stopOpacity={0} />
                                </linearGradient>
                                <linearGradient id="dashboardColorCompleted" x1="0" y1="0" x2="0" y2="1">
                                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.8} />
                                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                </linearGradient>
                              </defs>
                              <CartesianGrid strokeDasharray="3 3" stroke="#2a2a3e" />
                              <XAxis dataKey="day" stroke="#6b7280" tick={{ fill: '#6b7280' }} />
                              <YAxis stroke="#6b7280" tick={{ fill: '#6b7280' }} />
                              <Tooltip
                                contentStyle={{ backgroundColor: '#1e1e2e', border: '1px solid #2a2a3e', borderRadius: '12px' }}
                                labelStyle={{ color: '#fff' }}
                              />
                              <Area type="monotone" dataKey="tasks" stroke="#9b87f5" fillOpacity={1} fill="url(#dashboardColorTasks)" />
                              <Area type="monotone" dataKey="completed" stroke="#10b981" fillOpacity={1} fill="url(#dashboardColorCompleted)" />
                            </AreaChart>
                          </ResponsiveContainer>
                        </div>
                      </Card>
                    </motion.div>
                  </TabsContent>

                  <TabsContent value="productivity">
                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="flex-1 flex flex-col"
                    >
                      <Card className="bg-gradient-to-br from-[#1e1e2e] to-[#1a1a28] border-[#2a2a3e] p-6 rounded-2xl flex-1 flex flex-col">
                        <h3 className="text-white font-semibold mb-4">Daily Productivity</h3>
                        <div className="flex-1 min-h-[350px]">
                          <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={productivityData}>
                              <CartesianGrid strokeDasharray="3 3" stroke="#2a2a3e" />
                              <XAxis dataKey="hour" stroke="#6b7280" tick={{ fill: '#6b7280', fontSize: 10 }} />
                              <YAxis stroke="#6b7280" tick={{ fill: '#6b7280' }} />
                              <Tooltip
                                contentStyle={{ backgroundColor: '#1e1e2e', border: '1px solid #2a2a3e', borderRadius: '12px' }}
                                labelStyle={{ color: '#fff' }}
                              />
                              <Line type="monotone" dataKey="productivity" stroke="#9b87f5" strokeWidth={3} dot={{ fill: '#9b87f5', r: 4 }} />
                            </LineChart>
                          </ResponsiveContainer>
                        </div>
                      </Card>
                    </motion.div>
                  </TabsContent>

                  <TabsContent value="distribution">
                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="flex-1 flex flex-col"
                    >
                      <Card className="bg-gradient-to-br from-[#1e1e2e] to-[#1a1a28] border-[#2a2a3e] p-6 rounded-2xl flex-1 flex flex-col">
                        <h3 className="text-white font-semibold mb-4">Task Distribution</h3>
                        <div className="flex items-center justify-between flex-1 min-h-[350px]">
                          <ResponsiveContainer width="50%" height="100%">
                            <PieChart>
                              <Pie
                                data={taskDistribution}
                                cx="50%"
                                cy="50%"
                                innerRadius={40}
                                outerRadius={70}
                                paddingAngle={5}
                                dataKey="value"
                              >
                                {taskDistribution.map((entry, index) => (
                                  <Cell key={`cell-${index}`} fill={entry.color} />
                                ))}
                              </Pie>
                            </PieChart>
                          </ResponsiveContainer>
                          <div className="space-y-3">
                            {taskDistribution.map((item, index) => (
                              <motion.div
                                key={index}
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: index * 0.1 }}
                                className="flex items-center gap-2"
                              >
                                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                                <span className="text-gray-400 text-sm">{item.name}</span>
                                <span className="text-white font-semibold ml-auto">{item.value}</span>
                              </motion.div>
                            ))}
                          </div>
                        </div>
                      </Card>
                    </motion.div>
                  </TabsContent>
                </Tabs>
              </motion.div>
            </div>

            {/* Right Column: Priority, Activity, Tasks */}
            <div className="w-full xl:w-[400px] flex flex-col gap-6">

              {/* Priority Breakdown */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="mb-6"
              >
                <Card className="bg-gradient-to-br from-[#1e1e2e] to-[#1a1a28] border-[#2a2a3e] p-6 rounded-2xl">
                  <h3 className="text-white font-semibold mb-4">Priority Breakdown</h3>
                  <div className="space-y-4">
                    {priorityData.map((item, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.5 + index * 0.1 }}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-gray-400 text-sm">{item.name} Priority</span>
                          <span className="text-white font-semibold">{item.value} tasks</span>
                        </div>
                        <div className="relative h-2 bg-[#0a0a0f] rounded-full overflow-hidden">
                          <motion.div
                            className="absolute top-0 left-0 h-full rounded-full"
                            style={{ backgroundColor: item.fill }}
                            initial={{ width: 0 }}
                            animate={{ width: `${(item.value / 48) * 100}%` }}
                            transition={{ delay: 0.6 + index * 0.1, duration: 0.8 }}
                          />
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </Card>
              </motion.div>

              {/* Recent Activity */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="mb-6"
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-white font-semibold">Team Activity</h3>
                  <Activity className="w-5 h-5 text-purple-400" />
                </div>
                <Card className="bg-gradient-to-br from-[#1e1e2e] to-[#1a1a28] border-[#2a2a3e] rounded-2xl overflow-hidden">
                  {teamActivity.map((activity: any, index: number) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.7 + index * 0.1 }}
                      className="p-4 border-b border-[#2a2a3e] last:border-0"
                    >
                      <div className="flex items-center gap-3">
                        <Avatar className="w-10 h-10">
                          <AvatarFallback className="bg-gradient-to-br from-purple-500 to-purple-700 text-white text-xs">
                            {(activity.user?.name || 'U').split(' ').map((n: string) => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <p className="text-white text-sm">
                            <span className="font-semibold">{activity.user?.name || 'Someone'}</span>
                            {' '}<span className="text-gray-400">{activity.action.toLowerCase().replace('_', ' ')}</span>
                            {' '}<span className="text-purple-400">{activity.details}</span>
                          </p>
                          <span className="text-gray-500 text-xs">{activity.createdAt}</span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </Card>
              </motion.div>

              {/* Recent Tasks */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-white font-semibold">Recent Tasks</h3>
                  <button
                    onClick={() => navigate('/tasks')}
                    className="text-purple-400 text-sm hover:text-purple-300"
                  >
                    View All
                  </button>
                </div>

                <div className="space-y-3">
                  {recentTasks.map((task: any, index: number) => (
                    <motion.div
                      key={task.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.8 + index * 0.1 }}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <Card
                        onClick={() => navigate(`/task/${task.id}`)}
                        className="bg-gradient-to-br from-[#1e1e2e] to-[#1a1a28] border-[#2a2a3e] p-4 rounded-2xl cursor-pointer hover:border-purple-500/50 transition-colors"
                      >
                        <div className="flex items-start justify-between mb-3">
                          <h4 className="text-white font-medium">{task.title}</h4>
                          <span className={`text-xs px-2 py-1 rounded-lg border ${getPriorityColor(task.priority?.toLowerCase())}`}>
                            {task.priority}
                          </span>
                        </div>

                        {task.progress > 0 && (
                          <div className="mb-3">
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-gray-400 text-xs">Progress</span>
                              <span className="text-purple-400 text-xs font-semibold">{task.progress}%</span>
                            </div>
                            <Progress value={task.progress} className="h-1.5 bg-[#0a0a0f]" />
                          </div>
                        )}

                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Avatar className="w-6 h-6">
                              <AvatarFallback className="text-xs bg-gray-700">{(task.assignedTo?.name || 'U').split(' ').map((n: string) => n[0]).join('')}</AvatarFallback>
                            </Avatar>
                            <span className="text-gray-400 text-sm">{task.assignedTo?.name || 'Unassigned'}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-gray-500 text-xs">{task.dueDate || task.deadline}</span>
                            <span className={`text-xs px-2 py-1 rounded-lg ${getStatusColor(task.status?.toLowerCase())}`}>
                              {task.status?.replace('_', ' ').toLowerCase()}
                            </span>
                          </div>
                        </div>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            </div>

          </div>
        </div>
      </div>
    </PullToRefresh>
  );
}
