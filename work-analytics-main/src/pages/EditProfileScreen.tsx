import { useState } from 'react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router';
import { ArrowLeft, User, Mail, Phone, MapPin, Briefcase, Calendar, Save, Camera } from 'lucide-react';
import { Card } from '../components/ui/card';
import { Avatar, AvatarFallback } from '../components/ui/avatar';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Label } from '../components/ui/label';
import { toast } from 'sonner';

import { useEffect } from 'react';
import { useProfile, useUpdateProfile } from '../api';

export function EditProfileScreen() {
  const navigate = useNavigate();
  const { data: profile } = useProfile();
  const updateProfileMutation = useUpdateProfile();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    location: '',
    department: '',
    designation: '',
    bio: '',
    joinDate: '',
  });

  useEffect(() => {
    if (profile) {
      setFormData({
        name: profile.name || '',
        email: profile.email || '',
        phone: profile.phone || '',
        location: profile.location || '',
        department: profile.department || '',
        designation: profile.designation || profile.role || '',
        bio: profile.bio || '',
        joinDate: profile.createdAt ? new Date(profile.createdAt).toISOString().split('T')[0] : '',
      });
    }
  }, [profile]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSave = async () => {
    try {
      await updateProfileMutation.mutateAsync(formData);
      toast.success('Profile updated successfully!');
      navigate('/profile');
    } catch (error: any) {
      toast.error(error.message || 'Failed to update profile');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0a0a0f] pb-20">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 pt-8">
        {/* Header */}
        <motion.div
          className="flex items-center gap-4 mb-8"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <motion.button
            onClick={() => navigate(-1)}
            className="w-10 h-10 rounded-xl bg-white dark:bg-[#12121c] border border-gray-200 dark:border-[#2a2a3e] flex items-center justify-center text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white dark:hover:bg-[#1a1a28] shadow-sm transition-all"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <ArrowLeft className="w-5 h-5" />
          </motion.button>
          <div>
            <h1 className="text-gray-900 dark:text-white text-2xl font-bold tracking-tight">Edit Profile</h1>
            <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Manage your personal information and preferences.</p>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Avatar & Actions */}
          <div className="lg:col-span-1">
            <div className="sticky top-6 space-y-6">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.1 }}
              >
                <Card className="bg-white dark:bg-[#12121c] border-gray-200 dark:border-[#2a2a3e] p-8 rounded-2xl shadow-sm relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-purple-100 dark:bg-purple-500/10 rounded-full blur-3xl opacity-50" />
                  <div className="relative flex flex-col items-center text-center">
                    <div className="relative group mb-6 cursor-pointer">
                      <Avatar className="w-32 h-32 border-4 border-white dark:border-[#1e1e2e] shadow-xl group-hover:opacity-80 transition-opacity">
                        <AvatarFallback className="bg-gradient-to-br from-purple-500 to-purple-700 text-white text-4xl font-bold">
                          {formData.name?.[0] || 'U'}
                        </AvatarFallback>
                      </Avatar>
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        className="absolute bottom-1 right-1 w-10 h-10 rounded-full bg-gradient-to-r from-purple-500 to-purple-600 flex items-center justify-center text-white shadow-lg ring-4 ring-white dark:ring-[#1e1e2e]"
                      >
                        <Camera className="w-5 h-5" />
                      </motion.button>
                      <div className="absolute inset-0 flex items-center justify-center rounded-full bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                        <span className="text-white text-sm font-semibold">Change Photo</span>
                      </div>
                    </div>
                    <h3 className="text-gray-900 dark:text-white font-bold text-lg">{formData.name}</h3>
                    <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">{formData.email}</p>
                  </div>
                </Card>
              </motion.div>

              {/* Save Button */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Button
                  onClick={handleSave}
                  className="w-full h-12 bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white rounded-xl text-base font-semibold shadow-md"
                >
                  <Save className="w-5 h-5 mr-2" />
                  Save Changes
                </Button>
              </motion.div>
            </div>
          </div>

          {/* Right Column - Edit Form */}
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card className="bg-white dark:bg-[#12121c] border-gray-200 dark:border-[#2a2a3e] p-6 lg:p-8 rounded-2xl shadow-sm">
                <div className="mb-6 pb-4 border-b border-gray-100 dark:border-[#2a2a3e]">
                  <h3 className="text-gray-900 dark:text-white font-bold text-xl">Personal Information</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-6">
                  {/* Full Name */}
                  <div className="space-y-2 md:col-span-2 lg:col-span-1">
                    <Label htmlFor="name" className="text-gray-700 dark:text-gray-300 flex items-center gap-2 font-medium">
                      <User className="w-4 h-4 text-purple-500" />
                      Full Name
                    </Label>
                    <Input
                      id="name"
                      name="name"
                      type="text"
                      value={formData.name}
                      onChange={handleInputChange}
                      className="h-11 bg-gray-50 dark:bg-[#0a0a0f] border-gray-200 dark:border-[#2a2a3e] text-gray-900 dark:text-white rounded-xl focus:border-purple-500 focus:ring-1 focus:ring-purple-500"
                    />
                  </div>

                  {/* Email */}
                  <div className="space-y-2 md:col-span-2 lg:col-span-1">
                    <Label htmlFor="email" className="text-gray-700 dark:text-gray-300 flex items-center gap-2 font-medium">
                      <Mail className="w-4 h-4 text-purple-500" />
                      Email Address
                    </Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      className="h-11 bg-gray-50 dark:bg-[#0a0a0f] border-gray-200 dark:border-[#2a2a3e] text-gray-900 dark:text-white rounded-xl focus:border-purple-500 focus:ring-1 focus:ring-purple-500"
                    />
                  </div>

                  {/* Phone */}
                  <div className="space-y-2 lg:col-span-1">
                    <Label htmlFor="phone" className="text-gray-700 dark:text-gray-300 flex items-center gap-2 font-medium">
                      <Phone className="w-4 h-4 text-purple-500" />
                      Phone Number
                    </Label>
                    <Input
                      id="phone"
                      name="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={handleInputChange}
                      className="h-11 bg-gray-50 dark:bg-[#0a0a0f] border-gray-200 dark:border-[#2a2a3e] text-gray-900 dark:text-white rounded-xl focus:border-purple-500 focus:ring-1 focus:ring-purple-500"
                    />
                  </div>

                  {/* Location */}
                  <div className="space-y-2 lg:col-span-1">
                    <Label htmlFor="location" className="text-gray-700 dark:text-gray-300 flex items-center gap-2 font-medium">
                      <MapPin className="w-4 h-4 text-purple-500" />
                      Location
                    </Label>
                    <Input
                      id="location"
                      name="location"
                      type="text"
                      value={formData.location}
                      onChange={handleInputChange}
                      className="h-11 bg-gray-50 dark:bg-[#0a0a0f] border-gray-200 dark:border-[#2a2a3e] text-gray-900 dark:text-white rounded-xl focus:border-purple-500 focus:ring-1 focus:ring-purple-500"
                    />
                  </div>

                  <div className="md:col-span-2 mt-2 mb-2 pt-6 border-t border-gray-100 dark:border-[#2a2a3e]">
                    <h3 className="text-gray-900 dark:text-white font-bold text-xl">Work Information</h3>
                  </div>

                  {/* Department */}
                  <div className="space-y-2 lg:col-span-1">
                    <Label htmlFor="department" className="text-gray-700 dark:text-gray-300 flex items-center gap-2 font-medium">
                      <Briefcase className="w-4 h-4 text-purple-500" />
                      Department
                    </Label>
                    <Input
                      id="department"
                      name="department"
                      type="text"
                      value={formData.department}
                      onChange={handleInputChange}
                      className="h-11 bg-gray-50 dark:bg-[#0a0a0f] border-gray-200 dark:border-[#2a2a3e] text-gray-900 dark:text-white rounded-xl focus:border-purple-500 focus:ring-1 focus:ring-purple-500"
                    />
                  </div>

                  {/* Designation */}
                  <div className="space-y-2 lg:col-span-1">
                    <Label htmlFor="designation" className="text-gray-700 dark:text-gray-300 flex items-center gap-2 font-medium">
                      <Briefcase className="w-4 h-4 text-purple-500" />
                      Designation
                    </Label>
                    <Input
                      id="designation"
                      name="designation"
                      type="text"
                      value={formData.designation}
                      onChange={handleInputChange}
                      className="h-11 bg-gray-50 dark:bg-[#0a0a0f] border-gray-200 dark:border-[#2a2a3e] text-gray-900 dark:text-white rounded-xl focus:border-purple-500 focus:ring-1 focus:ring-purple-500"
                    />
                  </div>

                  {/* Join Date */}
                  <div className="space-y-2 lg:col-span-1">
                    <Label htmlFor="joinDate" className="text-gray-700 dark:text-gray-300 flex items-center gap-2 font-medium">
                      <Calendar className="w-4 h-4 text-purple-500" />
                      Joining Date
                    </Label>
                    <Input
                      id="joinDate"
                      name="joinDate"
                      type="date"
                      value={formData.joinDate}
                      onChange={handleInputChange}
                      className="h-11 bg-gray-50 dark:bg-[#0a0a0f] border-gray-200 dark:border-[#2a2a3e] text-gray-900 dark:text-white rounded-xl focus:border-purple-500 focus:ring-1 focus:ring-purple-500"
                    />
                  </div>

                  {/* Bio */}
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="bio" className="text-gray-700 dark:text-gray-300 font-medium">
                      Bio
                    </Label>
                    <Textarea
                      id="bio"
                      name="bio"
                      value={formData.bio}
                      onChange={handleInputChange}
                      rows={5}
                      className="bg-gray-50 dark:bg-[#0a0a0f] border-gray-200 dark:border-[#2a2a3e] text-gray-900 dark:text-white rounded-xl focus:border-purple-500 focus:ring-1 focus:ring-purple-500 resize-none"
                      placeholder="Tell us about yourself..."
                    />
                  </div>
                </div>
              </Card>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
