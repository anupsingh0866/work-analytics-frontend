import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, MoreVertical, Calendar, User, Target, CheckCircle2, Plus } from 'lucide-react';
import { useNavigate, useParams } from 'react-router';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Progress } from '../components/ui/progress';
import { Avatar, AvatarFallback } from '../components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '../components/ui/dialog';
import { Label } from '../components/ui/label';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import { toast } from 'sonner';

import { useProject, useTasks, useUpdateProject } from '../api';

export function ProjectDetailScreen() {
  const navigate = useNavigate();
  const { id } = useParams();
  const projectId = id || '1';

  const { data: project, isLoading: isProjectLoading } = useProject(projectId);
  const { data: tasksData, isLoading: isTasksLoading } = useTasks({ projectId: Number(projectId) });
  const updateProjectMutation = useUpdateProject();

  const [isStatusDialogOpen, setIsStatusDialogOpen] = useState(false);
  const [isUpdateDialogOpen, setIsUpdateDialogOpen] = useState(false);

  const [projectInfo, setProjectInfo] = useState({
    name: '',
    description: '',
    deadline: '',
    status: 'IN_PROGRESS'
  });

  // Sync state when project data loads
  useEffect(() => {
    if (project) {
      setProjectInfo({
        name: project.name,
        description: project.description || '',
        deadline: project.endDate || project.deadline || '',
        status: project.status
      });
    }
  }, [project]);

  const projectStatus = project?.status || 'IN_PROGRESS';
  const tasks = tasksData?.items || [];

  const getStatusColor = (status: string) => {
    const s = status?.toLowerCase() || '';
    switch (s) {
      case 'completed':
      case 'done':
        return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'in-progress':
      case 'in_progress':
        return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
      case 'pending':
      case 'to_do':
      case 'todo':
        return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
      default:
        return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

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

  const handleStatusChange = async (newStatus: string) => {
    try {
      await updateProjectMutation.mutateAsync({
        id: Number(projectId),
        status: newStatus
      });
      toast.success('Project status updated successfully');
      setIsStatusDialogOpen(false);
    } catch (error: any) {
      toast.error(error.message || 'Failed to update status');
    }
  };

  const handleUpdateProject = async () => {
    if (!projectInfo.name || !projectInfo.deadline) {
      toast.error('Please fill in all required fields');
      return;
    }
    try {
      await updateProjectMutation.mutateAsync({
        id: Number(projectId),
        name: projectInfo.name,
        description: projectInfo.description,
        endDate: projectInfo.deadline
      });
      toast.success('Project updated successfully');
      setIsUpdateDialogOpen(false);
    } catch (error: any) {
      toast.error(error.message || 'Failed to update project');
    }
  };

  if (isProjectLoading) {
    return <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-[#0a0a0f] text-white">Loading project...</div>;
  }

  if (!project) {
    return <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-[#0a0a0f] text-white">Project not found.</div>;
  }


  const projectStatusLocal = projectStatus; // Local alias for the reactive value from hook

  // API interaction handlers defined above


  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0a0a0f] pb-20">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 pt-8">
        {/* Header */}
        <motion.div
          className="flex flex-col md:flex-row md:items-start justify-between gap-6 mb-8"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div>
            <Button
              onClick={() => navigate('/projects')}
              variant="ghost"
              className="text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white p-0 h-auto mb-4 hover:bg-transparent -ml-2 px-2"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Projects
            </Button>
            <div className="flex items-center gap-3">
              <h1 className="text-gray-900 dark:text-white text-3xl font-bold tracking-tight">{project.name}</h1>
              <Badge className={`px-2.5 py-1 text-xs font-bold uppercase tracking-wider rounded-md border ${getStatusColor(projectStatus)}`}>
                {projectStatus.replace('_', ' ')}
              </Badge>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button
              onClick={() => setIsStatusDialogOpen(true)}
              variant="outline"
              className="bg-white dark:bg-[#12121c] border-gray-200 dark:border-[#2a2a3e] hover:bg-gray-50 dark:hover:bg-[#1a1a28] text-gray-700 dark:text-gray-300 rounded-xl h-11 px-5 shadow-sm font-medium"
            >
              Change Status
            </Button>
            <Button
              onClick={() => setIsUpdateDialogOpen(true)}
              className="bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white rounded-xl h-11 px-5 shadow-sm font-medium"
            >
              Update Project
            </Button>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Project Metadata */}
          <div className="lg:col-span-1 space-y-6">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="sticky top-6"
            >
              {/* Project Info Card */}
              <Card className="bg-white dark:bg-[#12121c] border-gray-200 dark:border-[#2a2a3e] p-6 rounded-2xl shadow-sm">
                <h3 className="text-gray-900 dark:text-white font-bold text-lg mb-3">About Project</h3>
                <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed mb-6">{project.description}</p>

                <div className="space-y-6">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-gray-500 dark:text-gray-400 text-sm font-medium">Overall Progress</span>
                      <span className="text-gray-900 dark:text-white text-sm font-bold">
                        {project.progress || 0}%
                      </span>
                    </div>
                    <Progress value={project.progress || 0} className="h-2 bg-gray-100 dark:bg-[#0a0a0f]" />
                  </div>

                  <div className="pt-4 border-t border-gray-100 dark:border-[#2a2a3e] space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center">
                        <Calendar className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                      </div>
                      <div>
                        <p className="text-gray-500 dark:text-gray-400 text-xs font-medium">Due Date</p>
                        <p className="text-gray-900 dark:text-white text-sm font-bold">{project.endDate || project.deadline}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-purple-50 dark:bg-purple-500/10 flex items-center justify-center">
                        <Target className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                      </div>
                      <div>
                        <p className="text-gray-500 dark:text-gray-400 text-xs font-medium">Total Tasks</p>
                        <p className="text-gray-900 dark:text-white text-sm font-bold">{(project.tasks || []).length} tasks</p>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>
          </div>

          {/* Right Column: Tasks Section */}
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-gray-900 dark:text-white text-xl font-bold tracking-tight">Project Tasks</h2>
                <Button
                  onClick={() => navigate('/create-task')}
                  variant="outline"
                  className="bg-white dark:bg-[#12121c] border-dashed border-gray-300 dark:border-[#2a2a3e] text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-[#1a1a28] h-10 rounded-xl font-medium"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Task
                </Button>
              </div>

              <div className="space-y-4">
                <AnimatePresence mode="popLayout">
                  {isTasksLoading ? (
                    <div className="text-center py-10 text-gray-500">Loading tasks...</div>
                  ) : tasks.map((task: any, index: number) => (
                    <motion.div
                      key={task.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <Card
                        onClick={() => navigate(`/task/${task.id}`)}
                        className="bg-white dark:bg-[#12121c] border-gray-200 dark:border-[#2a2a3e] p-5 rounded-2xl cursor-pointer hover:border-purple-500/50 hover:shadow-md transition-all group"
                      >
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex-1 pr-4">
                            <h4 className="text-gray-900 dark:text-white font-bold text-lg mb-2 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">{task.title}</h4>
                            <div className="flex items-center gap-3">
                              <div className="flex items-center gap-2">
                                <Avatar className="w-6 h-6 border border-gray-100 dark:border-[#2a2a3e]">
                                  <AvatarFallback className="text-[10px] bg-gradient-to-br from-purple-500 to-purple-600 text-white font-bold">
                                    {(task.assignedTo?.name || 'U').split(' ').map((n: string) => n[0]).join('')}
                                  </AvatarFallback>
                                </Avatar>
                                <span className="text-gray-500 dark:text-gray-400 text-xs font-medium">{task.assignedTo?.name || 'Unassigned'}</span>
                              </div>
                              <span className="text-gray-300 dark:text-gray-600 text-xs">•</span>
                              <div className="flex items-center gap-1.5 text-gray-500 dark:text-gray-400 text-xs font-medium">
                                <Calendar className="w-3.5 h-3.5" />
                                <span>{task.dueDate || task.deadline}</span>
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-col items-end gap-2 flex-shrink-0">
                            <Badge className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md border ${getPriorityColor(task.priority)}`}>
                              {task.priority?.replace('_', ' ')} Priority
                            </Badge>
                            <Badge className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md ${getStatusColor(task.status)}`}>
                              {task.status?.replace('_', ' ').toLowerCase()}
                            </Badge>
                          </div>
                        </div>

                        {task.progress > 0 && task.progress < 100 && (
                          <div className="mt-4 pt-4 border-t border-gray-100 dark:border-[#2a2a3e]">
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-gray-500 dark:text-gray-400 text-xs font-medium">Task Progress</span>
                              <span className="text-gray-900 dark:text-white text-xs font-bold">
                                {task.progress}%
                              </span>
                            </div>
                            <Progress value={task.progress} className="h-1.5 bg-gray-100 dark:bg-[#0a0a0f]" />
                          </div>
                        )}
                      </Card>
                    </motion.div>
                  ))}
                </AnimatePresence>

                {!isTasksLoading && tasks.length === 0 && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center py-16 border border-dashed border-gray-200 dark:border-[#2a2a3e] rounded-2xl bg-white/50 dark:bg-[#12121c]/50"
                  >
                    <div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-[#1a1a24] mx-auto mb-4 flex items-center justify-center">
                      <Target className="w-8 h-8 text-gray-400 dark:text-gray-500" />
                    </div>
                    <h3 className="text-gray-900 dark:text-white font-bold text-lg mb-1">No tasks in this project</h3>
                    <p className="text-gray-500 dark:text-gray-400 text-sm">Create your first task to track progress</p>
                    <Button
                      onClick={() => navigate('/create-task')}
                      className="mt-6 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-xl"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Create First Task
                    </Button>
                  </motion.div>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Change Status Dialog */}
      <Dialog open={isStatusDialogOpen} onOpenChange={setIsStatusDialogOpen}>
        <DialogContent className="bg-white dark:bg-[#12121c] border-gray-200 dark:border-[#2a2a3e] text-gray-900 dark:text-white sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">Change Project Status</DialogTitle>
            <DialogDescription className="text-gray-500 dark:text-gray-400">
              Update the current status of this project
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={projectInfo.status} onValueChange={(val) => setProjectInfo(prev => ({ ...prev, status: val }))}>
                <SelectTrigger className="bg-white dark:bg-[#0a0a0f] border-gray-200 dark:border-[#2a2a3e] text-gray-900 dark:text-white rounded-xl h-11">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-white dark:bg-[#1e1e2e] border-gray-200 dark:border-[#2a2a3e] text-gray-900 dark:text-white">
                  <SelectItem value="TO_DO">📋 To Do</SelectItem>
                  <SelectItem value="IN_PROGRESS">🔄 In Progress</SelectItem>
                  <SelectItem value="COMPLETED">✅ Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsStatusDialogOpen(false)}
              className="border-gray-200 dark:border-[#2a2a3e] text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-[#1a1a28] rounded-xl"
            >
              Cancel
            </Button>
            <Button
              onClick={() => handleStatusChange(projectInfo.status)}
              className="bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white rounded-xl shadow-md"
            >
              Update Status
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Update Project Dialog */}
      <Dialog open={isUpdateDialogOpen} onOpenChange={setIsUpdateDialogOpen}>
        <DialogContent className="bg-white dark:bg-[#12121c] border-gray-200 dark:border-[#2a2a3e] text-gray-900 dark:text-white sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">Update Project</DialogTitle>
            <DialogDescription className="text-gray-500 dark:text-gray-400">
              Update project information and details
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-5 py-4">
            <div className="space-y-2">
              <Label htmlFor="update-name" className="text-sm font-medium">Project Name *</Label>
              <Input
                id="update-name"
                value={projectInfo.name}
                onChange={(e) => setProjectInfo({ ...projectInfo, name: e.target.value })}
                className="bg-white dark:bg-[#0a0a0f] border-gray-200 dark:border-[#2a2a3e] text-gray-900 dark:text-white rounded-xl h-11"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="update-description" className="text-sm font-medium">Description</Label>
              <Textarea
                id="update-description"
                value={projectInfo.description}
                onChange={(e) =>
                  setProjectInfo({ ...projectInfo, description: e.target.value })
                }
                className="bg-white dark:bg-[#0a0a0f] border-gray-200 dark:border-[#2a2a3e] text-gray-900 dark:text-white rounded-xl min-h-[100px] resize-none"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="update-deadline" className="text-sm font-medium">Deadline *</Label>
              <Input
                id="update-deadline"
                type="date"
                value={projectInfo.deadline}
                onChange={(e) => setProjectInfo({ ...projectInfo, deadline: e.target.value })}
                className="bg-white dark:bg-[#0a0a0f] border-gray-200 dark:border-[#2a2a3e] text-gray-900 dark:text-white rounded-xl h-11"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsUpdateDialogOpen(false)}
              className="border-gray-200 dark:border-[#2a2a3e] text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-[#1a1a28] rounded-xl"
            >
              Cancel
            </Button>
            <Button
              onClick={handleUpdateProject}
              className="bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white rounded-xl shadow-md"
            >
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
