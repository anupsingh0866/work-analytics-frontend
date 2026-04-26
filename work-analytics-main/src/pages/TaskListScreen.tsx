import { useState } from 'react';
import { motion, Reorder, AnimatePresence } from 'motion/react';
import { Plus, Filter, Search, SortAsc, Calendar, User, Target, X } from 'lucide-react';
import { useNavigate } from 'react-router';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Avatar, AvatarFallback } from '../components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import { Progress } from '../components/ui/progress';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel
} from '../components/ui/dropdown-menu';

import { useTasks, useProfile } from '../api';

type FilterType = {
  priority: string[];
  status: string[];
  sortBy: 'dueDate' | 'priority' | 'name' | 'progress';
};

export function TaskListScreen() {
  const navigate = useNavigate();
  const { data: profile } = useProfile();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('my-tasks');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<FilterType>({
    priority: [],
    status: [],
    sortBy: 'dueDate',
  });

  const { data: myTasksData, isLoading: isLoadingMy } = useTasks({
    assignedTo: profile?.id,
    search: searchQuery,
    priority: filters.priority.join(','),
    status: filters.status.join(','),
    sortBy: filters.sortBy === 'dueDate' ? 'dueDate' : (filters.sortBy as any),
  });

  const { data: teamTasksData, isLoading: isLoadingTeam } = useTasks({
    search: searchQuery,
    priority: filters.priority.join(','),
    status: filters.status.join(','),
    sortBy: filters.sortBy === 'dueDate' ? 'dueDate' : (filters.sortBy as any),
  });

  const myTasks = myTasksData?.items || [];
  const teamTasks = teamTasksData?.items || [];
  const isLoading = activeTab === 'my-tasks' ? isLoadingMy : isLoadingTeam;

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
      case 'to-do': return 'bg-gray-500/20 text-gray-400';
      case 'in-progress': return 'bg-purple-500/20 text-purple-400';
      case 'in-review': return 'bg-blue-500/20 text-blue-400';
      case 'in-qa': return 'bg-yellow-500/20 text-yellow-400';
      case 'in-uat': return 'bg-orange-500/20 text-orange-400';
      case 'ready-for-release': return 'bg-cyan-500/20 text-cyan-400';
      case 'done': return 'bg-green-500/20 text-green-400';
      // Legacy support
      case 'pending': return 'bg-gray-500/20 text-gray-400';
      case 'completed': return 'bg-green-500/20 text-green-400';
      default: return 'bg-gray-500/20 text-gray-400';
    }
  };

  const toggleFilter = (type: 'priority' | 'status', value: string) => {
    setFilters(prev => ({
      ...prev,
      [type]: prev[type].includes(value)
        ? prev[type].filter(v => v !== value)
        : [...prev[type], value],
    }));
  };

  const tasks = activeTab === 'my-tasks' ? myTasks : teamTasks;

  const TaskCard = ({ task, index }: { task: typeof myTasks[0], index: number }) => (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      transition={{ delay: index * 0.05 }}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      layout
    >
      <Card
        onClick={() => navigate(`/task/${task.id}`)}
        className="bg-white dark:bg-gradient-to-br dark:from-[#1e1e2e] dark:to-[#1a1a28] border-gray-200 dark:border-[#2a2a3e] p-4 rounded-2xl cursor-pointer hover:border-purple-500/50 transition-colors"
      >
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <h4 className="text-white font-medium mb-1">{task.title}</h4>
            <Badge className="text-xs bg-purple-500/10 text-purple-400 border-purple-500/20">
              {task.category}
            </Badge>
          </div>
          <span className={`text-xs px-2 py-1 rounded-lg border ${getPriorityColor(task.priority)} flex-shrink-0 ml-2`}>
            {task.priority}
          </span>
        </div>

        {task.progress > 0 && task.progress < 100 && (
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
            <Avatar className="w-7 h-7">
              <AvatarFallback className="text-xs bg-gray-700">{(task.assignedTo?.name || 'U').split(' ').map((n: string) => n[0]).join('')}</AvatarFallback>
            </Avatar>
            <span className="text-gray-400 text-sm">{task.assignedTo?.name || 'Unassigned'}</span>
          </div>
          <div className="flex flex-col items-end gap-1">
            <div className="flex items-center gap-1">
              <Calendar className="w-3 h-3 text-gray-500" />
              <span className="text-gray-500 text-xs">{task.dueDate || task.deadline}</span>
            </div>
            <span className={`text-xs px-2 py-0.5 rounded-lg ${getStatusColor(task.status?.toLowerCase())}`}>
              {task.status?.replace('_', ' ').toLowerCase()}
            </span>
          </div>
        </div>
      </Card>
    </motion.div>
  );

  const activeFiltersCount = filters.priority.length + filters.status.length;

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
            <h1 className="text-gray-900 dark:text-white text-3xl font-bold tracking-tight">Tasks</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm font-medium">Prioritize, manage, and track progress</p>
          </div>

          {/* Main Controls row */}
          <div className="flex items-center gap-3 w-full md:w-auto flex-wrap">
            <div className="relative flex-1 md:w-64">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <Input
                type="text"
                placeholder="Search tasks..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 h-11 bg-white dark:bg-[#12121c] border-gray-200 dark:border-[#2a2a3e] text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 rounded-xl focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all text-sm"
              />
            </div>

            <Button
              onClick={() => setShowFilters(!showFilters)}
              className="h-11 w-11 bg-white dark:bg-[#12121c] border-gray-200 dark:border-[#2a2a3e] text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#1e1e2e] rounded-xl p-0 relative transition-colors shadow-sm"
            >
              <Filter className="w-5 h-5" />
              {activeFiltersCount > 0 && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-2 -right-2 w-5 h-5 bg-purple-500 rounded-full flex items-center justify-center text-xs text-white font-bold border-2 border-[#12121c]"
                >
                  {activeFiltersCount}
                </motion.div>
              )}
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button className="h-11 w-11 bg-white dark:bg-[#12121c] border-gray-200 dark:border-[#2a2a3e] text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#1e1e2e] rounded-xl p-0 transition-colors shadow-sm">
                  <SortAsc className="w-5 h-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="bg-white dark:bg-[#1e1e2e] border-gray-200 dark:border-[#2a2a3e] text-gray-900 dark:text-white rounded-xl shadow-lg" align="end" sideOffset={8}>
                <DropdownMenuLabel>Sort by</DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-gray-200 dark:bg-[#2a2a3e]" />
                <DropdownMenuItem onClick={() => setFilters(prev => ({ ...prev, sortBy: 'dueDate' }))} className="focus:bg-gray-100 dark:focus:bg-[#2a2a3e] cursor-pointer rounded-lg mx-1 my-0.5">
                  <Calendar className="w-4 h-4 mr-2 text-gray-500" />
                  Deadline
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setFilters(prev => ({ ...prev, sortBy: 'priority' }))} className="focus:bg-gray-100 dark:focus:bg-[#2a2a3e] cursor-pointer rounded-lg mx-1 my-0.5">
                  <Target className="w-4 h-4 mr-2 text-gray-500" />
                  Priority
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setFilters(prev => ({ ...prev, sortBy: 'name' }))} className="focus:bg-gray-100 dark:focus:bg-[#2a2a3e] cursor-pointer rounded-lg mx-1 my-0.5">
                  <SortAsc className="w-4 h-4 mr-2 text-gray-500" />
                  Name
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setFilters(prev => ({ ...prev, sortBy: 'progress' }))} className="focus:bg-gray-100 dark:focus:bg-[#2a2a3e] cursor-pointer rounded-lg mx-1 my-0.5">
                  <Target className="w-4 h-4 mr-2 text-gray-500" />
                  Progress
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <Button
              onClick={() => navigate('/create-task')}
              className="bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white rounded-xl h-11 px-5 shadow-sm shadow-purple-500/20 font-medium transition-all"
            >
              <Plus className="w-5 h-5 mr-2" />
              New Task
            </Button>
          </div>
        </motion.div>

        {/* Filter Panel content remains structurally similar but adapted colors */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden mb-6"
            >
              <Card className="bg-white dark:bg-[#12121c] border-gray-200 dark:border-[#2a2a3e] shadow-sm p-5 rounded-2xl">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-gray-900 dark:text-white font-bold">Filter Options</h3>
                  {activeFiltersCount > 0 && (
                    <Button
                      onClick={() => setFilters({ priority: [], status: [], sortBy: 'dueDate' })}
                      variant="ghost"
                      size="sm"
                      className="text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 hover:bg-purple-50 dark:hover:bg-purple-500/10 h-8 font-medium transition-colors"
                    >
                      Clear all filters
                    </Button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="text-gray-500 dark:text-gray-400 text-xs font-semibold uppercase tracking-wider mb-3 block">Priority</label>
                    <div className="flex gap-2 flex-wrap">
                      {['high', 'medium', 'low'].map(priority => (
                        <motion.button
                          key={priority}
                          whileTap={{ scale: 0.97 }}
                          onClick={() => toggleFilter('priority', priority)}
                          className={`px-4 py-2 rounded-xl text-sm font-medium border transition-all ${filters.priority.includes(priority)
                            ? 'bg-purple-100 text-purple-700 border-purple-200 dark:bg-purple-500/20 dark:text-purple-300 dark:border-purple-500/40 shadow-sm'
                            : 'bg-gray-50 text-gray-600 border-gray-200 hover:border-gray-300 dark:bg-[#0a0a0f] dark:text-gray-400 dark:border-[#2a2a3e] dark:hover:border-gray-600'
                            }`}
                        >
                          {priority.charAt(0).toUpperCase() + priority.slice(1)}
                        </motion.button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-gray-500 dark:text-gray-400 text-xs font-semibold uppercase tracking-wider mb-3 block">Status</label>
                    <div className="flex gap-2 flex-wrap">
                      {[
                        { value: 'to-do', label: 'To Do' },
                        { value: 'in-progress', label: 'In Progress' },
                        { value: 'in-review', label: 'In Review' },
                        { value: 'in-qa', label: 'In QA' },
                        { value: 'done', label: 'Done' }
                      ].map(status => (
                        <motion.button
                          key={status.value}
                          whileTap={{ scale: 0.97 }}
                          onClick={() => toggleFilter('status', status.value)}
                          className={`px-4 py-2 rounded-xl text-sm font-medium border transition-all ${filters.status.includes(status.value)
                            ? 'bg-purple-100 text-purple-700 border-purple-200 dark:bg-purple-500/20 dark:text-purple-300 dark:border-purple-500/40 shadow-sm'
                            : 'bg-gray-50 text-gray-600 border-gray-200 hover:border-gray-300 dark:bg-[#0a0a0f] dark:text-gray-400 dark:border-[#2a2a3e] dark:hover:border-gray-600'
                            }`}
                        >
                          {status.label}
                        </motion.button>
                      ))}
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Tabs and Grid Area */}
        <Tabs defaultValue="my-tasks" className="w-full" onValueChange={setActiveTab}>
          <TabsList className="bg-gray-200 dark:bg-[#12121c] border border-gray-300 dark:border-[#2a2a3e] rounded-xl p-1 mb-6 max-w-sm">
            <TabsTrigger
              value="my-tasks"
              className="flex-1 data-[state=active]:bg-white dark:data-[state=active]:bg-[#1e1e2e] data-[state=active]:text-purple-600 dark:data-[state=active]:text-white data-[state=active]:shadow-sm rounded-lg py-2 font-medium transition-all"
            >
              My Tasks
              <Badge className="ml-2 bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-400">{myTasks.length}</Badge>
            </TabsTrigger>
            <TabsTrigger
              value="team-tasks"
              className="flex-1 data-[state=active]:bg-white dark:data-[state=active]:bg-[#1e1e2e] data-[state=active]:text-purple-600 dark:data-[state=active]:text-white data-[state=active]:shadow-sm rounded-lg py-2 font-medium transition-all"
            >
              Team Tasks
              <Badge className="ml-2 bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-400">{teamTasks.length}</Badge>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="my-tasks" className="mt-0 outline-none">
            <AnimatePresence mode="popLayout">
              {isLoading ? (
                <div className="col-span-full text-center py-20 text-gray-400">Loading tasks...</div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {myTasks.map((task: any, index: number) => (
                    <TaskCard key={task.id} task={task} index={index} />
                  ))}
                </div>
              )}
            </AnimatePresence>
            {!isLoading && myTasks.length === 0 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center py-24 border border-dashed border-gray-200 dark:border-[#2a2a3e] rounded-2xl bg-white/50 dark:bg-[#12121c]/50 mt-4"
              >
                <div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-[#1a1a24] mx-auto mb-4 flex items-center justify-center">
                  <Target className="w-8 h-8 text-gray-400 dark:text-gray-500" />
                </div>
                <h3 className="text-gray-900 dark:text-white text-lg font-bold">No tasks found</h3>
                <p className="text-gray-500 dark:text-gray-400 mt-1">Try adjusting your filters or search query.</p>
              </motion.div>
            )}
          </TabsContent>

          <TabsContent value="team-tasks" className="mt-0 outline-none">
            <AnimatePresence mode="popLayout">
              {isLoading ? (
                <div className="col-span-full text-center py-20 text-gray-400">Loading tasks...</div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {teamTasks.map((task: any, index: number) => (
                    <TaskCard key={task.id} task={task} index={index} />
                  ))}
                </div>
              )}
            </AnimatePresence>
            {!isLoading && teamTasks.length === 0 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center py-24 border border-dashed border-gray-200 dark:border-[#2a2a3e] rounded-2xl bg-white/50 dark:bg-[#12121c]/50 mt-4"
              >
                <div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-[#1a1a24] mx-auto mb-4 flex items-center justify-center">
                  <Target className="w-8 h-8 text-gray-400 dark:text-gray-500" />
                </div>
                <h3 className="text-gray-900 dark:text-white text-lg font-bold">No tasks found</h3>
                <p className="text-gray-500 dark:text-gray-400 mt-1">Try adjusting your filters or search query.</p>
              </motion.div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
