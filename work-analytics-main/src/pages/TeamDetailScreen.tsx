import { useNavigate, useParams } from 'react-router';
import { ArrowLeft, Mail, Phone, Calendar, TrendingUp, CheckCircle2 } from 'lucide-react';
import { Card } from '../components/ui/card';
import { Avatar, AvatarFallback } from '../components/ui/avatar';
import { Progress } from '../components/ui/progress';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend } from 'recharts';

const assignedTasks = [
  { id: 1, title: 'Update API Documentation', status: 'in-progress', deadline: '2026-02-22' },
  { id: 2, title: 'Fix Login Bug', status: 'in-progress', deadline: '2026-02-21' },
  { id: 3, title: 'Code Review Sprint 12', status: 'pending', deadline: '2026-02-24' },
  { id: 4, title: 'Update Dependencies', status: 'completed', deadline: '2026-02-26' },
];

import { useTeamMember, useTasks, useUserAnalytics } from '../api';

export function TeamDetailScreen() {
  const navigate = useNavigate();
  const { id } = useParams();
  const memberId = id || '';

  const { data: member, isLoading: isMemberLoading } = useTeamMember(memberId);
  const { data: tasksData, isLoading: isTasksLoading } = useTasks({ assignedTo: memberId });
  const { data: analytics } = useUserAnalytics(memberId);

  const assignedTasks = tasksData || [];

  // Use analytics data for distribution if available, otherwise member summary
  const taskStatusData = analytics?.distribution ? [
    { name: 'Completed', value: analytics.distribution.completed || 0, color: '#10b981' },
    { name: 'In Progress', value: analytics.distribution.in_progress || member?.activeTasks || 0, color: '#9b87f5' },
    { name: 'Pending', value: analytics.distribution.pending || 0, color: '#6b7280' },
  ] : [
    { name: 'Completed', value: member?.completedTasks || 0, color: '#10b981' },
    { name: 'Active', value: member?.activeTasks || 0, color: '#9b87f5' },
    { name: 'Other', value: 0, color: '#6b7280' },
  ];

  if (isMemberLoading) {
    return <div className="min-h-screen flex items-center justify-center dark:bg-[#0a0a0f] text-gray-500">Loading profile...</div>;
  }

  if (!member) {
    return <div className="min-h-screen flex items-center justify-center dark:bg-[#0a0a0f] text-gray-500">Profile not found.</div>;
  }

  const getStatusColor = (status: string) => {
    const s = status.toLowerCase();
    if (s.includes('completed') || s.includes('done')) return 'bg-green-500/20 text-green-400';
    if (s.includes('progress')) return 'bg-purple-500/20 text-purple-400';
    return 'bg-gray-500/20 text-gray-400';
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0a0a0f] pb-20">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 pt-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={() => navigate(-1)}
            className="w-10 h-10 rounded-xl bg-white dark:bg-[#12121c] border border-gray-200 dark:border-[#2a2a3e] flex items-center justify-center text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white dark:hover:bg-[#1a1a28] shadow-sm transition-all"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-gray-900 dark:text-white text-2xl font-bold tracking-tight">Team Member Profile</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Profile Info */}
          <div className="lg:col-span-1">
            <div className="sticky top-6 space-y-6">
              {/* Profile Card */}
              <Card className="bg-white dark:bg-[#12121c] border-gray-200 dark:border-[#2a2a3e] p-8 rounded-2xl relative overflow-hidden shadow-sm">
                <div className="absolute top-0 right-0 w-32 h-32 bg-purple-100 dark:bg-purple-500/10 rounded-full blur-3xl" />

                <div className="relative flex flex-col items-center text-center mb-6">
                  <Avatar className="w-28 h-28 border-4 border-white dark:border-[#1e1e2e] shadow-xl mb-4">
                    <AvatarFallback className="bg-gradient-to-br from-purple-500 to-purple-700 text-white text-3xl font-bold">
                      {member.name?.[0] || 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <h2 className="text-gray-900 dark:text-white text-2xl font-bold tracking-tight mb-1">{member.name}</h2>
                  <p className="text-purple-600 dark:text-purple-400 font-medium mb-4">{member.designation || member.role || 'Member'}</p>

                  <div className="flex flex-col items-center gap-2 mb-2 bg-green-50 dark:bg-green-500/10 border border-green-100 dark:border-green-500/20 rounded-xl py-3 px-6 w-full">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="w-5 h-5 text-green-600 dark:text-green-400" />
                      <span className="text-green-700 dark:text-green-400 text-xl font-bold">{member.performanceScore || 0}%</span>
                    </div>
                    <span className="text-green-600 dark:text-green-500 text-sm font-medium">Overall Performance</span>
                  </div>
                </div>

                <div className="space-y-4 mb-6 pt-6 border-t border-gray-100 dark:border-[#2a2a3e]">
                  <div className="flex items-center gap-3 text-gray-500 dark:text-gray-400 group">
                    <div className="w-10 h-10 rounded-xl bg-gray-50 dark:bg-[#1a1a28] flex items-center justify-center group-hover:bg-purple-50 dark:group-hover:bg-purple-500/20 transition-colors">
                      <Mail className="w-5 h-5 group-hover:text-purple-500 transition-colors" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs uppercase tracking-wider font-bold mb-0.5">Email</span>
                      <span className="text-gray-900 dark:text-white text-sm font-medium">{member.email}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-gray-500 dark:text-gray-400 group">
                    <div className="w-10 h-10 rounded-xl bg-gray-50 dark:bg-[#1a1a28] flex items-center justify-center group-hover:bg-blue-50 dark:group-hover:bg-blue-500/20 transition-colors">
                      <Phone className="w-5 h-5 group-hover:text-blue-500 transition-colors" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs uppercase tracking-wider font-bold mb-0.5">Phone</span>
                      <span className="text-gray-900 dark:text-white text-sm font-medium">{member.phone}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-gray-500 dark:text-gray-400 group">
                    <div className="w-10 h-10 rounded-xl bg-gray-50 dark:bg-[#1a1a28] flex items-center justify-center group-hover:bg-green-50 dark:group-hover:bg-green-500/20 transition-colors">
                      <Calendar className="w-5 h-5 group-hover:text-green-500 transition-colors" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs uppercase tracking-wider font-bold mb-0.5">Joined</span>
                      <span className="text-gray-900 dark:text-white text-sm font-medium">{member.joinDate}</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-50 dark:bg-[#0a0a0f] border border-gray-100 dark:border-[#2a2a3e] rounded-xl p-4 text-center">
                    <p className="text-gray-500 dark:text-gray-400 text-xs font-bold uppercase tracking-wider mb-2">Completed</p>
                    <p className="text-gray-900 dark:text-white text-3xl font-bold tracking-tight">{member.completedTasks || 0}</p>
                  </div>
                  <div className="bg-gray-50 dark:bg-[#0a0a0f] border border-gray-100 dark:border-[#2a2a3e] rounded-xl p-4 text-center">
                    <p className="text-gray-500 dark:text-gray-400 text-xs font-bold uppercase tracking-wider mb-2">Active</p>
                    <p className="text-purple-600 dark:text-purple-400 text-3xl font-bold tracking-tight">{member.activeTasks || 0}</p>
                  </div>
                </div>
              </Card>
            </div>
          </div>

          {/* Right Column - Stats and Tasks */}
          <div className="lg:col-span-2 space-y-6">
            {/* Productivity Chart */}
            <Card className="bg-white dark:bg-[#12121c] border-gray-200 dark:border-[#2a2a3e] p-6 lg:p-8 rounded-2xl shadow-sm">
              <h3 className="text-gray-900 dark:text-white font-bold text-xl mb-6 tracking-tight">Task Distribution</h3>
              <div className="flex flex-col md:flex-row items-center gap-8">
                <div className="w-full md:w-1/2">
                  <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                      <Pie
                        data={taskStatusData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {taskStatusData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Legend
                        verticalAlign="bottom"
                        height={36}
                        formatter={(value) => <span className="text-gray-700 dark:text-gray-400 text-sm font-medium ml-1">{value}</span>}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="w-full md:w-1/2 flex flex-col gap-4">
                  {taskStatusData.map((status, index) => (
                    <div key={index} className="flex items-center justify-between p-4 rounded-xl border border-gray-100 dark:border-[#2a2a3e] bg-gray-50 dark:bg-[#1a1a28]/50">
                      <div className="flex items-center gap-3">
                        <div className="w-3 h-3 rounded-full shadow-sm" style={{ backgroundColor: status.color }}></div>
                        <span className="text-gray-700 dark:text-gray-300 font-medium">{status.name}</span>
                      </div>
                      <span className="text-gray-900 dark:text-white font-bold">{status.value} Tasks</span>
                    </div>
                  ))}
                </div>
              </div>
            </Card>

            {/* Assigned Tasks */}
            <Card className="bg-white dark:bg-[#12121c] border-gray-200 dark:border-[#2a2a3e] p-6 lg:p-8 rounded-2xl shadow-sm">
              <h3 className="text-gray-900 dark:text-white font-bold text-xl mb-6 tracking-tight">Current Assigned Tasks</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {assignedTasks.length === 0 ? (
                  <div className="col-span-full py-10 text-center text-gray-500 font-medium bg-gray-50 dark:bg-[#1a1a28]/30 rounded-xl border border-dashed border-gray-200 dark:border-[#2a2a3e]">No tasks assigned currently.</div>
                ) : assignedTasks.map((task: any) => (
                  <div
                    key={task.id}
                    onClick={() => navigate(`/task/${task.id}`)}
                    className="bg-gray-50 dark:bg-[#1a1a28]/50 border border-gray-200 dark:border-[#2a2a3e] p-5 rounded-xl cursor-pointer hover:border-purple-200 dark:hover:border-purple-500/50 hover:shadow-md transition-all group"
                  >
                    <div className="flex flex-col h-full">
                      <div className="flex items-start justify-between mb-4">
                        <span className={`text-xs px-3 py-1 rounded-md font-bold uppercase tracking-wider ${task.status === 'completed' ? 'bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-400' :
                          task.status === 'in-progress' ? 'bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-400' :
                            'bg-gray-200 text-gray-700 dark:bg-gray-500/20 dark:text-gray-400'
                          }`}>
                          {task.status.replace('-', ' ')}
                        </span>
                      </div>
                      <h4 className="text-gray-900 dark:text-white font-bold mb-2 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">{task.title}</h4>
                      <div className="mt-auto flex items-center text-gray-500 dark:text-gray-400 text-sm font-medium">
                        <Calendar className="w-4 h-4 mr-2" />
                        Due: {task.dueDate || task.deadline || 'No date'}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
