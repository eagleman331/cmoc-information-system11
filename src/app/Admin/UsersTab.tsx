import React, { useState } from 'react';
import { UserPlus, MoreVertical, Trash2, Shield, Filter, Clock, Edit3, ArrowRight, X, Check, AlertCircle } from 'lucide-react';
import { cn, User } from '../../constants';

interface UsersTabProps {
  users: User[];
  pendingUpdates?: any[];
  onAddUser: () => void;
  onDeleteUser: (id: string) => void;
  onUpdateRole: (id: string, role: User['role'], crgId?: string) => Promise<void> | void;
  onNavigateToApprovals?: () => void;
}

const CRG_OPTIONS = [
  'CRG1', 'CRG2', 'CRG3', 'CRG4', 'CRG5', 'CRG6', 'CRG7', 'CRG8', 'CRG-NCR', 'CRG-GHQ'
];

const ROLES_INFO: { role: User['role']; label: string; description: string; color: string }[] = [
  { role: 'Manager', label: 'Manager', description: 'Full system management and approval authority', color: 'text-purple-700 bg-purple-50 border-purple-200' },
  { role: 'Admin', label: 'Admin', description: 'Manage projects, investors, and system records', color: 'text-blue-700 bg-blue-50 border-blue-200' },
  { role: 'CRG-Commander', label: 'CRG Commander', description: 'Review and approve local CRG encoder submissions', color: 'text-emerald-700 bg-emerald-50 border-emerald-200' },
  { role: 'CRG-Encoder', label: 'CRG Encoder', description: 'Draft and submit CRG project updates for review', color: 'text-amber-700 bg-amber-50 border-amber-200' },
  { role: 'Guest', label: 'Guest', description: 'Read-only access to public project information', color: 'text-slate-700 bg-slate-50 border-slate-200' }
];

