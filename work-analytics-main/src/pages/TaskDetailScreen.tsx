import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate, useParams } from 'react-router';
import { ArrowLeft, User, Calendar, Flag, Clock, Plus, CheckCircle2, MessageSquare, Paperclip, Share2 } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Avatar, AvatarFallback } from '../components/ui/avatar';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Progress } from '../components/ui/progress';
import { Badge } from '../components/ui/badge';
import { toast } from 'sonner';

import { useTask, useTaskComments, useAddComment, useLogWork, useUpdateTaskStatus, useProfile, useTaskWorklogs } from '../api';

export function TaskDetailScreen() {
  const navigate = useNavigate();
  const { id } = useParams();
  const taskId = id || '1';

  const { data: task, isLoading: isTaskLoading } = useTask(taskId);
  const { data: commentsData } = useTaskComments(taskId);
  const { data: profile } = useProfile();

  const { data: worklogsData } = useTaskWorklogs(taskId);

  const updateStatusMutation = useUpdateTaskStatus();
  const addCommentMutation = useAddComment();
  const logWorkMutation = useLogWork();

  const [hours, setHours] = useState('');
  const [note, setNote] = useState('');
  const [newComment, setNewComment] = useState('');

  const comments = (commentsData as any)?.items || [];
  const currentStatus = task?.status || 'TO_DO';
  const progress = task?.progress || 0;

  const getPriorityColor = (priority: string) => {
    const p = priority?.toLowerCase() || '';
    switch (p) {
      case 'high':
      case 'critical':
        return 'bg-red-500/20 text-red-400 border-red-500/30';
      case 'medium':
        return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'low':
        return 'bg-green-500/20 text-green-400 border-green-500/30';
      default:
        return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  const getStatusConfig = (status: string) => {
    const s = status?.toLowerCase() || '';
    switch (s) {
      case 'to_do':
      case 'todo':
      case 'pending':
        return { label: 'To Do', color: 'bg-gray-500/20 border-gray-500/30 text-gray-400 hover:bg-gray-500/30' };
      case 'in_progress':
      case 'in-progress':
        return { label: 'In Progress', color: 'bg-purple-500/20 border-purple-500/30 text-purple-400 hover:bg-purple-500/30' };
      case 'in_review':
      case 'in-review':
        return { label: 'In Review', color: 'bg-blue-500/20 border-blue-500/30 text-blue-400 hover:bg-blue-500/30' };
      case 'in_qa':
      case 'in-qa':
        return { label: 'In QA', color: 'bg-yellow-500/20 border-yellow-500/30 text-yellow-400 hover:bg-yellow-500/30' };
      case 'completed':
      case 'done':
        return { label: 'Done', color: 'bg-green-500/20 border-green-500/30 text-green-400 hover:bg-green-500/30' };
      default:
        return { label: status?.replace('_', ' '), color: 'bg-gray-500/20 border-gray-500/30 text-gray-400' };
    }
  };

  const handleStatusChange = async (newStatus: string) => {
    try {
      await updateStatusMutation.mutateAsync({ id: taskId, status: newStatus });
      toast.success(`Status updated to ${getStatusConfig(newStatus).label}`);
    } catch (error: any) {
      toast.error(error.message || 'Failed to update status');
    }
  };

  const handleLogWork = async () => {
    if (hours && note) {
      try {
        await logWorkMutation.mutateAsync({
          taskId,
          hours: Number(hours),
          description: note
        });
        toast.success(`Logged ${hours} hours of work`);
        setHours('');
        setNote('');
      } catch (error: any) {
        toast.error(error.message || 'Failed to log work');
      }
    }
  };

  const handleAddComment = async () => {
    if (newComment.trim()) {
      try {
        await addCommentMutation.mutateAsync({
          taskId,
          comment: newComment
        });
        toast.success('Comment added successfully');
        setNewComment('');
      } catch (error: any) {
        toast.error(error.message || 'Failed to add comment');
      }
    }
  };

  if (isTaskLoading) {
    return <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-[#0a0a0f] text-white">Loading task...</div>;
  }

  if (!task) {
    return <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-[#0a0a0f] text-white">Task not found.</div>;
  }


  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0a0a0f] pb-20">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 pt-8">
        {/* Header */}
        <motion.div
          className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8"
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
            <h1 className="text-gray-900 dark:text-white text-2xl font-bold tracking-tight flex-1">Task Details</h1>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              className="bg-white dark:bg-[#12121c] border-gray-200 dark:border-[#2a2a3e] hover:bg-gray-50 dark:hover:bg-[#1a1a28] text-gray-700 dark:text-gray-300 rounded-xl h-11 px-5 shadow-sm font-medium gap-2"
            >
              <Share2 className="w-4 h-4" />
              Share Task
            </Button>
            <Button
              className="bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white rounded-xl h-11 px-5 shadow-md font-medium"
            >
              Edit Task
            </Button>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content Column */}
          <div className="lg:col-span-2 space-y-8">
            {/* Task Info Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Card className="bg-white dark:bg-[#12121c] border-gray-200 dark:border-[#2a2a3e] p-8 rounded-2xl shadow-sm">
                <div className="flex items-start justify-between mb-6">
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-3">
                      <Badge className="bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-500/10 dark:text-purple-400 dark:border-purple-500/20 text-xs px-2.5 py-1 uppercase tracking-wider font-bold rounded-md shadow-sm">
                        {task.category}
                      </Badge>
                      <Badge className={`text-xs px-2.5 py-1 uppercase tracking-wider font-bold rounded-md shadow-sm border ${getPriorityColor(task.priority)}`}>
                        {task.priority} Priority
                      </Badge>
                      <Badge className={`text-xs px-2.5 py-1 uppercase tracking-wider font-bold rounded-md shadow-sm ${getStatusConfig(task.status).color}`}>
                        {getStatusConfig(task.status).label}
                      </Badge>
                    </div>
                    <h2 className="text-gray-900 dark:text-white text-3xl font-bold tracking-tight mb-4">{task.title}</h2>
                  </div>
                </div>

                <div className="prose dark:prose-invert max-w-none text-gray-600 dark:text-gray-300 mb-8 pt-4 border-t border-gray-100 dark:border-[#2a2a3e] leading-relaxed">
                  <p>{task.description}</p>
                </div>

                {/* Progress Bar */}
                <div className="mb-8 bg-gray-50 dark:bg-[#0a0a0f] p-5 rounded-xl border border-gray-100 dark:border-[#2a2a3e]">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-gray-700 dark:text-gray-300 font-medium">Task Progress</span>
                    <span className="text-purple-600 dark:text-purple-400 font-bold text-lg">{progress}%</span>
                  </div>
                  <Progress value={progress} className="h-2.5 bg-gray-200 dark:bg-[#1a1a28] shadow-inner" />
                </div>

                {/* Task Metadata */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-6 border-t border-gray-100 dark:border-[#2a2a3e]">
                  <motion.div
                    className="flex flex-col gap-2"
                    whileHover={{ scale: 1.02 }}
                  >
                    <p className="text-gray-500 dark:text-gray-400 text-xs font-medium uppercase tracking-wider text-center md:text-left">Assigned To</p>
                    <div className="flex items-center gap-2 justify-center md:justify-start">
                      <Avatar className="w-8 h-8 border border-gray-200 dark:border-[#2a2a3e]">
                        <AvatarFallback className="bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-400 text-xs font-bold">
                          {(task.assignedTo?.name || 'U').split(' ').map((n: string) => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-gray-900 dark:text-white text-sm font-bold">{task.assignedTo?.name || 'Unassigned'}</span>
                    </div>
                  </motion.div>

                  <motion.div
                    className="flex flex-col gap-2"
                    whileHover={{ scale: 1.02 }}
                  >
                    <p className="text-gray-500 dark:text-gray-400 text-xs font-medium uppercase tracking-wider text-center md:text-left">Deadline</p>
                    <div className="flex items-center gap-2 justify-center md:justify-start">
                      <div className="w-8 h-8 rounded-lg bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400 flex items-center justify-center border border-red-100 dark:border-red-500/20">
                        <Calendar className="w-4 h-4" />
                      </div>
                      <span className="text-gray-900 dark:text-white text-sm font-bold">{task.dueDate || 'N/A'}</span>
                    </div>
                  </motion.div>

                  <motion.div
                    className="flex flex-col gap-2"
                    whileHover={{ scale: 1.02 }}
                  >
                    <p className="text-gray-500 dark:text-gray-400 text-xs font-medium uppercase tracking-wider text-center md:text-left">Created By</p>
                    <div className="flex items-center gap-2 justify-center md:justify-start">
                      <Avatar className="w-8 h-8 border border-gray-200 dark:border-[#2a2a3e]">
                        <AvatarFallback className="bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400 text-xs font-bold">
                          {(task.createdBy?.name || 'S').split(' ').map((n: string) => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-gray-900 dark:text-white text-sm font-bold">{task.createdBy?.name || 'System'}</span>
                    </div>
                  </motion.div>


                  <motion.div
                    className="flex flex-col gap-2"
                    whileHover={{ scale: 1.02 }}
                  >
                    <p className="text-gray-500 dark:text-gray-400 text-xs font-medium uppercase tracking-wider text-center md:text-left">Attachments</p>
                    <div className="flex items-center gap-2 justify-center md:justify-start">
                      <div className="w-8 h-8 rounded-lg bg-green-50 text-green-600 dark:bg-green-500/10 dark:text-green-400 flex items-center justify-center border border-green-100 dark:border-green-500/20">
                        <Paperclip className="w-4 h-4" />
                      </div>
                      <span className="text-gray-900 dark:text-white text-sm font-bold">{task.attachments?.length || 0} files</span>
                    </div>
                  </motion.div>
                </div>

                <div className="flex flex-wrap gap-2 mt-8 pt-6 border-t border-gray-100 dark:border-[#2a2a3e]">
                  {(task.tags || []).map((tag: string, index: number) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.2 + index * 0.05 }}
                    >
                      <Badge className="bg-gray-100 text-gray-600 border-gray-200 dark:bg-[#0a0a0f] dark:text-gray-400 dark:border-[#2a2a3e] px-3 py-1 font-medium shadow-sm hover:bg-gray-200 dark:hover:bg-[#1a1a28] hover:text-gray-900 dark:hover:text-white transition-colors cursor-pointer">
                        #{tag}
                      </Badge>
                    </motion.div>
                  ))}
                </div>
              </Card>
            </motion.div>

            {/* Comments Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              <div className="flex items-center gap-3 mb-6">
                <MessageSquare className="w-5 h-5 text-gray-400 dark:text-gray-500" />
                <h3 className="text-gray-900 dark:text-white text-xl font-bold">Discussion</h3>
              </div>

              {/* Add Comment */}
              <Card className="bg-white dark:bg-[#12121c] border-gray-200 dark:border-[#2a2a3e] p-5 rounded-2xl shadow-sm mb-6">
                <div className="flex items-start gap-4">
                  <Avatar className="w-10 h-10 mt-1 border border-gray-200 dark:border-[#2a2a3e]">
                    <AvatarFallback className="bg-gradient-to-br from-purple-500 to-purple-600 text-white font-bold">
                      ME
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <Textarea
                      placeholder="Add a comment to the discussion..."
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      className="min-h-[100px] bg-gray-50 dark:bg-[#0a0a0f] border-gray-200 dark:border-[#2a2a3e] text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 rounded-xl focus:border-purple-500 mb-3 shadow-sm resize-y"
                    />
                    <div className="flex justify-end">
                      <Button
                        onClick={handleAddComment}
                        disabled={!newComment.trim()}
                        className="bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white rounded-xl disabled:opacity-50 font-medium px-6 shadow-sm"
                      >
                        Post Comment
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>

              <div className="space-y-4">
                {comments.map((comment: any, index: number) => (
                  <motion.div
                    key={comment.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 + index * 0.05 }}
                  >
                    <Card className="bg-white dark:bg-[#12121c] border-gray-200 dark:border-[#2a2a3e] p-5 rounded-2xl shadow-sm hover:shadow-md transition-shadow group">
                      <div className="flex items-start gap-4">
                        <Avatar className="w-10 h-10 border border-gray-100 dark:border-[#2a2a3e]">
                          <AvatarFallback className="bg-gradient-to-br from-blue-500 to-blue-600 text-white font-bold text-sm">
                            {(comment.user?.name || 'U').split(' ').map((n: string) => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="text-gray-900 dark:text-white font-bold">{comment.user?.name || 'User'}</h4>
                            <span className="text-gray-500 dark:text-gray-400 text-xs font-medium">{new Date(comment.createdAt).toLocaleDateString()}</span>
                          </div>
                          <p className="text-gray-700 dark:text-gray-300 leading-relaxed text-sm">{comment.comment}</p>
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Sidebar Column */}
          <div className="lg:col-span-1 space-y-8">
            {/* Status Update Buttons */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card className="bg-white dark:bg-[#12121c] border-gray-200 dark:border-[#2a2a3e] p-6 rounded-2xl shadow-sm">
                <h3 className="text-gray-900 dark:text-white font-bold text-lg mb-4">Task Status</h3>
                <div className="grid grid-cols-2 gap-3">
                  {['to-do', 'in-progress', 'in-review', 'in-qa', 'in-uat', 'ready-for-release', 'done'].map((status, index) => {
                    const config = getStatusConfig(status);
                    const isActive = currentStatus === status;
                    // For grid layout aesthetics, make the last item span full width if odd total (7 items)
                    const isLast = index === 6;

                    return (
                      <motion.div
                        key={status}
                        className={isLast ? "col-span-2" : ""}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.3 + index * 0.05 }}
                      >
                        <Button
                          onClick={() => handleStatusChange(status)}
                          variant="outline"
                          className={`h-11 w-full border rounded-xl relative overflow-hidden transition-all text-xs font-bold uppercase tracking-wider ${isActive
                            ? `ring-2 ring-offset-1 dark:ring-offset-[#12121c] ${config.color.replace('hover:', '')} font-bold shadow-sm`
                            : `bg-gray-50 border-gray-200 text-gray-500 hover:text-gray-900 hover:bg-gray-100 dark:bg-[#0a0a0f] dark:border-[#2a2a3e] dark:text-gray-400 dark:hover:text-white dark:hover:bg-[#1a1a28]`
                            }`}
                        >
                          {isActive && (
                            <motion.div
                              layoutId="activeStatusSidebar"
                              className={`absolute inset-0 opacity-20 ${config.color.split(' ')[0]}`} // Use bg color from config
                              transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                            />
                          )}
                          <span className="relative z-10">{config.label}</span>
                        </Button>
                      </motion.div>
                    );
                  })}
                </div>
              </Card>
            </motion.div>

            {/* Log Work Hours */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card className="bg-white dark:bg-[#12121c] border-gray-200 dark:border-[#2a2a3e] p-6 rounded-2xl shadow-sm">
                <h3 className="text-gray-900 dark:text-white font-bold text-lg mb-5">Log Work</h3>
                <div className="space-y-5">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Hours Spent</label>
                    <div className="relative">
                      <Clock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <Input
                        type="number"
                        step="0.5"
                        placeholder="e.g., 2.5"
                        value={hours}
                        onChange={(e) => setHours(e.target.value)}
                        className="pl-12 h-11 bg-gray-50 dark:bg-[#0a0a0f] border-gray-200 dark:border-[#2a2a3e] text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 rounded-xl focus:border-purple-500 shadow-sm transition-all"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Work Note</label>
                    <Textarea
                      placeholder="What did you work on?"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      className="min-h-[100px] bg-gray-50 dark:bg-[#0a0a0f] border-gray-200 dark:border-[#2a2a3e] text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 rounded-xl focus:border-purple-500 shadow-sm transition-all resize-y"
                    />
                  </div>

                  <Button
                    onClick={handleLogWork}
                    disabled={!hours || !note}
                    className="w-full h-11 bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white rounded-xl disabled:opacity-50 shadow-md font-medium"
                  >
                    <Plus className="w-5 h-5 mr-2" />
                    Submit Time Log
                  </Button>
                </div>
              </Card>
            </motion.div>

            {/* Work History */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
            >
              <Card className="bg-white dark:bg-[#12121c] border-gray-200 dark:border-[#2a2a3e] p-6 rounded-2xl shadow-sm">
                <h3 className="text-gray-900 dark:text-white font-bold text-lg mb-5">Recent Logs</h3>
                <div className="space-y-4">
                  {(worklogsData?.items || []).map((log: any, index: number) => (
                    <motion.div
                      key={log.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.5 + index * 0.05 }}
                    >
                      <div className="p-4 rounded-xl bg-gray-50 dark:bg-[#1a1a28] border border-gray-100 dark:border-[#2a2a3e] hover:border-purple-200 dark:hover:border-purple-500/30 transition-colors">
                        <div className="flex items-center justify-between mb-3 border-b border-gray-200 dark:border-[#2a2a3e] pb-3">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-lg bg-white dark:bg-[#12121c] shadow-sm flex items-center justify-center border border-gray-200 dark:border-[#2a2a3e]">
                              <Clock className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                            </div>
                            <span className="text-gray-900 dark:text-white font-bold">{log.hours}h</span>
                          </div>
                          <span className="text-gray-500 dark:text-gray-400 text-xs font-medium">{new Date(log.logDate).toLocaleDateString()}</span>
                        </div>
                        <p className="text-gray-700 dark:text-gray-300 text-sm">{log.description}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </Card>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
