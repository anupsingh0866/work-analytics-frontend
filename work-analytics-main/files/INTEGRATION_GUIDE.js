// ─────────────────────────────────────────────────────────────────────────────
// WORKANALYTICS FRONTEND — API INTEGRATION GUIDE
// How to use every API in every screen
// ─────────────────────────────────────────────────────────────────────────────


// ═══════════════════════════════════════════════════════════════════════════
// 1. SETUP — Install dependencies
// ═══════════════════════════════════════════════════════════════════════════

/*
npm install axios @tanstack/react-query @react-native-async-storage/async-storage

Wrap your App.js:

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30000,        // 30s before data considered stale
      cacheTime: 300000,       // 5min cache
    },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <NavigationContainer>
        ...
      </NavigationContainer>
    </QueryClientProvider>
  );
}
*/


// ═══════════════════════════════════════════════════════════════════════════
// 2. AUTH CONTEXT — Store user globally after login
// ═══════════════════════════════════════════════════════════════════════════

// src/context/AuthContext.js
import React, { createContext, useContext, useState, useEffect } from 'react';
import { authApi, TokenStorage } from '../api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // On app start, restore user from storage
    TokenStorage.getUser().then((u) => {
      setUser(u);
      setLoading(false);
    });
  }, []);

  const login = async (email, password) => {
    const data = await authApi.login(email, password);
    setUser(data.user);
    return data.user;
  };

  const logout = async () => {
    await authApi.logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);


// ═══════════════════════════════════════════════════════════════════════════
// 3. LOGIN SCREEN
// ═══════════════════════════════════════════════════════════════════════════

// screens/LoginScreen.js
/*
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';

export default function LoginScreen({ navigation }) {
  const { login } = useAuth();
  const [email, setEmail]     = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState('');

  const handleLogin = async () => {
    setLoading(true);
    setError('');
    try {
      const user = await login(email, password);
      // Navigate based on role
      if (user.role === 'EMPLOYEE') navigation.replace('EmployeeTabs');
      else navigation.replace('ManagerTabs');
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View>
      <TextInput value={email} onChangeText={setEmail} placeholder="Email" />
      <TextInput value={password} onChangeText={setPassword} secureTextEntry />
      {error ? <Text style={{ color: 'red' }}>{error}</Text> : null}
      <Button title={loading ? 'Logging in...' : 'Login'} onPress={handleLogin} disabled={loading} />
      <Button title="Forgot Password" onPress={() => navigation.navigate('ForgotPassword')} />
      <Button title="Register" onPress={() => navigation.navigate('Register')} />
    </View>
  );
}
*/


// ═══════════════════════════════════════════════════════════════════════════
// 4. DASHBOARD SCREEN
// ═══════════════════════════════════════════════════════════════════════════

// screens/DashboardScreen.js
/*
import { useDashboardStats, useUnreadCount } from '../api';

export default function DashboardScreen() {
  const { data: stats, isLoading, error } = useDashboardStats();
  const { data: unread } = useUnreadCount(); // for notification bell badge

  if (isLoading) return <ActivityIndicator />;
  if (error)     return <Text>Error loading dashboard</Text>;

  return (
    <ScrollView>
      // Notification badge
      <NotificationBell count={unread?.count || 0} />

      // Stats cards
      <StatCard label="Completed"   value={stats.completedTasks} />
      <StatCard label="In Progress" value={stats.inProgressTasks} />
      <StatCard label="Overdue"     value={stats.overdueTasks} />
      <StatCard label="Hours This Week" value={stats.totalHoursThisWeek} />

      // Performance ring
      <PerformanceRing score={stats.performanceScore} />

      // Upcoming deadlines
      {stats.upcomingDeadlines.map(task => (
        <TaskCard key={task.id} task={task} />
      ))}

      // Team section (MANAGER only)
      {stats.teamMembers && stats.teamMembers.map(member => (
        <TeamMemberCard key={member.userId} member={member} />
      ))}
    </ScrollView>
  );
}
*/


// ═══════════════════════════════════════════════════════════════════════════
// 5. PROJECTS SCREEN — LIST + CREATE
// ═══════════════════════════════════════════════════════════════════════════

