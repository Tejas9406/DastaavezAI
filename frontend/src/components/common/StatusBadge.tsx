import React from 'react';
import { ApplicationStatus, ComplianceResult, DocumentProcessingStatus, DocumentValidationStatus, ReviewDecisionStatus, PriorityLevel } from '../../types';

interface StatusBadgeProps {
  status: ApplicationStatus | ComplianceResult | DocumentProcessingStatus | DocumentValidationStatus | ReviewDecisionStatus | PriorityLevel | string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'md', className = '' }) => {
  const norm = String(status).toUpperCase();

  let styles = 'bg-slate-100 text-slate-700 border-slate-200';
  let dotColor = 'bg-slate-400';
  let label = status;

  // Application & Evaluation Statuses
  if (norm === 'VERIFIED' || norm === 'PASS' || norm === 'APPROVED' || norm === 'VALID') {
    styles = 'bg-emerald-50 text-emerald-700 border-emerald-200';
    dotColor = 'bg-emerald-500';
    label = norm === 'PASS' ? 'PASS' : norm === 'VERIFIED' ? 'Verified' : norm === 'APPROVED' ? 'Approved' : 'Valid';
  } else if (norm === 'FAIL' || norm === 'REJECTED' || norm === 'FAILED') {
    styles = 'bg-rose-50 text-rose-700 border-rose-200';
    dotColor = 'bg-rose-500';
    label = norm === 'FAIL' ? 'FAIL' : norm === 'REJECTED' ? 'Rejected' : 'Failed';
  } else if (norm === 'ATTENTION_REQUIRED' || norm === 'SUSPICIOUS') {
    styles = 'bg-amber-50 text-amber-800 border-amber-300';
    dotColor = 'bg-amber-500';
    label = norm === 'ATTENTION_REQUIRED' ? 'Action Required' : 'Suspicious Evidence';
  } else if (norm === 'REVIEW' || norm === 'NEEDS_VERIFICATION' || norm === 'CORRECTION_REQUESTED' || norm === 'WARNING') {
    styles = 'bg-amber-50 text-amber-700 border-amber-200';
    dotColor = 'bg-amber-500';
    label = norm === 'REVIEW' ? 'REVIEW' : norm === 'NEEDS_VERIFICATION' ? 'Needs Verification' : norm === 'CORRECTION_REQUESTED' ? 'Correction Requested' : 'Warning';
  } else if (norm === 'PENDING' || norm === 'PROCESSING') {
    styles = 'bg-blue-50 text-blue-700 border-blue-200';
    dotColor = 'bg-blue-500';
    label = norm === 'PROCESSING' ? 'Processing...' : 'Pending Review';
  } else if (norm === 'HIGH') {
    styles = 'bg-rose-50 text-rose-700 border-rose-200';
    dotColor = 'bg-rose-500';
    label = 'High Priority';
  } else if (norm === 'MEDIUM') {
    styles = 'bg-blue-50 text-blue-700 border-blue-200';
    dotColor = 'bg-blue-500';
    label = 'Medium';
  } else if (norm === 'LOW') {
    styles = 'bg-slate-100 text-slate-600 border-slate-200';
    dotColor = 'bg-slate-400';
    label = 'Low';
  }

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5 font-medium gap-1.5',
    md: 'text-xs px-2.5 py-1 font-semibold gap-1.5',
    lg: 'text-sm px-3 py-1.5 font-semibold gap-2'
  }[size];

  return (
    <span className={`inline-flex items-center rounded-full border ${styles} ${sizeClasses} ${className}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${dotColor}`} />
      <span>{label}</span>
    </span>
  );
};
