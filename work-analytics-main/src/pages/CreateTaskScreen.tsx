import { useState } from 'react';
import { useNavigate } from 'react-router';
import { ArrowLeft, Users, Calendar, Flag, ListTodo, FolderKanban, LucideIcon } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';

// Reusable label component to ensure consistent typography and semantic HTML
const FormFieldLabel = ({ children }: { children: React.ReactNode }) => (
  <label className="text-sm text-gray-300 dark:text-gray-300 whitespace-nowrap">
    {children}
  </label>
);

// Reusable icon-based Select field wrapper using Flexbox instead of absolute positioning
const IconSelectField = ({
  icon: Icon,
  value,
  onValueChange,
  placeholder,
  options
}: {
  icon: LucideIcon;
  value: string;
  onValueChange: (value: string) => void;
  placeholder: string;
  options: { value: string; label: React.ReactNode }[];
}) => (
  <div className="flex items-center h-14 bg-gray-50 dark:bg-[#1e1e2e] border border-gray-200 dark:border-[#2a2a3e] rounded-xl focus-within:border-purple-500 transition-colors overflow-hidden">
    <div className="flex items-center justify-center pl-4 pr-2">
      <Icon className="w-5 h-5 text-gray-400 shrink-0" />
    </div>
    <Select value={value} onValueChange={onValueChange}>
      <SelectTrigger className="flex-1 h-full bg-transparent border-none shadow-none focus-visible:ring-0 text-gray-900 dark:text-white pl-0 rounded-none w-full">
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent className="bg-white dark:bg-[#1e1e2e] border-gray-200 dark:border-[#2a2a3e] text-gray-900 dark:text-white max-h-64">
        {options.map((opt) => (
          <SelectItem key={opt.value} value={opt.value}>
            {opt.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  </div>
);

// Reusable icon-based Input field wrapper using Flexbox
const IconInputField = ({
  icon: Icon,
  type,
  value,
  onChange,
  placeholder
}: {
  icon: LucideIcon;
  type: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
}) => (
  <div className="flex items-center h-14 bg-gray-50 dark:bg-[#1e1e2e] border border-gray-200 dark:border-[#2a2a3e] rounded-xl focus-within:border-purple-500 transition-colors overflow-hidden">
    <div className="flex items-center justify-center pl-4 pr-2">
      <Icon className="w-5 h-5 text-gray-400 shrink-0" />
    </div>
    <Input
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      className="flex-1 h-full bg-transparent border-none shadow-none focus-visible:ring-0 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 pl-0 rounded-none w-full"
    />
  </div>
);

import { toast } from 'sonner';
import { useProjects, useTeam, useCreateTask } from '../api';

export function CreateTaskScreen() {
  const navigate = useNavigate();
  const { data: projectsData } = useProjects();
  const { data: teamData } = useTeam();
  const createTaskMutation = useCreateTask();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    assignee: '',
    priority: '',
    deadline: '',
    taskType: '',
    status: 'TO_DO',
    project: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.project || !formData.priority) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      await createTaskMutation.mutateAsync({
        title: formData.title,
        description: formData.description,
        assignedTo: formData.assignee ? Number(formData.assignee) : undefined,
        priority: formData.priority.toUpperCase(),
        dueDate: formData.deadline,
        type: formData.taskType.toUpperCase(),
        status: formData.status,
        projectId: Number(formData.project)
      });
      toast.success('Task created successfully');
      navigate('/tasks');
    } catch (error: any) {
      toast.error(error.message || 'Failed to create task');
    }
  };

  const projectOptions = projectsData?.items?.map((p: any) => ({
    value: String(p.id),
    label: p.name
  })) || [];

  const teamOptions = (teamData || []).map((u: any) => ({
    value: String(u.id),
    label: u.name
  }));

  return (
    <main className="min-h-screen bg-gray-50 dark:bg-gradient-to-br dark:from-[#0a0a0f] dark:via-[#1a1a24] dark:to-[#0a0a0f] pb-20">
      <section className="w-full max-w-3xl mx-auto px-6 sm:px-8 md:px-12 pt-6">
        {/* Header */}
        <header className="flex items-center gap-4 mb-6 md:mb-8">
          <button
            onClick={() => navigate(-1)}
            aria-label="Go back"
            className="flex shrink-0 items-center justify-center w-10 h-10 rounded-xl bg-white dark:bg-[#1e1e2e] border border-gray-200 dark:border-[#2a2a3e] text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
          >
            <ArrowLeft className="w-5 h-5 shrink-0" />
          </button>
          <h1 className="text-gray-900 dark:text-white text-2xl font-bold">Create Task</h1>
        </header>

        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          {/* Task Title */}
          <div className="flex flex-col gap-2">
            <FormFieldLabel>Task Title</FormFieldLabel>
            <Input
              type="text"
              placeholder="Enter task title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full h-14 bg-gray-50 dark:bg-[#1e1e2e] border-gray-200 dark:border-[#2a2a3e] text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 rounded-xl focus:border-purple-500 focus-visible:ring-1 focus-visible:ring-purple-500"
            />
          </div>

          {/* Description */}
          <div className="flex flex-col gap-2">
            <FormFieldLabel>Description</FormFieldLabel>
            <Textarea
              placeholder="Enter task description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full min-h-32 bg-gray-50 dark:bg-[#1e1e2e] border-gray-200 dark:border-[#2a2a3e] text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 rounded-xl focus:border-purple-500 focus-visible:ring-1 focus-visible:ring-purple-500 resize-y"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Project Selection */}
            <div className="flex flex-col gap-2">
              <FormFieldLabel>Project</FormFieldLabel>
              <IconSelectField
                icon={FolderKanban}
                value={formData.project}
                onValueChange={(value) => setFormData({ ...formData, project: value })}
                placeholder="Select project"
                options={projectOptions}
              />
            </div>

            {/* Task Type */}
            <div className="flex flex-col gap-2">
              <FormFieldLabel>Task Type</FormFieldLabel>
              <IconSelectField
                icon={ListTodo}
                value={formData.taskType}
                onValueChange={(value) => setFormData({ ...formData, taskType: value })}
                placeholder="Select task type"
                options={[
                  { value: "STORY", label: "📖 Story" },
                  { value: "TASK", label: "✅ Task" },
                  { value: "BUG", label: "🐛 Bug" },
                  { value: "FEATURE", label: "⭐ Feature" },
                  { value: "IMPROVEMENT", label: "🔧 Improvement" },
                  { value: "RESEARCH", label: "🔍 Research" },
                  { value: "DOCUMENTATION", label: "📝 Documentation" }
                ]}
              />
            </div>

            {/* Status */}
            <div className="flex flex-col gap-2">
              <FormFieldLabel>Status</FormFieldLabel>
              <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
                <SelectTrigger className="w-full h-14 bg-gray-50 dark:bg-[#1e1e2e] border-gray-200 dark:border-[#2a2a3e] text-gray-900 dark:text-white rounded-xl focus:border-purple-500 focus-visible:ring-1 focus-visible:ring-purple-500">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-white dark:bg-[#1e1e2e] border-gray-200 dark:border-[#2a2a3e] text-gray-900 dark:text-white">
                  <SelectItem value="TO_DO">📋 To Do</SelectItem>
                  <SelectItem value="IN_PROGRESS">🔄 In Progress</SelectItem>
                  <SelectItem value="IN_REVIEW">👀 In Review</SelectItem>
                  <SelectItem value="IN_QA">🧪 In QA</SelectItem>
                  <SelectItem value="IN_UAT">🎯 In UAT</SelectItem>
                  <SelectItem value="READY_FOR_RELEASE">🚀 Ready for Release</SelectItem>
                  <SelectItem value="DONE">✅ Done</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Assign Team Member */}
            <div className="flex flex-col gap-2">
              <FormFieldLabel>Assign To</FormFieldLabel>
              <IconSelectField
                icon={Users}
                value={formData.assignee}
                onValueChange={(value) => setFormData({ ...formData, assignee: value })}
                placeholder="Select team member"
                options={teamOptions}
              />
            </div>

            {/* Priority */}
            <div className="flex flex-col gap-2">
              <FormFieldLabel>Priority</FormFieldLabel>
              <IconSelectField
                icon={Flag}
                value={formData.priority}
                onValueChange={(value) => setFormData({ ...formData, priority: value })}
                placeholder="Select priority"
                options={[
                  { value: "low", label: "🟢 Low" },
                  { value: "medium", label: "🟡 Medium" },
                  { value: "high", label: "🔴 High" },
                  { value: "critical", label: "💥 Critical" }
                ]}
              />
            </div>

            {/* Deadline */}
            <div className="flex flex-col gap-2">
              <FormFieldLabel>Deadline</FormFieldLabel>
              <IconInputField
                icon={Calendar}
                type="date"
                value={formData.deadline}
                onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
              />
            </div>
          </div>

          <footer className="pt-4 pb-8">
            <Button
              type="submit"
              className="w-full flex items-center justify-center h-14 bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white rounded-xl shadow-lg shadow-purple-500/30 transition-transform active:scale-[0.98]"
            >
              Create Task
            </Button>
          </footer>
        </form>
      </section>
    </main>
  );
}
