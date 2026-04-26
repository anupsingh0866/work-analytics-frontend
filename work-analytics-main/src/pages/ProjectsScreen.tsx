import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Search, FolderKanban, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import { Progress } from '../components/ui/progress';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '../components/ui/dialog';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import { toast } from 'sonner';

import { useProjects, useCreateProject } from '../api';

export function ProjectsScreen() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const { data, isLoading } = useProjects({ search: searchQuery });
  const createProjectMutation = useCreateProject();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [newProject, setNewProject] = useState({
    name: '',
    description: '',
    status: 'IN_PROGRESS',
    deadline: '',
  });

  const projects = data?.items || [];

  const getStatusColor = (status: string) => {
    const s = status.toLowerCase();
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

  const filteredProjects = projects; // API handles searching

  const handleCreateProject = async () => {
    if (!newProject.name || !newProject.deadline) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      await createProjectMutation.mutateAsync({
        name: newProject.name,
        description: newProject.description,
        status: newProject.status,
        startDate: new Date().toISOString().split('T')[0],
        endDate: newProject.deadline, // Map deadline to endDate
      });
      setIsCreateDialogOpen(false);
      setNewProject({ name: '', description: '', status: 'IN_PROGRESS', deadline: '' });
      toast.success('Project created successfully');
    } catch (error: any) {
      toast.error(error.message || 'Failed to create project');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0a0a0f] pb-20">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 pt-8">
        {/* Header & Controls */}
        <motion.div
          className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div>
            <h1 className="text-gray-900 dark:text-white text-3xl font-bold tracking-tight">Projects</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm font-medium">Manage and track your team's initiatives</p>
          </div>

          <div className="flex items-center gap-4 w-full md:w-auto">
            <div className="relative flex-1 md:w-72">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <Input
                type="text"
                placeholder="Search projects..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 h-11 bg-white dark:bg-[#12121c] border-gray-200 dark:border-[#2a2a3e] text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 rounded-xl focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all text-sm"
              />
            </div>

            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white rounded-xl h-11 px-5 shadow-sm transition-all font-medium whitespace-nowrap">
                  <Plus className="w-5 h-5 mr-2" />
                  New Project
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-white dark:bg-[#12121c] border-gray-200 dark:border-[#2a2a3e] text-gray-900 dark:text-white sm:max-w-[500px]">
                <DialogHeader>
                  <DialogTitle className="text-xl">Create New Project</DialogTitle>
                  <DialogDescription className="text-gray-500 dark:text-gray-400">
                    Add a new project to organize your tasks and streamline collaboration.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-5 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="name" className="font-medium text-gray-300">Project Name *</Label>
                    <Input
                      id="name"
                      value={newProject.name}
                      onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
                      className="bg-gray-50 dark:bg-[#0a0a0f] border-gray-200 dark:border-[#2a2a3e] text-gray-900 dark:text-white h-11 rounded-xl"
                      placeholder="e.g. Website Redesign"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description" className="font-medium text-gray-300">Description</Label>
                    <Textarea
                      id="description"
                      value={newProject.description}
                      onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                      className="bg-[#0a0a0f] border-[#2a2a3e] text-white min-h-[100px] rounded-xl"
                      placeholder="What is this project about?"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="status" className="font-medium text-gray-300">Status</Label>
                    <Select
                      value={newProject.status}
                      onValueChange={(value) => setNewProject({ ...newProject, status: value })}
                    >
                      <SelectTrigger className="bg-[#0a0a0f] border-[#2a2a3e] text-white h-11 rounded-xl">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-[#1e1e2e] border-[#2a2a3e] text-white rounded-xl">
                        <SelectItem value="TO_DO">Pending</SelectItem>
                        <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                        <SelectItem value="COMPLETED">Completed</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="deadline" className="font-medium text-gray-300">Deadline *</Label>
                    <Input
                      id="deadline"
                      type="date"
                      value={newProject.deadline}
                      onChange={(e) => setNewProject({ ...newProject, deadline: e.target.value })}
                      className="bg-[#0a0a0f] border-[#2a2a3e] text-white h-11 rounded-xl"
                    />
                  </div>
                </div>
                <DialogFooter className="mt-2">
                  <Button
                    variant="outline"
                    onClick={() => setIsCreateDialogOpen(false)}
                    className="border-[#2a2a3e] text-gray-300 hover:bg-[#2a2a3e] hover:text-white h-11 rounded-xl"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleCreateProject}
                    className="bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white h-11 rounded-xl shadow-lg shadow-purple-500/20"
                  >
                    Create Project
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </motion.div>

        {/* Projects Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence mode="popLayout">
            {isLoading ? (
              <div className="col-span-full text-center py-20 text-gray-400">Loading projects...</div>
            ) : filteredProjects.map((project: any, index: number) => (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ delay: index * 0.05, duration: 0.2 }}
                className="h-full"
              >
                <Card
                  onClick={() => navigate(`/project/${project.id}`)}
                  className="h-full bg-white dark:bg-[#12121c] border-gray-200 dark:border-[#2a2a3e] p-6 rounded-2xl cursor-pointer hover:border-purple-500/50 hover:shadow-xl hover:shadow-purple-500/5 transition-all flex flex-col group"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500/10 to-purple-600/10 flex items-center justify-center flex-shrink-0 group-hover:from-purple-500/20 group-hover:to-purple-600/20 transition-colors">
                      <FolderKanban className="w-6 h-6 text-purple-400" />
                    </div>
                    <Badge className={`text-xs font-semibold px-2.5 py-1 border ${getStatusColor(project.status)}`}>
                      {project.status.replace('-', ' ').toUpperCase()}
                    </Badge>
                  </div>

                  <div className="mb-6 flex-1">
                    <h3 className="text-gray-900 dark:text-white text-lg font-bold mb-2 group-hover:text-purple-400 transition-colors">{project.name}</h3>
                    <p className="text-gray-500 dark:text-gray-400 text-sm line-clamp-2 leading-relaxed">{project.description}</p>
                  </div>

                  <div className="mt-auto space-y-5">
                    {project.progress > 0 && (
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-gray-500 dark:text-gray-400 text-sm font-medium">Progress</span>
                          <span className="text-purple-500 dark:text-purple-400 text-sm font-bold">
                            {project.progress}%
                          </span>
                        </div>
                        <Progress value={project.progress} className="h-2 bg-gray-100 dark:bg-[#0a0a0f]" />
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-4 border-t border-gray-100 dark:border-[#2a2a3e]">
                      <div className="flex items-center gap-2">
                        <span className="text-gray-500 dark:text-gray-400 text-sm font-medium">Tasks</span>
                        <Badge variant="outline" className="dark:bg-[#0a0a0f] dark:border-[#2a2a3e] text-xs">
                          {project.completedTasks}/{project.taskCount}
                        </Badge>
                      </div>
                      <span className="text-gray-500 dark:text-gray-400 text-xs font-medium bg-gray-100 dark:bg-[#0a0a0f] px-2 py-1 rounded-md">Due {new Date(project.deadline).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {filteredProjects.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-20 px-6 mt-10 rounded-2xl border border-dashed border-gray-200 dark:border-[#2a2a3e] bg-white/50 dark:bg-[#12121c]/50"
          >
            <div className="w-20 h-20 rounded-full bg-gray-100 dark:bg-[#1a1a24] mx-auto mb-6 flex items-center justify-center">
              <FolderKanban className="w-10 h-10 text-gray-400 dark:text-gray-500" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No projects found</h3>
            <p className="text-gray-500 dark:text-gray-400 max-w-sm mx-auto">Create a new project or adjust your search to see results here.</p>
          </motion.div>
        )}
      </div>
    </div>
  );
}
