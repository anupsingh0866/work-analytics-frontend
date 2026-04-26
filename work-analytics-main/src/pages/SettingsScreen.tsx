import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router';
import {
  ArrowLeft, Save, Bell, Lock, Globe, Palette,
  User, Mail, Shield, Eye, EyeOff, Moon, Sun, Monitor, Settings
} from 'lucide-react';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Switch } from '../components/ui/switch';
import { Label } from '../components/ui/label';
import { Input } from '../components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { useTheme } from '../context/ThemeContext';

import { toast } from 'sonner';
import { useProfile, useUpdateProfile, useChangePassword } from '../api';

export function SettingsScreen() {
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();
  const { data: profile } = useProfile();
  const updateProfileMutation = useUpdateProfile();
  const changePasswordMutation = useChangePassword();

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  const [settings, setSettings] = useState({
    // Notifications
    emailNotifications: true,
    pushNotifications: true,
    taskReminders: true,
    weeklyReport: true,
    mentionNotifications: true,

    // Privacy
    showEmail: true,
    showPhone: false,
    showActivity: true,

    // Preferences
    language: 'en',
    timezone: 'America/Los_Angeles',
    tasksPerPage: 20,
    defaultView: 'LIST',
    autoAssignTasks: false,
    showCompletedTasks: true,
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  // Sync settings with profile data
  useEffect(() => {
    if (profile) {
      setSettings(prev => ({
        ...prev,
        ...profile.settings, // Assuming profile has a settings object
        emailNotifications: profile.emailNotifications ?? prev.emailNotifications,
        pushNotifications: profile.pushNotifications ?? prev.pushNotifications,
        showEmail: profile.showEmail ?? prev.showEmail,
        showPhone: profile.showPhone ?? prev.showPhone,
      }));
    }
  }, [profile]);

  const handleSettingChange = (key: string, value: boolean | string | number) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleSaveSettings = async () => {
    try {
      await updateProfileMutation.mutateAsync({
        // Map any relevant settings to the profile fields supported by the backend
        // For now, we'll assume the backend handles these settings flags
        ...settings as any
      });
      toast.success('Settings saved successfully');
    } catch (error: any) {
      toast.error(error.message || 'Failed to save settings');
    }
  };

  const handlePasswordChange = async () => {
    if (!passwordData.currentPassword || !passwordData.newPassword) {
      toast.error('Please fill in both current and new passwords');
      return;
    }
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }

    try {
      await changePasswordMutation.mutateAsync({
        oldPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword
      });
      toast.success('Password updated successfully');
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error: any) {
      toast.error(error.message || 'Failed to update password');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0a0a0f] pb-20">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 pt-8">
        {/* Header */}
        <motion.div
          className="flex items-center justify-between mb-8 pb-6 border-b border-gray-200 dark:border-[#2a2a3e]"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center gap-4">
            <Button
              onClick={() => navigate(-1)}
              variant="outline"
              className="w-10 h-10 p-0 rounded-xl bg-white dark:bg-[#12121c] border-gray-200 dark:border-[#2a2a3e] hover:bg-gray-50 dark:hover:bg-[#1a1a28] shadow-sm transition-all"
            >
              <ArrowLeft className="w-5 h-5 text-gray-700 dark:text-gray-300" />
            </Button>
            <div>
              <h1 className="text-gray-900 dark:text-white text-2xl font-bold tracking-tight">Settings Workspace</h1>
              <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Manage all your app preferences and configurations</p>
            </div>
          </div>
          <Button
            onClick={handleSaveSettings}
            className="h-10 px-6 bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white rounded-xl shadow-md font-medium"
          >
            <Save className="w-4 h-4 mr-2" />
            Save Changes
          </Button>
        </motion.div>

        {/* Tabs - Sidebar Layout */}
        <Tabs defaultValue="general" className="w-full flex flex-col md:flex-row gap-8 items-start">
          <Card className="w-full md:w-64 shrink-0 bg-white dark:bg-[#12121c] border-gray-200 dark:border-[#2a2a3e] p-3 rounded-2xl shadow-sm sticky top-6">
            <TabsList className="flex flex-col w-full h-auto bg-transparent items-stretch space-y-1 p-0">
              <TabsTrigger
                value="general"
                className="data-[state=active]:bg-purple-50 data-[state=active]:text-purple-700 hover:bg-gray-50 dark:data-[state=active]:bg-purple-500/10 dark:data-[state=active]:text-purple-400 dark:hover:bg-[#1a1a28] w-full justify-start px-4 py-3 rounded-xl text-sm font-medium transition-colors"
              >
                <Settings className="w-4 h-4 mr-3" />
                General Preferences
              </TabsTrigger>
              <TabsTrigger
                value="notifications"
                className="data-[state=active]:bg-purple-50 data-[state=active]:text-purple-700 hover:bg-gray-50 dark:data-[state=active]:bg-purple-500/10 dark:data-[state=active]:text-purple-400 dark:hover:bg-[#1a1a28] w-full justify-start px-4 py-3 rounded-xl text-sm font-medium transition-colors"
              >
                <Bell className="w-4 h-4 mr-3" />
                Notifications
              </TabsTrigger>
              <TabsTrigger
                value="security"
                className="data-[state=active]:bg-purple-50 data-[state=active]:text-purple-700 hover:bg-gray-50 dark:data-[state=active]:bg-purple-500/10 dark:data-[state=active]:text-purple-400 dark:hover:bg-[#1a1a28] w-full justify-start px-4 py-3 rounded-xl text-sm font-medium transition-colors"
              >
                <Shield className="w-4 h-4 mr-3" />
                Security & Privacy
              </TabsTrigger>
            </TabsList>
          </Card>

          {/* Settings Content Panels */}
          <div className="flex-1 min-w-0 w-full">
            {/* General Settings */}
            <TabsContent value="general" className="space-y-6 mt-0">
              {/* Theme */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Card className="bg-white dark:bg-[#12121c] border-gray-200 dark:border-[#2a2a3e] p-6 lg:p-8 rounded-2xl shadow-sm">
                  <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100 dark:border-[#2a2a3e]">
                    <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-500/10 flex items-center justify-center">
                      <Palette className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                    </div>
                    <div>
                      <h3 className="text-gray-900 dark:text-white font-bold text-lg">Theme Appearance</h3>
                      <p className="text-gray-500 dark:text-gray-400 text-sm">Customize the visual style of your workspace</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {[
                      { value: 'light', icon: Sun, label: 'Light Mode', desc: 'Clean aesthetics' },
                      { value: 'dark', icon: Moon, label: 'Dark Mode', desc: 'Easy on the eyes' },
                      { value: 'auto', icon: Monitor, label: 'System Auto', desc: 'Syncs with OS' }
                    ].map((themeOption) => (
                      <button
                        key={themeOption.value}
                        onClick={() => setTheme(themeOption.value as 'light' | 'dark')}
                        className={`p-6 rounded-2xl border-2 transition-all flex flex-col items-center group ${theme === themeOption.value
                          ? 'border-purple-500 bg-purple-50 dark:bg-purple-500/10'
                          : 'border-gray-200 dark:border-[#2a2a3e] hover:border-purple-300 dark:hover:border-purple-700 hover:bg-gray-50 dark:hover:bg-[#1a1a28]/50'
                          }`}
                      >
                        <themeOption.icon className={`w-8 h-8 mb-3 transition-transform group-hover:scale-110 ${theme === themeOption.value ? 'text-purple-600 dark:text-purple-400' : 'text-gray-400 dark:text-gray-500'
                          }`} />
                        <p className={`text-base tracking-tight mb-1 ${theme === themeOption.value ? 'text-purple-700 dark:text-purple-300 font-bold' : 'text-gray-700 dark:text-gray-300 font-medium'
                          }`}>
                          {themeOption.label}
                        </p>
                        <p className={`text-xs ${theme === themeOption.value ? 'text-purple-500/80 dark:text-purple-400/80' : 'text-gray-400 dark:text-gray-500'
                          }`}>{themeOption.desc}</p>
                      </button>
                    ))}
                  </div>
                </Card>
              </motion.div>

              {/* Language & Region */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <Card className="bg-white dark:bg-[#12121c] border-gray-200 dark:border-[#2a2a3e] p-6 lg:p-8 rounded-2xl shadow-sm">
                  <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100 dark:border-[#2a2a3e]">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center">
                      <Globe className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div>
                      <h3 className="text-gray-900 dark:text-white font-bold text-lg">Language & Regional Defaults</h3>
                      <p className="text-gray-500 dark:text-gray-400 text-sm">Configure how dates, times, and text appear</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label className="text-gray-700 dark:text-gray-300 font-medium ml-1">Interface Language</Label>
                      <select
                        title="Language"
                        value={settings.language}
                        onChange={(e) => handleSettingChange('language', e.target.value)}
                        className="w-full px-4 h-12 bg-gray-50 dark:bg-[#0a0a0f] border border-gray-200 dark:border-[#2a2a3e] rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all cursor-pointer"
                      >
                        <option value="en">English (US)</option>
                        <option value="es">Español</option>
                        <option value="fr">Français</option>
                        <option value="de">Deutsch</option>
                      </select>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-gray-700 dark:text-gray-300 font-medium ml-1">Current Timezone</Label>
                      <select
                        title="Timezone"
                        value={settings.timezone}
                        onChange={(e) => handleSettingChange('timezone', e.target.value)}
                        className="w-full px-4 h-12 bg-gray-50 dark:bg-[#0a0a0f] border border-gray-200 dark:border-[#2a2a3e] rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all cursor-pointer"
                      >
                        <option value="America/Los_Angeles">Pacific Time (PT) - US & Canada</option>
                        <option value="America/Denver">Mountain Time (MT)</option>
                        <option value="America/Chicago">Central Time (CT)</option>
                        <option value="America/New_York">Eastern Time (ET)</option>
                      </select>
                    </div>
                  </div>
                </Card>
              </motion.div>

              {/* Preferences */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <Card className="bg-white dark:bg-[#12121c] border-gray-200 dark:border-[#2a2a3e] p-6 lg:p-8 rounded-2xl shadow-sm">
                  <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100 dark:border-[#2a2a3e]">
                    <div className="w-10 h-10 rounded-xl bg-green-50 dark:bg-green-500/10 flex items-center justify-center">
                      <Settings className="w-5 h-5 text-green-600 dark:text-green-400" />
                    </div>
                    <div>
                      <h3 className="text-gray-900 dark:text-white font-bold text-lg">Application Behavior</h3>
                      <p className="text-gray-500 dark:text-gray-400 text-sm">Fine-tune how the app operates daily</p>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div className="flex items-center justify-between bg-gray-50 dark:bg-[#1a1a28]/50 p-4 rounded-xl border border-gray-100 dark:border-[#2a2a3e]">
                      <div>
                        <Label className="text-gray-900 dark:text-white font-bold text-base block mb-1">Show Completed Tasks</Label>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Display completed tasks natively in your standard list views.</p>
                      </div>
                      <Switch
                        checked={settings.showCompletedTasks}
                        onCheckedChange={(checked) => handleSettingChange('showCompletedTasks', checked)}
                      />
                    </div>

                    <div className="flex items-center justify-between bg-gray-50 dark:bg-[#1a1a28]/50 p-4 rounded-xl border border-gray-100 dark:border-[#2a2a3e]">
                      <div>
                        <Label className="text-gray-900 dark:text-white font-bold text-base block mb-1">Auto-assign Tasks</Label>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Automatically assign eligible incoming pending tasks to available members.</p>
                      </div>
                      <Switch
                        checked={settings.autoAssignTasks}
                        onCheckedChange={(checked) => handleSettingChange('autoAssignTasks', checked)}
                      />
                    </div>
                  </div>
                </Card>
              </motion.div>
            </TabsContent>

            {/* Notification Settings */}
            <TabsContent value="notifications" className="space-y-6 mt-0">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Card className="bg-white dark:bg-[#12121c] border-gray-200 dark:border-[#2a2a3e] p-6 lg:p-8 rounded-2xl shadow-sm">
                  <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100 dark:border-[#2a2a3e]">
                    <div className="w-10 h-10 rounded-xl bg-orange-50 dark:bg-orange-500/10 flex items-center justify-center">
                      <Bell className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                    </div>
                    <div>
                      <h3 className="text-gray-900 dark:text-white font-bold text-lg">Push & Email Notifications</h3>
                      <p className="text-gray-500 dark:text-gray-400 text-sm">Control exactly what and when you hear from us</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {[
                      { key: 'emailNotifications', label: 'Email Notifications', desc: 'Secure summaries via your inbox address' },
                      { key: 'pushNotifications', label: 'Browser Push Notifications', desc: 'Real-time alerts to your desktop center' },
                      { key: 'taskReminders', label: 'Task Deadline Reminders', desc: 'Get nudged 24h before a major objective is due' },
                      { key: 'weeklyReport', label: 'Weekly Status Report', desc: 'Summary of team performance delivered on Monday' },
                      { key: 'mentionNotifications', label: 'Workspace Mentions (@)', desc: 'Instant heads up when someone tags your handle' },
                    ].map((item, index) => (
                      <div key={index} className="flex items-center justify-between p-4 bg-white dark:bg-transparent border border-gray-100 dark:border-[#2a2a3e]/50 hover:border-gray-200 dark:hover:border-[#3a3a4e] transition-colors rounded-xl">
                        <div>
                          <Label className="text-gray-900 dark:text-white font-bold text-sm block mb-1">{item.label}</Label>
                          <p className="text-xs text-gray-500 dark:text-gray-400">{item.desc}</p>
                        </div>
                        <Switch
                          checked={(settings as any)[item.key]}
                          onCheckedChange={(checked) => handleSettingChange(item.key, checked)}
                        />
                      </div>
                    ))}
                  </div>
                </Card>
              </motion.div>
            </TabsContent>

            {/* Security Settings */}
            <TabsContent value="security" className="space-y-6 mt-0">
              {/* Change Password */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Card className="bg-white dark:bg-[#12121c] border-gray-200 dark:border-[#2a2a3e] p-6 lg:p-8 rounded-2xl shadow-sm">
                  <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100 dark:border-[#2a2a3e]">
                    <div className="w-10 h-10 rounded-xl bg-red-50 dark:bg-red-500/10 flex items-center justify-center">
                      <Lock className="w-5 h-5 text-red-600 dark:text-red-400" />
                    </div>
                    <div>
                      <h3 className="text-gray-900 dark:text-white font-bold text-lg">Change Global Password</h3>
                      <p className="text-gray-500 dark:text-gray-400 text-sm">Ensure your account uses a long, random string</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl">
                    <div className="md:col-span-2 space-y-2">
                      <Label className="text-gray-700 dark:text-gray-300 font-medium ml-1">Current Authorization Password</Label>
                      <div className="relative">
                        <Input
                          type={showCurrentPassword ? 'text' : 'password'}
                          value={passwordData.currentPassword}
                          onChange={(e) => setPasswordData(prev => ({ ...prev, currentPassword: e.target.value }))}
                          className="h-12 w-full pr-12 bg-gray-50 dark:bg-[#0a0a0f] border-gray-200 dark:border-[#2a2a3e] text-gray-900 dark:text-white rounded-xl focus:ring-2 focus:ring-purple-500 shadow-sm"
                          placeholder="••••••••••••"
                        />
                        <button
                          type="button"
                          onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                          className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                        >
                          {showCurrentPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-gray-700 dark:text-gray-300 font-medium ml-1">New Secure Password</Label>
                      <div className="relative">
                        <Input
                          type={showNewPassword ? 'text' : 'password'}
                          value={passwordData.newPassword}
                          onChange={(e) => setPasswordData(prev => ({ ...prev, newPassword: e.target.value }))}
                          className="h-12 w-full pr-12 bg-gray-50 dark:bg-[#0a0a0f] border-gray-200 dark:border-[#2a2a3e] text-gray-900 dark:text-white rounded-xl focus:ring-2 focus:ring-purple-500 shadow-sm"
                          placeholder="••••••••••••"
                        />
                        <button
                          type="button"
                          onClick={() => setShowNewPassword(!showNewPassword)}
                          className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                        >
                          {showNewPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-gray-700 dark:text-gray-300 font-medium ml-1">Confirm New Password</Label>
                      <div className="relative">
                        <Input
                          type="password"
                          value={passwordData.confirmPassword}
                          onChange={(e) => setPasswordData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                          className="h-12 w-full bg-gray-50 dark:bg-[#0a0a0f] border-gray-200 dark:border-[#2a2a3e] text-gray-900 dark:text-white rounded-xl focus:ring-2 focus:ring-purple-500 shadow-sm"
                          placeholder="••••••••••••"
                        />
                      </div>
                    </div>

                    <div className="md:col-span-2 pt-2">
                      <Button
                        onClick={handlePasswordChange}
                        className="h-11 px-8 w-max bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white rounded-xl shadow-md font-medium"
                      >
                        <Lock className="w-4 h-4 mr-2" />
                        Update Password Security
                      </Button>
                    </div>
                  </div>
                </Card>
              </motion.div>

              {/* Privacy */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <Card className="bg-white dark:bg-[#12121c] border-gray-200 dark:border-[#2a2a3e] p-6 lg:p-8 rounded-2xl shadow-sm">
                  <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100 dark:border-[#2a2a3e]">
                    <div className="w-10 h-10 rounded-xl bg-teal-50 dark:bg-teal-500/10 flex items-center justify-center">
                      <Shield className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                    </div>
                    <div>
                      <h3 className="text-gray-900 dark:text-white font-bold text-lg">Workplace Privacy Limits</h3>
                      <p className="text-gray-500 dark:text-gray-400 text-sm">Restrict what your co-workers can view on your profile.</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-[#1a1a28]/50 rounded-xl border border-gray-100 dark:border-[#2a2a3e]">
                      <div>
                        <Label className="text-gray-900 dark:text-white font-bold text-sm block mb-1">Make Email Public to Team</Label>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Your direct email will be visible on the roster.</p>
                      </div>
                      <Switch
                        checked={settings.showEmail}
                        onCheckedChange={(checked) => handleSettingChange('showEmail', checked)}
                      />
                    </div>

                    <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-[#1a1a28]/50 rounded-xl border border-gray-100 dark:border-[#2a2a3e]">
                      <div>
                        <Label className="text-gray-900 dark:text-white font-bold text-sm block mb-1">Make Phone Number Public</Label>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Mobile calls enabled from internal directory.</p>
                      </div>
                      <Switch
                        checked={settings.showPhone}
                        onCheckedChange={(checked) => handleSettingChange('showPhone', checked)}
                      />
                    </div>

                    <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-[#1a1a28]/50 rounded-xl border border-gray-100 dark:border-[#2a2a3e]">
                      <div>
                        <Label className="text-gray-900 dark:text-white font-bold text-sm block mb-1">Display Activity Status</Label>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Green dot "Online" and last seen capabilities.</p>
                      </div>
                      <Switch
                        checked={settings.showActivity}
                        onCheckedChange={(checked) => handleSettingChange('showActivity', checked)}
                      />
                    </div>
                  </div>
                </Card>
              </motion.div>
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </div>
  );
}
