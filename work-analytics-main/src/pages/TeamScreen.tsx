import { useState } from 'react';
import { motion } from 'motion/react';
import { Search, TrendingUp, TrendingDown, Award, Target, Activity, Users as UsersIcon } from 'lucide-react';
import { useNavigate } from 'react-router';
import { Card } from '../components/ui/card';
import { Avatar, AvatarFallback } from '../components/ui/avatar';
import { Input } from '../components/ui/input';
import { Progress } from '../components/ui/progress';
import { Badge } from '../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip, Legend } from 'recharts';

import { useTeam, useDashboardStats, useTeamPerformance } from '../api';

export function TeamScreen() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeView, setActiveView] = useState('members');

  const { data: teamMembersData, isLoading: isTeamLoading } = useTeam();
  const { data: stats } = useDashboardStats();
  const { data: perfCharts } = useTeamPerformance();

  const teamMembers = teamMembersData || [];

  const getPerformanceColor = (performance: number) => {
    if (performance >= 90) return 'text-green-400';
    if (performance >= 75) return 'text-yellow-400';
    return 'text-red-400';
  };

  const getPerformanceBg = (performance: number) => {
    if (performance >= 90) return 'bg-green-500/20';
    if (performance >= 75) return 'bg-yellow-500/20';
    return 'bg-red-500/20';
  };

  const filteredMembers = teamMembers.filter((member: any) =>
    (member.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (member.role || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (member.designation || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  const avgPerformance = Math.round(teamMembers.reduce((acc: number, m: any) => acc + (m.performanceScore || 0), 0) / (teamMembers.length || 1));
  const totalTasks = teamMembers.reduce((acc: number, m: any) => acc + (m.activeTasks || 0) + (m.completedTasks || 0), 0);
  const completedTasks = teamMembers.reduce((acc: number, m: any) => acc + (m.completedTasks || 0), 0);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0a0a0f] pb-20">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 pt-8">
        {/* Header */}
        <motion.div
          className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div>
            <h1 className="text-gray-900 dark:text-white text-3xl font-bold tracking-tight">Team</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm font-medium">Manage members and view performance analytics</p>
          </div>

          {/* Search */}
          <div className="relative w-full md:w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <Input
              type="text"
              placeholder="Search team members..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 h-11 bg-white dark:bg-[#12121c] border-gray-200 dark:border-[#2a2a3e] text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 rounded-xl focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all text-sm shadow-sm"
            />
          </div>
        </motion.div>

        {/* Team Stats Overview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8"
        >
          <Card className="bg-white dark:bg-[#12121c] border-gray-200 dark:border-[#2a2a3e] p-5 rounded-2xl shadow-sm hover:shadow-md transition-shadow group flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-purple-50 dark:bg-purple-500/10 flex items-center justify-center group-hover:bg-purple-100 dark:group-hover:bg-purple-500/20 transition-colors">
              <UsersIcon className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">Members</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white leading-tight">{teamMembers.length}</p>
            </div>
          </Card>

          <Card className="bg-white dark:bg-[#12121c] border-gray-200 dark:border-[#2a2a3e] p-5 rounded-2xl shadow-sm hover:shadow-md transition-shadow group flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-green-50 dark:bg-green-500/10 flex items-center justify-center group-hover:bg-green-100 dark:group-hover:bg-green-500/20 transition-colors">
              <Target className="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">Avg Performance</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white leading-tight">{avgPerformance}%</p>
            </div>
          </Card>

          <Card className="bg-white dark:bg-[#12121c] border-gray-200 dark:border-[#2a2a3e] p-5 rounded-2xl shadow-sm hover:shadow-md transition-shadow group flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center group-hover:bg-blue-100 dark:group-hover:bg-blue-500/20 transition-colors">
              <Activity className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">Tasks Done</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white leading-tight">{completedTasks}/{totalTasks}</p>
            </div>
          </Card>
        </motion.div>

        {/* View Tabs */}
        <Tabs defaultValue="members" className="w-full mb-6" data-value={activeView} onValueChange={(v) => setActiveView(v)}>
          <TabsList className="bg-gray-200 dark:bg-[#12121c] border border-gray-300 dark:border-[#2a2a3e] rounded-xl p-1 mb-8 max-w-[400px]">
            <TabsTrigger
              value="members"
              className="flex-1 data-[state=active]:bg-white dark:data-[state=active]:bg-[#1e1e2e] data-[state=active]:text-purple-600 dark:data-[state=active]:text-white data-[state=active]:shadow-sm rounded-lg py-2 font-medium transition-all"
            >
              Members
            </TabsTrigger>
            <TabsTrigger
              value="analytics"
              className="flex-1 data-[state=active]:bg-white dark:data-[state=active]:bg-[#1e1e2e] data-[state=active]:text-purple-600 dark:data-[state=active]:text-white data-[state=active]:shadow-sm rounded-lg py-2 font-medium transition-all"
            >
              Analytics
            </TabsTrigger>
          </TabsList>

          <TabsContent value="members" className="mt-0 outline-none">
            {/* Team Members Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xlg:grid-cols-3 gap-6">
              {isTeamLoading ? (
                <div className="col-span-full py-20 text-center text-gray-500">Loading team members...</div>
              ) : filteredMembers.map((member: any, index: number) => {
                const userInitials = (member.name?.[0] || 'U') + (member.name?.split(' ')?.[1]?.[0] || '');
                const performance = member.performanceScore || 0;
                const completed = member.completedTasks || 0;
                const total = (member.activeTasks || 0) + completed;
                const role = member.designation || member.role || 'Member';
                const streak = member.streak || 0;
                const badges = member.badges || ['🔥'];

                return (
                  <motion.div
                    key={member.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.05, duration: 0.2 }}
                    className="h-full"
                  >
                    <Card
                      onClick={() => navigate(`/team/${member.id}`)}
                      className="h-full bg-white dark:bg-[#12121c] border-gray-200 dark:border-[#2a2a3e] p-6 rounded-2xl cursor-pointer hover:border-purple-500/50 hover:shadow-xl hover:shadow-purple-500/5 transition-all flex flex-col group"
                    >
                      <div className="flex items-start gap-5 mb-5">
                        <motion.div>
                          <Avatar className="w-16 h-16 border-2 border-purple-100 dark:border-purple-500/30 group-hover:border-purple-500 transition-colors">
                            <AvatarFallback className="bg-gradient-to-br from-purple-500 to-purple-600 text-white text-xl shadow-md">
                              {userInitials}
                            </AvatarFallback>
                          </Avatar>
                        </motion.div>
                        <div className="flex-1 pt-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="text-gray-900 dark:text-white font-bold text-lg group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">{member.name}</h3>
                            {streak >= 7 && (
                              <Badge className="bg-orange-50 text-orange-600 border-orange-200 dark:bg-orange-500/10 dark:text-orange-400 dark:border-orange-500/20 text-[10px] px-2 py-0.5 rounded-md font-bold uppercase tracking-wider shadow-sm">
                                🔥 {streak}
                              </Badge>
                            )}
                          </div>
                          <p className="text-gray-500 dark:text-gray-400 text-sm font-medium mb-3">{role}</p>
                          <div className="flex gap-1.5 flex-wrap">
                            {badges.map((badge: string, i: number) => (
                              <motion.span
                                key={i}
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ delay: 0.2 + i * 0.1 }}
                                className="text-lg bg-gray-50 dark:bg-[#1a1a28] p-1.5 rounded-lg border border-gray-100 dark:border-[#2a2a3e] shadow-sm"
                              >
                                {badge}
                              </motion.span>
                            ))}
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-1.5">
                          <div className={`flex items-center gap-1.5 ${getPerformanceColor(performance)}`}>
                            {performance >= 90 ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />}
                            <span className="font-bold text-xl">
                              {performance}%
                            </span>
                          </div>
                          <div className={`px-2.5 py-1 rounded-md ${getPerformanceBg(performance)}`}>
                            <span className={`text-xs font-bold uppercase tracking-wide ${getPerformanceColor(performance)}`}>
                              {performance >= 90 ? 'Excellent' : performance >= 75 ? 'Good' : 'Average'}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="mt-auto space-y-3 pt-4 border-t border-gray-100 dark:border-[#2a2a3e]">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-500 dark:text-gray-400 font-medium">Task Completion</span>
                          <span className="text-gray-900 dark:text-white font-bold bg-gray-100 dark:bg-[#1a1a28] px-2 py-1 rounded border border-gray-200 dark:border-[#2a2a3e]">
                            {completed} / {total}
                          </span>
                        </div>
                        <Progress
                          value={total > 0 ? (completed / total) * 100 : 0}
                          className="h-2 bg-gray-100 dark:bg-[#0a0a0f]"
                        />
                      </div>
                    </Card>
                  </motion.div>
                );
              })}
            </div>

            {filteredMembers.length === 0 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center py-20 border border-dashed border-gray-200 dark:border-[#2a2a3e] rounded-2xl bg-white/50 dark:bg-[#12121c]/50 mt-4"
              >
                <div className="w-20 h-20 rounded-full bg-gray-100 dark:bg-[#1a1a24] mx-auto mb-6 flex items-center justify-center">
                  <UsersIcon className="w-10 h-10 text-gray-400 dark:text-gray-500" />
                </div>
                <h3 className="text-gray-900 dark:text-white text-xl font-bold mb-2">No team members found</h3>
                <p className="text-gray-500 dark:text-gray-400 max-w-sm mx-auto">Try adjusting your search criteria to find who you're looking for.</p>
              </motion.div>
            )}
          </TabsContent>

          <TabsContent value="analytics" className="mt-0 outline-none">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Main Charts Column */}
              <div className="lg:col-span-2 space-y-6">
                {/* Performance Comparison */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <Card className="bg-white dark:bg-[#12121c] border-gray-200 dark:border-[#2a2a3e] p-6 rounded-2xl shadow-sm">
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-gray-900 dark:text-white font-bold text-lg">Performance Comparison</h3>
                      <Award className="w-5 h-5 text-purple-500 dark:text-purple-400" />
                    </div>
                    <ResponsiveContainer width="100%" height={280}>
                      <BarChart data={perfCharts?.teamComparison || []} margin={{ top: 10, right: 10, bottom: 0, left: -20 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#2a2a3e" vertical={false} />
                        <XAxis dataKey="name" stroke="#6b7280" tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} />
                        <YAxis stroke="#6b7280" tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} />
                        <Tooltip
                          contentStyle={{ backgroundColor: '#1e1e2e', border: '1px solid #2a2a3e', borderRadius: '12px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                          itemStyle={{ color: '#fff', fontSize: '14px', fontWeight: 'bold' }}
                          labelStyle={{ color: '#9ca3af', marginBottom: '4px' }}
                          cursor={{ fill: 'var(--tw-colors-gray-100)', opacity: 0.05 }}
                        />
                        <Bar dataKey="performance" radius={[6, 6, 0, 0]} maxBarSize={50} fill="#9b87f5" />
                      </BarChart>
                    </ResponsiveContainer>
                  </Card>
                </motion.div>

                {/* Team vs Individual Progress */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                >
                  <Card className="bg-white dark:bg-[#12121c] border-gray-200 dark:border-[#2a2a3e] p-6 rounded-2xl shadow-sm">
                    <h3 className="text-gray-900 dark:text-white font-bold text-lg mb-6">Weekly Trends</h3>
                    <ResponsiveContainer width="100%" height={240}>
                      <BarChart data={perfCharts?.weeklyTrends || []} margin={{ top: 10, right: 10, bottom: 0, left: -20 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#2a2a3e" vertical={false} />
                        <XAxis dataKey="week" stroke="#6b7280" tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} />
                        <YAxis stroke="#6b7280" tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} />
                        <Tooltip
                          contentStyle={{ backgroundColor: '#1e1e2e', border: '1px solid #2a2a3e', borderRadius: '12px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                          itemStyle={{ color: '#fff', fontSize: '14px', fontWeight: 'bold' }}
                          labelStyle={{ color: '#9ca3af', marginBottom: '4px' }}
                          cursor={{ fill: 'var(--tw-colors-gray-100)', opacity: 0.05 }}
                        />
                        <Legend wrapperStyle={{ paddingTop: '20px' }} iconType="circle" />
                        <Bar dataKey="team" fill="#9b87f5" radius={[4, 4, 0, 0]} name="Team Avg" maxBarSize={40} />
                        <Bar dataKey="individual" fill="#10b981" radius={[4, 4, 0, 0]} name="Your Score" maxBarSize={40} />
                      </BarChart>
                    </ResponsiveContainer>
                  </Card>
                </motion.div>
              </div>

              {/* Sidebar Column */}
              <div className="space-y-6">
                {/* Top Performers */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  <Card className="bg-white dark:bg-[#12121c] border-gray-200 dark:border-[#2a2a3e] p-6 rounded-2xl shadow-sm h-full flex flex-col">
                    <h3 className="text-gray-900 dark:text-white font-bold text-lg mb-6">Top Performers</h3>
                    <div className="space-y-4 flex-1">
                      {teamMembers
                        .sort((a: any, b: any) => (b.performanceScore || 0) - (a.performanceScore || 0))
                        .slice(0, 5)
                        .map((member: any, index: number) => {
                          const initials = (member.name?.[0] || 'U') + (member.name?.split(' ')?.[1]?.[0] || '');
                          const perf = member.performanceScore || 0;
                          const role = member.designation || member.role || 'Member';
                          return (
                            <motion.div
                              key={member.id}
                              initial={{ opacity: 0, x: -20 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: 0.3 + index * 0.1 }}
                              className="flex items-center gap-4 p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-[#1a1a28] transition-colors group cursor-pointer"
                              onClick={() => navigate(`/team/${member.id}`)}
                            >
                              <div className="relative">
                                <Avatar className="w-12 h-12 border-2 border-transparent group-hover:border-purple-500 transition-colors shadow-sm">
                                  <AvatarFallback className="bg-gradient-to-br from-gray-100 to-gray-200 dark:from-purple-500/20 dark:to-purple-600/20 text-gray-700 dark:text-white font-bold">
                                    {initials}
                                  </AvatarFallback>
                                </Avatar>
                                {index === 0 && (
                                  <div className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-yellow-100 dark:bg-yellow-500/20 border border-yellow-200 dark:border-yellow-500/50 flex items-center justify-center text-xs shadow-sm">
                                    🏆
                                  </div>
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <h4 className="text-gray-900 dark:text-white font-bold text-sm truncate group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">{member.name}</h4>
                                <p className="text-gray-500 dark:text-gray-400 text-xs truncate">{role}</p>
                              </div>
                              <div className="text-right flex-shrink-0">
                                <p className={`font-bold ${getPerformanceColor(perf)}`}>
                                  {perf}%
                                </p>
                                <p className="text-gray-500 dark:text-gray-400 text-xs">{member.completedTasks || 0} tasks</p>
                              </div>
                            </motion.div>
                          );
                        })}
                    </div>
                  </Card>
                </motion.div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