export const UsersTab: React.FC<UsersTabProps> = ({ 
  users, 
  pendingUpdates = [], 
  onAddUser, 
  onDeleteUser, 
  onUpdateRole,
  onNavigateToApprovals 
}) => {
  const [roleFilter, setRoleFilter] = useState<string>('All');
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [selectedUserForRoleChange, setSelectedUserForRoleChange] = useState<User | null>(null);
  const [targetRole, setTargetRole] = useState<User['role']>('Guest');
  const [targetCrgId, setTargetCrgId] = useState<string>('CRG1');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const filteredUsers = users.filter(user => 
    roleFilter === 'All' || user.role === roleFilter
  );

  const openRoleChangeModal = (user: User) => {
    setSelectedUserForRoleChange(user);
    setTargetRole(user.role);
    setTargetCrgId(user.crgId || 'CRG1');
    setActiveMenu(null);
  };

  const handleSubmitRoleChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserForRoleChange) return;

    try {
      setIsSubmitting(true);
      const isCrgRole = targetRole === 'CRG-Commander' || targetRole === 'CRG-Encoder';
      await onUpdateRole(
        selectedUserForRoleChange.id, 
        targetRole, 
        isCrgRole ? targetCrgId : undefined
      );
      setSelectedUserForRoleChange(null);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Find pending role updates for a user
  const getPendingRoleUpdate = (userId: string) => {
    return pendingUpdates.find(
      u => u.type === 'UPDATE_USER_ROLE' && u.targetId === userId && u.status === 'pending'
    );
  };

  return (
    <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
      <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h3 className="text-xl font-bold text-slate-900">System Users</h3>
          <p className="text-slate-500 text-sm">
            Manage system access and roles. Click any user's role badge to request a role change.
          </p>
        </div>
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:flex-none">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <select 
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="pl-10 pr-8 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-600 outline-none focus:ring-2 focus:ring-emerald-500/20 appearance-none cursor-pointer w-full"
            >
              <option value="All">All Roles</option>
              <option value="Manager">Manager</option>
              <option value="Admin">Admin</option>
              <option value="CRG-Commander">CRG-Commander</option>
              <option value="CRG-Encoder">CRG-Encoder</option>
              <option value="Guest">Guest</option>
            </select>
          </div>
          <button 
            onClick={onAddUser}
            className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-xl text-sm font-bold hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            <UserPlus size={18} />
            Add User
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-slate-50 text-slate-500 text-xs font-bold uppercase tracking-widest">
              <th className="px-6 py-4">User</th>
              <th className="px-6 py-4">Role & Group (Click to Change)</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4">Last Active</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredUsers.map((user) => {
              const pendingUpdate = getPendingRoleUpdate(user.id);
              const isCrg = user.role === 'CRG-Commander' || user.role === 'CRG-Encoder';

              return (
                <tr key={user.id} className="hover:bg-slate-50/70 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 text-sm font-bold shadow-sm">
                        {(user.name || user.displayName || 'U')[0]?.toUpperCase()}
                      </div>
                      <div>
                        <div className="font-bold text-slate-900">{user.name || user.displayName || 'Anonymous User'}</div>
                        <div className="text-xs text-slate-500">{user.email}</div>
                      </div>
                    </div>
                  </td>
                  
                  {/* Clickable Role Column */}
                  <td className="px-6 py-4">
                    <div className="flex flex-col gap-1.5 items-start">
                      <button
                        type="button"
                        onClick={() => openRoleChangeModal(user)}
                        title="Click to request role change"
                        className={cn(
                          "inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all text-left group-hover:shadow-sm cursor-pointer",
                          user.role === 'Manager' ? "bg-purple-50 text-purple-700 border-purple-200 hover:bg-purple-100" :
                          user.role === 'Admin' ? "bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100" :
                          user.role === 'CRG-Commander' ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100" :
                          user.role === 'CRG-Encoder' ? "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100" :
                          "bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200"
                        )}
                      >
                        <Shield size={13} className="opacity-70" />
                        <span>{user.role}</span>
                        {isCrg && user.crgId && (
                          <span className="px-1.5 py-0.5 bg-white/70 rounded text-[10px] uppercase tracking-wider font-extrabold">
                            {user.crgId}
                          </span>
                        )}
                        <Edit3 size={12} className="opacity-40 group-hover:opacity-100 transition-opacity ml-1" />
                      </button>

                      {pendingUpdate && (
                        <button
                          type="button"
                          onClick={() => onNavigateToApprovals?.()}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-600 bg-amber-50/80 px-2 py-0.5 rounded-md border border-amber-200/60 hover:bg-amber-100 transition-colors"
                        >
                          <Clock size={11} className="animate-spin text-amber-500" />
                          <span>Pending Approval: {pendingUpdate.data?.newRole || pendingUpdate.data?.role}</span>
                          {pendingUpdate.data?.newCrgId && <span>({pendingUpdate.data.newCrgId})</span>}
                        </button>
                      )}
                    </div>
                  </td>

                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className={cn("w-2 h-2 rounded-full", user.status === 'active' ? "bg-emerald-500 ring-4 ring-emerald-50" : "bg-slate-300")} />
                      <span className="text-sm font-medium text-slate-600 capitalize">{user.status}</span>
                    </div>
                  </td>

                  <td className="px-6 py-4 text-sm text-slate-500">
                    {typeof user.lastActive === 'object' && user.lastActive !== null && 'seconds' in user.lastActive
                      ? new Date((user.lastActive as any).seconds * 1000).toLocaleString()
                      : String(user.lastActive || 'Never')}
                  </td>

                  <td className="px-6 py-4 text-right relative">
                    <button 
                      onClick={() => setActiveMenu(activeMenu === user.id ? null : user.id)}
                      className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-all"
                    >
                      <MoreVertical size={18} />
                    </button>

                    {activeMenu === user.id && (
                      <>
                        <div 
                          className="fixed inset-0 z-10" 
                          onClick={() => setActiveMenu(null)}
                        />
                        <div className="absolute right-6 top-12 w-48 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-20 animate-in fade-in zoom-in duration-200 text-left">
                          <button
                            onClick={() => openRoleChangeModal(user)}
                            className="w-full px-4 py-2.5 text-left text-sm text-slate-700 hover:bg-slate-50 transition-colors flex items-center gap-2 font-medium"
                          >
                            <Shield size={15} className="text-slate-400" />
                            Change Role...
                          </button>
                          <div className="h-px bg-slate-100 my-1" />
                          <button
                            onClick={() => {
                              if (confirm(`Are you sure you want to delete user ${user.name || user.email}?`)) {
                                onDeleteUser(user.id);
                              }
                              setActiveMenu(null);
                            }}
                            className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 transition-colors flex items-center gap-2"
                          >
                            <Trash2 size={14} />
                            Delete User
                          </button>
                        </div>
                      </>
                    )}
                  </td>
                </tr>
              );
            })}
            {filteredUsers.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-slate-500 italic">
                  No users found with the selected role.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Dedicated Change Role Modal */}
      {selectedUserForRoleChange && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-start mb-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-purple-50 flex items-center justify-center text-purple-700 border border-purple-100">
                  <Shield size={24} />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900">Change User Role</h3>
                  <p className="text-xs text-slate-500">Request a new role assignment for this account.</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedUserForRoleChange(null)}
                className="text-slate-400 hover:text-slate-600 p-2 hover:bg-slate-100 rounded-full transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmitRoleChange} className="space-y-5">
              {/* User Profile Overview */}
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 flex items-center justify-between">
                <div className="min-w-0">
                  <div className="font-bold text-slate-900 truncate">
                    {selectedUserForRoleChange.name || selectedUserForRoleChange.displayName || 'User'}
                  </div>
                  <div className="text-xs text-slate-500 truncate">{selectedUserForRoleChange.email}</div>
                </div>
                <div className="text-right flex-shrink-0">
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Current Role</div>
                  <div className="text-xs font-bold text-slate-700 mt-0.5">
                    {selectedUserForRoleChange.role}
                    {selectedUserForRoleChange.crgId ? ` (${selectedUserForRoleChange.crgId})` : ''}
                  </div>
                </div>
              </div>

              {/* Select New Role */}
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                  Select New Role
                </label>
                <div className="grid grid-cols-1 gap-2 max-h-56 overflow-y-auto pr-1">
                  {ROLES_INFO.map((item) => {
                    const isSelected = targetRole === item.role;
                    return (
                      <button
                        key={item.role}
                        type="button"
                        onClick={() => setTargetRole(item.role)}
                        className={cn(
                          "w-full p-3 rounded-2xl border text-left transition-all flex items-start justify-between gap-3 cursor-pointer",
                          isSelected 
                            ? "border-emerald-600 bg-emerald-50/50 shadow-sm ring-1 ring-emerald-500" 
                            : "border-slate-200 hover:bg-slate-50"
                        )}
                      >
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span className={cn("text-sm font-bold", isSelected ? "text-emerald-900" : "text-slate-900")}>
                              {item.label}
                            </span>
                            {selectedUserForRoleChange.role === item.role && (
                              <span className="text-[10px] bg-slate-200 text-slate-600 font-bold px-1.5 py-0.5 rounded">Current</span>
                            )}
                          </div>
                          <p className="text-xs text-slate-500">{item.description}</p>
                        </div>
                        <div className={cn(
                          "w-5 h-5 rounded-full border flex items-center justify-center flex-shrink-0 mt-0.5",
                          isSelected ? "border-emerald-600 bg-emerald-600 text-white" : "border-slate-300"
                        )}>
                          {isSelected && <Check size={12} strokeWidth={3} />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* CRG Unit Selection for CRG-Commander or CRG-Encoder */}
              {(targetRole === 'CRG-Commander' || targetRole === 'CRG-Encoder') && (
                <div className="space-y-2 bg-emerald-50/50 p-4 rounded-2xl border border-emerald-100 animate-in fade-in duration-150">
                  <label className="block text-xs font-bold uppercase tracking-wider text-emerald-900">
                    Assign CRG Unit / Office
                  </label>
                  <select
                    value={targetCrgId}
                    onChange={(e) => setTargetCrgId(e.target.value)}
                    className="w-full px-4 py-2.5 bg-white border border-emerald-200 rounded-xl text-sm font-bold text-slate-800 outline-none focus:ring-2 focus:ring-emerald-500"
                    required
                  >
                    {CRG_OPTIONS.map((crg) => (
                      <option key={crg} value={crg}>
                        {crg} - Civil Relations Group
                      </option>
                    ))}
                  </select>
                  <p className="text-[11px] text-emerald-700">
                    This user will only have scope and permissions within the selected CRG unit.
                  </p>
                </div>
              )}

              {/* Notice that approval is required */}
              <div className="flex items-start gap-3 p-3.5 bg-amber-50/70 border border-amber-200/70 rounded-2xl text-amber-800 text-xs">
                <AlertCircle size={18} className="text-amber-600 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold">Sent to Approvals:</span> This role change will be submitted to the <strong className="font-bold">Approvals</strong> tab for confirmation before it takes effect on the user account.
                </div>
              </div>

              {/* Modal Actions */}
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => setSelectedUserForRoleChange(null)}
                  className="px-5 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex items-center gap-2 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold rounded-xl shadow-lg shadow-emerald-600/20 transition-all disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <span>Submitting Request...</span>
                  ) : (
                    <>
                      <span>Submit for Approval</span>
                      <ArrowRight size={16} />
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
