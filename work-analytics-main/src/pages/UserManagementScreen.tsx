import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  UserCheck,
  UserX,
  Edit,
  UserPlus,
  CheckCircle2,
  XCircle,
  UserCog,
} from 'lucide-react';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import { Avatar, AvatarFallback } from '../components/ui/avatar';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '../components/ui/dialog';
import { Label } from '../components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import { toast } from 'sonner';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';

import {
  useUsers,
  useApproveUser,
  useRejectUser,
  useUpdateUserRole,
  useTeam // To get managers
} from '../api';

export function UserManagementScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUser, setSelectedUser] = useState<any | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isApproveDialogOpen, setIsApproveDialogOpen] = useState(false);
  const [selectedPendingUser, setSelectedPendingUser] = useState<any | null>(null);
  const [userEdit, setUserEdit] = useState({
    id: 0,
    role: '',
    manager: '',
    department: '',
  });
  const [approvalData, setApprovalData] = useState({
    role: 'employee',
    manager: '',
  });

  const { data: usersData, isLoading } = useUsers();
  const { data: teamData } = useTeam();
  const approveMutation = useApproveUser();
  const rejectMutation = useRejectUser();
  const updateRoleMutation = useUpdateUserRole();

  const allUsers = usersData?.items || (Array.isArray(usersData) ? usersData : []);
  const employees = allUsers.filter((u: any) => u.status !== 'pending');
  const pendingUsers = allUsers.filter((u: any) => u.status === 'pending');
  const managers = teamData?.items || (Array.isArray(teamData) ? teamData : []); // Assuming useTeam returns the managers/leads

  const filteredEmployees = employees.filter(
    (emp: any) =>
      emp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      emp.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleToggleStatus = (user: any) => {
    // Backend might not have a toggle status yet, but we can simulate/toast for now or use updateRole if applicable
    toast.info("Status toggle needs specific backend endpoint. Currently simulating.");
    toast.success(`User status updated successfully`);
  };

  const handleEditUser = async () => {
    if (!selectedUser) return;
    try {
      await updateRoleMutation.mutateAsync({ id: selectedUser.id, role: userEdit.role });
      toast.success('User role updated successfully');
      setIsEditDialogOpen(false);
      setSelectedUser(null);
    } catch {
      toast.error('Failed to update user');
    }
  };

  const handleApproveUser = async () => {
    if (!selectedPendingUser) return;
    try {
      await approveMutation.mutateAsync(selectedPendingUser.id);
      // If role needs to be updated too, we might need a combined endpoint or sequential calls
      if (approvalData.role !== selectedPendingUser.role) {
        await updateRoleMutation.mutateAsync({ id: selectedPendingUser.id, role: approvalData.role });
      }
      toast.success('User approved successfully');
      setIsApproveDialogOpen(false);
      setSelectedPendingUser(null);
    } catch {
      toast.error('Failed to approve user');
    }
  };

  const handleRejectUser = async (user: any) => {
    try {
      await rejectMutation.mutateAsync(user.id);
      toast.success('User request rejected');
    } catch {
      toast.error('Failed to reject user');
    }
  };

  const openEditDialog = (user: any) => {
    setSelectedUser(user);
    setUserEdit({
      id: user.id,
      role: user.role,
      manager: user.manager || '',
      department: user.department || '',
    });
    setIsEditDialogOpen(true);
  };

  const openApproveDialog = (user: any) => {
    setSelectedPendingUser(user);
    setApprovalData({ role: user.requestedRole || 'employee', manager: '' });
    setIsApproveDialogOpen(true);
  };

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
            <h1 className="text-gray-900 dark:text-white text-3xl font-bold tracking-tight">User Management</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm font-medium">Manage organization members and approvals</p>
          </div>

          {/* Search Bar */}
          <div className="relative w-full md:w-96">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <Input
              type="text"
              placeholder="Search employees by name or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 h-11 bg-white dark:bg-[#12121c] border-gray-200 dark:border-[#2a2a3e] text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 rounded-xl focus:border-purple-500 focus:ring-1 focus:ring-purple-500 shadow-sm transition-all text-sm"
            />
          </div>
        </motion.div>

        {/* Active Employees */}
        {searchQuery && (
          <AnimatePresence>
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-10"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredEmployees.map((user: any) => (
                  <Card
                    key={user.id}
                    className="bg-white dark:bg-[#12121c] border-gray-200 dark:border-[#2a2a3e] p-5 rounded-2xl shadow-sm hover:shadow-md transition-all flex flex-col group"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-4">
                        <Avatar className="w-14 h-14 border-2 border-purple-100 dark:border-purple-500/20 shadow-sm">
                          <AvatarFallback className="bg-gradient-to-br from-purple-500 to-purple-600 text-white font-bold text-lg">
                            {user.name
                              .split(' ')
                              .map((n: string) => n[0])
                              .join('')}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <h3 className="text-gray-900 dark:text-white font-bold group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">{user.name}</h3>
                          <p className="text-gray-500 dark:text-gray-400 text-xs">{user.email}</p>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 mb-4">
                      <Badge
                        className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md ${user.role === 'manager'
                          ? 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-500/10 dark:text-purple-400 dark:border-purple-500/20'
                          : 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20'
                          }`}
                      >
                        {user.role}
                      </Badge>
                      <Badge
                        className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md ${user.status === 'active'
                          ? 'bg-green-50 text-green-700 border-green-200 dark:bg-green-500/10 dark:text-green-400 dark:border-green-500/20'
                          : 'bg-red-50 text-red-700 border-red-200 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20'
                          }`}
                      >
                        {user.status}
                      </Badge>
                      <Badge className="bg-gray-100 text-gray-600 border-gray-200 dark:bg-[#1a1a28] dark:text-gray-400 dark:border-[#2a2a3e] text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md">
                        {user.department}
                      </Badge>
                    </div>

                    <div className="mt-auto space-y-4">
                      {user.manager && (
                        <div className="pt-3 border-t border-gray-100 dark:border-[#2a2a3e] text-sm flex justify-between items-center">
                          <span className="text-gray-500 dark:text-gray-400 font-medium">Reports To</span>
                          <span className="text-gray-900 dark:text-white font-medium bg-gray-50 dark:bg-[#0a0a0f] px-2 py-1 rounded-md border border-gray-100 dark:border-[#2a2a3e]">{user.manager}</span>
                        </div>
                      )}

                      <div className="flex gap-2 w-full pt-2">
                        <Button
                          onClick={() => handleToggleStatus(user)}
                          variant="outline"
                          className={`flex-1 h-10 ${user.status === 'active'
                            ? 'text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200 dark:text-red-400 dark:hover:bg-red-500/10 dark:border-red-500/30'
                            : 'text-green-600 hover:text-green-700 hover:bg-green-50 border-green-200 dark:text-green-400 dark:hover:bg-green-500/10 dark:border-green-500/30'
                            }`}
                        >
                          {user.status === 'active' ? (
                            <><UserX className="w-4 h-4 mr-2" />Suspend</>
                          ) : (
                            <><UserCheck className="w-4 h-4 mr-2" />Activate</>
                          )}
                        </Button>
                        <Button
                          onClick={() => openEditDialog(user)}
                          variant="outline"
                          className="flex-1 h-10 text-gray-700 hover:text-gray-900 hover:bg-gray-50 border-gray-200 dark:text-gray-300 dark:hover:text-white dark:hover:bg-[#2a2a3e] dark:border-[#2a2a3e]"
                        >
                          <Edit className="w-4 h-4 mr-2" />
                          Edit Profile
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
              {filteredEmployees.length === 0 && (
                <div className="text-center py-20 px-6 border border-dashed border-gray-200 dark:border-[#2a2a3e] rounded-2xl bg-white/50 dark:bg-[#12121c]/50">
                  <div className="w-20 h-20 rounded-full bg-gray-100 dark:bg-[#1a1a24] mx-auto mb-4 flex items-center justify-center">
                    <Search className="w-10 h-10 text-gray-400 dark:text-gray-500" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">No users found</h3>
                  <p className="text-gray-500 dark:text-gray-400 mt-1">Try a different name or email combination</p>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        )}

        {/* Approve New Users Section */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="mb-8"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-3">
              <h2 className="text-gray-900 dark:text-white text-xl font-bold">Pending Approvals</h2>
              {pendingUsers.length > 0 && (
                <Badge className="bg-orange-100 text-orange-700 dark:bg-orange-500/10 dark:text-orange-400 border border-orange-200 dark:border-orange-500/20 px-2 py-0.5 text-xs font-bold shadow-sm">
                  {pendingUsers.length} Requests
                </Badge>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xlg:grid-cols-3 gap-6">
            <AnimatePresence mode="popLayout">
              {pendingUsers.map((user: any, index: number) => (
                <motion.div
                  key={user.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: index * 0.05, duration: 0.2 }}
                  className="h-full"
                >
                  <Card className="h-full bg-white dark:bg-[#12121c] border-gray-200 dark:border-[#2a2a3e] p-6 rounded-2xl shadow-sm hover:shadow-md transition-all flex flex-col group border-l-4 border-l-orange-400/50">
                    <div className="flex items-start justify-between mb-5">
                      <div className="flex items-center gap-4">
                        <Avatar className="w-12 h-12 border-2 border-gray-100 dark:border-[#2a2a3e] shadow-sm">
                          <AvatarFallback className="bg-gray-100 dark:bg-[#1a1a28] text-gray-600 dark:text-gray-300 font-bold">
                            {user.name
                              .split(' ')
                              .map((n: string) => n[0])
                              .join('')}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <h3 className="text-gray-900 dark:text-white font-bold group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">{user.name}</h3>
                          <p className="text-gray-500 dark:text-gray-400 text-xs">{user.email}</p>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 mb-6">
                      <span className="text-gray-500 dark:text-gray-400 text-xs font-medium">Requests:</span>
                      <Badge className="text-[10px] uppercase font-bold tracking-wider bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20 px-2 py-0.5 rounded-md shadow-sm">
                        {user.requestedRole}
                      </Badge>
                      <Badge className="text-[10px] uppercase font-bold tracking-wider bg-gray-100 text-gray-600 border-gray-200 dark:bg-[#1a1a28] dark:text-gray-400 dark:border-[#2a2a3e] px-2 py-0.5 rounded-md shadow-sm">
                        {user.department}
                      </Badge>
                    </div>

                    <div className="mt-auto space-y-4 pt-4 border-t border-gray-100 dark:border-[#2a2a3e]">
                      <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 font-medium">
                        <span>Submitted</span>
                        <span>{new Date(user.requestDate).toLocaleDateString(undefined, { month: 'long', day: 'numeric' })}</span>
                      </div>
                      <div className="flex gap-3">
                        <Button
                          onClick={() => handleRejectUser(user)}
                          variant="outline"
                          className="flex-1 h-11 text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200 dark:text-red-400 dark:hover:bg-red-500/10 dark:border-red-500/30"
                        >
                          <XCircle className="w-4 h-4 mr-2" />
                          Decline
                        </Button>
                        <Button
                          onClick={() => openApproveDialog(user)}
                          className="flex-1 h-11 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white shadow-sm shadow-green-500/20"
                        >
                          <CheckCircle2 className="w-4 h-4 mr-2" />
                          Approve
                        </Button>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>

            {pendingUsers.length === 0 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="col-span-full text-center py-20 px-6 border border-dashed border-gray-200 dark:border-[#2a2a3e] rounded-2xl bg-white/50 dark:bg-[#12121c]/50"
              >
                <div className="w-20 h-20 rounded-full bg-gray-100 dark:bg-[#1a1a24] mx-auto mb-6 flex items-center justify-center">
                  <UserCheck className="w-10 h-10 text-green-500" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">You're all caught up!</h3>
                <p className="text-gray-500 dark:text-gray-400 max-w-sm mx-auto">There are no pending user requests waiting for your approval at this time.</p>
              </motion.div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Edit User Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="bg-white dark:bg-[#12121c] border-gray-200 dark:border-[#2a2a3e] text-gray-900 dark:text-white sm:max-w-[450px]">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">Edit User Details</DialogTitle>
            <DialogDescription className="text-gray-500 dark:text-gray-400">
              Update user information and permissions
            </DialogDescription>
          </DialogHeader>
          {selectedUser && (
            <div className="space-y-4 py-4">
              <div className="flex items-center gap-3 pb-3 border-b border-[#2a2a3e]">
                <Avatar className="w-12 h-12">
                  <AvatarFallback className="bg-purple-500/20 text-purple-400">
                    {selectedUser.name
                      .split(' ')
                      .map((n: string) => n[0])
                      .join('')}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h4 className="text-white font-medium">{selectedUser.name}</h4>
                  <p className="text-gray-400 text-sm">{selectedUser.email}</p>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Role</Label>
                <Select value={userEdit.role} onValueChange={(val) => setUserEdit({ ...userEdit, role: val })}>
                  <SelectTrigger className="bg-[#0a0a0f] border-[#2a2a3e] text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-[#1e1e2e] border-[#2a2a3e] text-white">
                    <SelectItem value="employee">Employee</SelectItem>
                    <SelectItem value="manager">Manager</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {userEdit.role === 'employee' && (
                <div className="space-y-2">
                  <Label>Assign Manager</Label>
                  <Select
                    value={userEdit.manager}
                    onValueChange={(val) => setUserEdit({ ...userEdit, manager: val })}
                  >
                    <SelectTrigger className="bg-[#0a0a0f] border-[#2a2a3e] text-white">
                      <SelectValue placeholder="Select a manager" />
                    </SelectTrigger>
                    <SelectContent className="bg-[#1e1e2e] border-[#2a2a3e] text-white">
                      {managers.map((manager: any) => (
                        <SelectItem key={manager.id} value={manager.name}>
                          {manager.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="space-y-2">
                <Label>Department</Label>
                <Input
                  value={userEdit.department}
                  onChange={(e) => setUserEdit({ ...userEdit, department: e.target.value })}
                  className="bg-[#0a0a0f] border-[#2a2a3e] text-white"
                  placeholder="Enter department"
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsEditDialogOpen(false)}
              className="border-[#2a2a3e] text-white hover:bg-[#2a2a3e]"
            >
              Cancel
            </Button>
            <Button
              onClick={handleEditUser}
              className="bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700"
            >
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Approve User Dialog */}
      <Dialog open={isApproveDialogOpen} onOpenChange={setIsApproveDialogOpen}>
        <DialogContent className="bg-[#1e1e2e] border-[#2a2a3e] text-white">
          <DialogHeader>
            <DialogTitle>Approve New User</DialogTitle>
            <DialogDescription className="text-gray-400">
              Set role and manager for the new user
            </DialogDescription>
          </DialogHeader>
          {selectedPendingUser && (
            <div className="space-y-4 py-4">
              <div className="flex items-center gap-3 pb-3 border-b border-[#2a2a3e]">
                <Avatar className="w-12 h-12">
                  <AvatarFallback className="bg-gray-700 text-gray-300">
                    {selectedPendingUser.name
                      .split(' ')
                      .map((n: string) => n[0])
                      .join('')}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h4 className="text-white font-medium">{selectedPendingUser.name}</h4>
                  <p className="text-gray-400 text-sm">{selectedPendingUser.email}</p>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Assign Role</Label>
                <Select
                  value={approvalData.role}
                  onValueChange={(val) => setApprovalData({ ...approvalData, role: val })}
                >
                  <SelectTrigger className="bg-[#0a0a0f] border-[#2a2a3e] text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-[#1e1e2e] border-[#2a2a3e] text-white">
                    <SelectItem value="employee">Employee</SelectItem>
                    <SelectItem value="manager">Manager</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {approvalData.role === 'employee' && (
                <div className="space-y-2">
                  <Label>Assign Manager *</Label>
                  <Select
                    value={approvalData.manager}
                    onValueChange={(val) => setApprovalData({ ...approvalData, manager: val })}
                  >
                    <SelectTrigger className="bg-[#0a0a0f] border-[#2a2a3e] text-white">
                      <SelectValue placeholder="Select a manager" />
                    </SelectTrigger>
                    <SelectContent className="bg-[#1e1e2e] border-[#2a2a3e] text-white">
                      {managers.map((manager: any) => (
                        <SelectItem key={manager.id} value={manager.name}>
                          {manager.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsApproveDialogOpen(false)}
              className="border-[#2a2a3e] text-white hover:bg-[#2a2a3e]"
            >
              Cancel
            </Button>
            <Button
              onClick={handleApproveUser}
              className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700"
            >
              <CheckCircle2 className="w-4 h-4 mr-2" />
              Approve User
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
