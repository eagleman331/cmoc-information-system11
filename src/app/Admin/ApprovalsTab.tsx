import React, { useState } from 'react';
import { CheckCircle2, XCircle, Clock, ArrowRight, User, Loader2 } from 'lucide-react';
import { PendingUpdate, cn } from '../../constants';

interface ApprovalsTabProps {
  updates: any[];
  onApprove: (approval: any) => Promise<void> | void;
  onReject: (id: string) => Promise<void> | void;
  currentUserProfile: any;
}

const canReview = (update: any, user: any) => {
  if (!user) return false;
  if (user.role === 'Manager') return true;
  if (user.role === 'CRG-Commander') {
    return update.requesterRole === 'CRG-Encoder' && update.crgId === user.crgId;
  }
  return false;
};

const DataPreview: React.FC<{ data: any }> = ({ data }) => {
  const [isExpanded, setIsExpanded] = React.useState(false);
  const jsonString = JSON.stringify(data, null, 2);
  const isLong = jsonString.length > 300;
  const displayString = isExpanded || !isLong ? jsonString : `${jsonString.slice(0, 300)}...`;

  return (
    <div className="space-y-2">
      <div className="text-xs text-slate-500 bg-slate-50 p-3 rounded-lg font-mono overflow-auto max-h-64">
        <pre className="whitespace-pre-wrap break-all">{displayString}</pre>
      </div>
      {isLong && (
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="text-xs font-bold text-emerald-600 hover:text-emerald-700 transition-colors"
        >
          {isExpanded ? 'Show Less' : 'Show More'}
        </button>
      )}
    </div>
  );
};

export const ApprovalsTab: React.FC<ApprovalsTabProps> = ({ updates, onApprove, onReject, currentUserProfile }) => {
  const [processingId, setProcessingId] = useState<string | null>(null);

  const handleApproveClick = async (update: any) => {
    try {
      setProcessingId(update.id);
      await onApprove(update);
    } finally {
      setProcessingId(null);
    }
  };

  const handleRejectClick = async (id: string) => {
    try {
      setProcessingId(id);
      await onReject(id);
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-8 border-b border-slate-100">
          <h3 className="text-xl font-bold text-slate-900">Update Approvals</h3>
          <p className="text-slate-500 text-sm">Review and approve data updates submitted by encoders.</p>
        </div>
        
        <div className="divide-y divide-slate-100">
          {updates.length === 0 ? (
            <div className="p-12 text-center">
              <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="text-slate-300" size={32} />
              </div>
              <p className="text-slate-500 font-medium">No pending updates to review.</p>
            </div>
          ) : (
            updates.map((update) => {
              const canUserReview = canReview(update, currentUserProfile);
              const isProcessing = processingId === update.id;

              return (
                <div key={update.id} className="p-8 hover:bg-slate-50/50 transition-colors">
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
                    <div className="space-y-4 flex-1 min-w-0">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700">
                          <User size={20} />
                        </div>
                        <div className="min-w-0">
                          <div className="font-bold text-slate-900 truncate">{update.requesterName || update.requestedBy}</div>
                          <div className="flex items-center gap-2 text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-0.5">
                            <span>{update.requesterRole}</span>
                            {update.crgId && (
                              <>
                                <span className="w-1 h-1 bg-slate-300 rounded-full" />
                                <span>{update.crgId}</span>
                              </>
                            )}
                          </div>
                          <div className="flex items-center gap-2 text-xs text-slate-400 mt-1">
                            <Clock size={12} />
                            {update.requestedAt && typeof update.requestedAt === 'object'
                              ? ('toDate' in update.requestedAt 
                                  ? (update.requestedAt as any).toDate().toLocaleString() 
                                  : ('seconds' in update.requestedAt 
                                      ? new Date((update.requestedAt as any).seconds * 1000).toLocaleString() 
                                      : 'Just now'))
                              : 'Just now'}
                          </div>
                        </div>
                        <div className="ml-auto lg:ml-4 flex-shrink-0">
                          <span className={cn(
                            "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
                            (update.type || '').includes('PROJECT') ? "bg-blue-50 text-blue-600" : "bg-purple-50 text-purple-600"
                          )}>
                            {(update.type || '').replace('_', ' ')}
                          </span>
                        </div>
                      </div>

                      <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-sm">
                        {update.type === 'UPDATE_USER_ROLE' ? (
                          <div className="space-y-3">
                            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                              <div>
                                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Target User</span>
                                <div className="font-bold text-slate-900 text-base">
                                  {update.data?.userName || update.data?.name || 'User Account'}
                                </div>
                                {update.data?.userEmail && (
                                  <div className="text-xs text-slate-500">{update.data.userEmail}</div>
                                )}
                              </div>
                              <span className="text-xs font-mono text-slate-400 bg-slate-50 px-2 py-1 rounded">
                                ID: {update.targetId?.slice(0, 8)}...
                              </span>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Previous Role</div>
                                <div className="font-bold text-slate-700 flex items-center gap-1.5">
                                  <span>{update.data?.currentRole || 'Guest'}</span>
                                  {update.data?.currentCrgId && (
                                    <span className="text-xs bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded font-mono">
                                      {update.data.currentCrgId}
                                    </span>
                                  )}
                                </div>
                              </div>

                              <div className="bg-purple-50/70 p-3 rounded-xl border border-purple-100">
                                <div className="text-[10px] font-bold text-purple-600 uppercase tracking-wider mb-1">Requested Role</div>
                                <div className="font-bold text-purple-900 flex items-center gap-1.5">
                                  <span>{update.data?.newRole || update.data?.role}</span>
                                  {(update.data?.newCrgId || update.data?.crgId) && (
                                    <span className="text-xs bg-purple-200/80 text-purple-900 px-1.5 py-0.5 rounded font-mono font-bold">
                                      {update.data.newCrgId || update.data.crgId}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <>
                            <div className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
                              Target: <span className="text-emerald-600 truncate">{update.data?.name || update.data?.title || update.targetId || 'New Entry'}</span>
                            </div>
                            <div className="space-y-3">
                              <DataPreview data={update.data} />
                            </div>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex lg:flex-col gap-3 lg:sticky lg:top-0 flex-shrink-0 items-center justify-center">
                      {canUserReview ? (
                        <>
                          <button 
                            disabled={isProcessing}
                            onClick={() => handleApproveClick(update)}
                            className="w-full lg:w-32 flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-600 text-white rounded-xl text-sm font-bold hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-600/20 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {isProcessing ? (
                              <Loader2 size={18} className="animate-spin" />
                            ) : (
                              <CheckCircle2 size={18} />
                            )}
                            {isProcessing ? 'Processing' : 'Approve'}
                          </button>
                          <button 
                            disabled={isProcessing}
                            onClick={() => handleRejectClick(update.id)}
                            className="w-full lg:w-32 flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-slate-200 text-slate-600 rounded-xl text-sm font-bold hover:bg-slate-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <XCircle size={18} />
                            Reject
                          </button>
                        </>
                      ) : (
                        <div className="flex items-center gap-2 text-slate-500 font-bold text-xs bg-slate-100 px-4 py-2.5 rounded-xl border border-slate-200/50 uppercase tracking-wider">
                          <Clock size={16} className="text-slate-400" />
                          <span>Pending Review</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