// screens/ProjectsScreen.js
/*
import { useProjects, useCreateProject } from '../api';
import { useState } from 'react';

export default function ProjectsScreen({ navigation }) {
  const [filters, setFilters] = useState({ page: 1, limit: 20 });
  const { data, isLoading, refetch } = useProjects(filters);
  const createMutation = useCreateProject();

  const handleCreate = async (formData) => {
    try {
      const project = await createMutation.mutateAsync(formData);
      navigation.navigate('ProjectDetail', { projectId: project.id });
    } catch (err) {
      Alert.alert('Error', err.message);
    }
  };

  // Filter by status
  const filterByStatus = (status) => setFilters(f => ({ ...f, status, page: 1 }));

  return (
    <View>
      <StatusFilterBar onSelect={filterByStatus} />
      <FlatList
        data={data?.items}
        keyExtractor={item => item.id.toString()}
        renderItem={({ item }) => (
          <ProjectCard
            project={item}
            onPress={() => navigation.navigate('ProjectDetail', { projectId: item.id })}
          />
        )}
        onRefresh={refetch}
        refreshing={isLoading}
      />
      <FAB onPress={() => setShowModal(true)} />
      <CreateProjectModal onSubmit={handleCreate} loading={createMutation.isPending} />
    </View>
  );
}
*/


// ═══════════════════════════════════════════════════════════════════════════
// 6. TASK LIST SCREEN — with filters
// ═══════════════════════════════════════════════════════════════════════════

// screens/TasksScreen.js
/*
import { useTasks, useCreateTask, useAuth } from '../api';
import { useState } from 'react';

export default function TasksScreen({ route, navigation }) {
  const { user }  = useAuth();
  const projectId = route.params?.projectId;
  const [filters, setFilters] = useState({ page: 1, limit: 20, projectId });
  const { data, isLoading, refetch } = useTasks(filters);
  const createMutation = useCreateTask();

  const handleCreateTask = async (formData) => {
    // EMPLOYEE: backend forces assignedTo = caller — don't let UI change it
    const payload = user.role === 'EMPLOYEE'
      ? { ...formData, assignedTo: user.id }
      : formData;
    await createMutation.mutateAsync(payload);
  };

  // Kanban view — group by status
  const tasksByStatus = data?.items.reduce((acc, task) => {
    (acc[task.status] = acc[task.status] || []).push(task);
    return acc;
  }, {});

  return (
    <View>
      <FilterBar
        onStatusChange={(status) => setFilters(f => ({ ...f, status }))}
        onPriorityChange={(priority) => setFilters(f => ({ ...f, priority }))}
        onSearch={(search) => setFilters(f => ({ ...f, search }))}
      />
      <FlatList data={data?.items} ... />
    </View>
  );
}
*/


// ═══════════════════════════════════════════════════════════════════════════
// 7. TASK DETAIL SCREEN — status updates, comments, work logging
// ═══════════════════════════════════════════════════════════════════════════

// screens/TaskDetailScreen.js
/*
import {
  useTask, useTaskComments, useUpdateTaskStatus,
  useAddComment, useLogWork, useAuth
} from '../api';

export default function TaskDetailScreen({ route }) {
  const { taskId } = route.params;
  const { user }   = useAuth();

  const { data: task, isLoading }     = useTask(taskId);
  const { data: commentsPage }        = useTaskComments(taskId, { page: 1, limit: 20 });
  const statusMutation                = useUpdateTaskStatus(taskId);
  const commentMutation               = useAddComment(taskId);
  const logWorkMutation               = useLogWork();

  const [comment, setComment]     = useState('');
  const [hours, setHours]         = useState('');
  const [mentionedUsers, setMentionedUsers] = useState([]); // [{id, name}]

  const handleStatusChange = async (newStatus) => {
    await statusMutation.mutateAsync(newStatus);
  };

  const handleAddComment = async () => {
    if (!comment.trim()) return;
    await commentMutation.mutateAsync({
      comment,
      parentCommentId: null,
      mentionUserIds: mentionedUsers.map(u => u.id),
    });
    setComment('');
    setMentionedUsers([]);
  };

  const handleLogWork = async () => {
    await logWorkMutation.mutateAsync({
      taskId,
      hours: parseFloat(hours),
      description: 'Work logged from app',
    });
    setHours('');
  };

  if (isLoading || !task) return <ActivityIndicator />;

  return (
    <ScrollView>
      <Text>{task.title}</Text>
      <StatusBadge status={task.status} />
      <PriorityBadge priority={task.priority} />
      <ProgressBar progress={task.progress} />
      <Text>Assigned to: {task.assignedTo?.name}</Text>
      <Text>Hours logged: {task.loggedHours}</Text>

      // Status update (7 stages)
      <StatusStepper currentStatus={task.status} onSelect={handleStatusChange} />

      // Log work
      <TextInput value={hours} onChangeText={setHours} keyboardType="numeric" placeholder="Hours" />
      <Button title="Log Work" onPress={handleLogWork} loading={logWorkMutation.isPending} />

      // Comments with @mention support
      <CommentList comments={commentsPage?.items} />
      <MentionInput
        value={comment}
        onChange={setComment}
        onMention={setMentionedUsers}
        // When user types @, show team member picker
        // Add selected user to mentionedUsers array
      />
      <Button title="Comment" onPress={handleAddComment} loading={commentMutation.isPending} />
    </ScrollView>
  );
}
*/


// ═══════════════════════════════════════════════════════════════════════════
// 8. NOTIFICATIONS SCREEN — with badge and mark as read
// ═══════════════════════════════════════════════════════════════════════════

// screens/NotificationsScreen.js
/*
import { useNotifications, useMarkAsRead, useMarkAllAsRead, useUnreadCount } from '../api';

export default function NotificationsScreen() {
  const { data, isLoading, refetch } = useNotifications({ page: 1, limit: 30 });
  const markRead                     = useMarkAsRead();
  const markAll                      = useMarkAllAsRead();
  const { data: unread }             = useUnreadCount();

  const handleMarkRead = async (id) => {
    await markRead.mutateAsync(id);
  };

  const getNotificationIcon = (type) => {
    const icons = {
      TASK_ASSIGNED:       '📋',
      TASK_UPDATED:        '✏️',
      TASK_COMPLETED:      '✅',
      COMMENT_ADDED:       '💬',
      MENTION:             '@',
      DEADLINE_REMINDER:   '⏰',
      ACHIEVEMENT_UNLOCKED:'🏆',
    };
    return icons[type] || '🔔';
  };

  return (
    <View>
      <Button title="Mark All Read" onPress={() => markAll.mutateAsync()} />
      <FlatList
        data={data?.items}
        renderItem={({ item }) => (
          <NotificationItem
            notification={item}
            icon={getNotificationIcon(item.type)}
            onPress={() => handleMarkRead(item.id)}
            unread={!item.isRead}
          />
        )}
        onRefresh={refetch}
      />
    </View>
  );
}
*/


// ═══════════════════════════════════════════════════════════════════════════
// 9. PROFILE SCREEN — with settings and achievements
// ═══════════════════════════════════════════════════════════════════════════

// screens/ProfileScreen.js
/*
import { useProfile, useAchievements, useUpdateSettings, usePerformanceHistory } from '../api';

export default function ProfileScreen() {
  const { data: profile }      = useProfile();
  const { data: achievements } = useAchievements();
  const { data: history }      = usePerformanceHistory('MONTH');
  const settingsMutation       = useUpdateSettings();

  const handleThemeChange = async (theme) => {
    await settingsMutation.mutateAsync({ theme });
  };

  if (!profile) return <ActivityIndicator />;

  return (
    <ScrollView>
      <Avatar uri={profile.avatar} />
      <Text>{profile.name}</Text>
      <Text>{profile.role} · {profile.department}</Text>

      // XP and level
      <XpBar currentXp={profile.xp} nextLevelXp={profile.nextLevelXp} level={profile.level} />

      // Stats
      <StatRow label="Completed Tasks" value={profile.stats.completedTasks} />
      <StatRow label="Completion Rate" value={`${profile.stats.completionRate}%`} />
      <StatRow label="Hours Logged" value={profile.stats.totalHoursLogged} />

      // Performance chart
      <LineChart data={history?.history} xKey="period" yKey="score" />

      // Achievements
      <AchievementGrid
        achievements={achievements?.achievements}
        // rarity colors: COMMON=gray, RARE=blue, EPIC=purple, LEGENDARY=gold
      />

      // Settings
      <ThemeToggle current={profile.settings.theme} onChange={handleThemeChange} />
    </ScrollView>
  );
}
*/


// ═══════════════════════════════════════════════════════════════════════════
// 10. WORK LOG SCREEN — log hours with calendar
// ═══════════════════════════════════════════════════════════════════════════

// screens/WorkLogScreen.js
/*
import { useWorkLogs, useWorkLogSummary, useLogWork } from '../api';
import { format, startOfMonth, endOfMonth } from 'date-fns';

export default function WorkLogScreen() {
  const today = new Date();
  const startDate = format(startOfMonth(today), 'yyyy-MM-dd');
  const endDate   = format(endOfMonth(today),   'yyyy-MM-dd');

  const { data: logs }    = useWorkLogs({ startDate, endDate, page: 1, limit: 50 });
  const { data: summary } = useWorkLogSummary(startDate, endDate);
  const logMutation       = useLogWork();

  return (
    <ScrollView>
      // Summary cards
      <StatCard label="This Week"  value={`${summary?.thisWeekHours}h`} />
      <StatCard label="This Month" value={`${summary?.thisMonthHours}h`} />

      // Bar chart — daily hours
      <BarChart data={summary?.dailyBreakdown} xKey="date" yKey="hours" />

      // Project breakdown
      {summary?.projectBreakdown.map(p => (
        <Row key={p.projectId} label={p.projectName} value={`${p.hours}h`} />
      ))}

      // Log entry form
      <LogWorkForm onSubmit={({ taskId, hours, description, date }) =>
        logMutation.mutateAsync({ taskId, hours, description, logDate: date })
      } />

      // Recent logs list
      <FlatList data={logs?.items} ... />
    </ScrollView>
  );
}
*/


// ═══════════════════════════════════════════════════════════════════════════
// 11. ERROR HANDLING PATTERN — consistent across all screens
// ═══════════════════════════════════════════════════════════════════════════

/*
// Helper to extract clean error message from any error type
export const getErrorMessage = (error) => {
  if (error?.response?.data?.error?.message) {
    return error.response.data.error.message;
  }
  if (error?.message) return error.message;
  return 'An unexpected error occurred';
};

// Usage:
try {
  await someApiCall();
} catch (err) {
  Alert.alert('Error', getErrorMessage(err));
}

// With React Query mutations:
const mutation = useMutation({
  mutationFn: someApiCall,
  onError: (err) => Alert.alert('Error', getErrorMessage(err)),
  onSuccess: (data) => console.log('Success', data),
});
*/


// ═══════════════════════════════════════════════════════════════════════════
// 12. ENUM VALUES — exact strings to use in API calls
// ═══════════════════════════════════════════════════════════════════════════

export const ENUMS = {
  ROLE:         ['EMPLOYEE', 'MANAGER', 'ADMIN'],
  USER_STATUS:  ['ACTIVE', 'INACTIVE', 'SUSPENDED'],

  PROJECT_STATUS: ['TO_DO', 'IN_PROGRESS', 'COMPLETED'],

  PRIORITY:     ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
  PRIORITY_COLORS: {
    LOW:      '#10B981',
    MEDIUM:   '#F59E0B',
    HIGH:     '#EF4444',
    CRITICAL: '#7C3AED',
  },

  TASK_STATUS: [
    'TO_DO', 'IN_PROGRESS', 'IN_REVIEW',
    'IN_QA', 'IN_UAT', 'READY_FOR_RELEASE', 'DONE',
  ],
  TASK_STATUS_LABELS: {
    TO_DO:              'To Do',
    IN_PROGRESS:        'In Progress',
    IN_REVIEW:          'In Review',
    IN_QA:              'In QA',
    IN_UAT:             'In UAT',
    READY_FOR_RELEASE:  'Ready for Release',
    DONE:               'Done',
  },

  TASK_TYPE:    ['STORY', 'TASK', 'BUG', 'FEATURE', 'IMPROVEMENT', 'SUB_TASK', 'RESEARCH', 'DOCUMENTATION'],
  TASK_TYPE_ICONS: {
    STORY:         '📖',
    TASK:          '✅',
    BUG:           '🐛',
    FEATURE:       '⭐',
    IMPROVEMENT:   '📈',
    SUB_TASK:      '📎',
    RESEARCH:      '🔬',
    DOCUMENTATION: '📝',
  },

  NOTIFICATION_TYPE: [
    'TASK_ASSIGNED', 'TASK_UPDATED', 'TASK_COMPLETED',
    'COMMENT_ADDED', 'MENTION', 'DEADLINE_REMINDER',
    'PROJECT_UPDATED', 'ACHIEVEMENT_UNLOCKED',
  ],

  ACHIEVEMENT_RARITY:   ['COMMON', 'RARE', 'EPIC', 'LEGENDARY'],
  ACHIEVEMENT_COLORS: {
    COMMON:    '#9CA3AF',
    RARE:      '#3B82F6',
    EPIC:      '#8B5CF6',
    LEGENDARY: '#F59E0B',
  },

  THEME:            ['LIGHT', 'DARK', 'AUTO'],
  DEFAULT_VIEW:     ['LIST', 'KANBAN', 'CALENDAR'],
  MEMBER_ROLE:      ['OWNER', 'LEAD', 'MEMBER', 'VIEWER'],
};
