import React, { useState, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Plus,
  Search,
  Filter,
  Eye,
  FileCheck2,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  Building2,
  X,
  FileText,
  AlertCircle
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { StatusBadge } from '../components/common/StatusBadge';
import { ApplicationStatus, Application } from '../types';

export const ApplicationsPage: React.FC = () => {
  const { applications, addApplication, searchQuery, setSearchQuery } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();

  const statusParam = searchParams.get('status') as ApplicationStatus | null;
  const [selectedStatus, setSelectedStatus] = useState<string>(statusParam || 'ALL');
  const [selectedType, setSelectedType] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'date' | 'score' | 'id'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage = 8;

  // Add Application Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    organizationName: '',
    contactName: '',
    contactEmail: '',
    contactPhone: '',
    panNumber: '',
    gstNumber: '',
    applicationType: 'Vendor Registration' as Application['applicationType'],
    priority: 'medium' as Application['priority'],
    address: '',
    city: '',
    state: '',
    pincode: ''
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Filter & Search Logic
  const filteredApplications = useMemo(() => {
    return applications.filter((app) => {
      // Global or local search
      const query = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !query ||
        app.applicationId.toLowerCase().includes(query) ||
        app.applicant.organizationName.toLowerCase().includes(query) ||
        app.applicant.name.toLowerCase().includes(query) ||
        app.applicant.panNumber.toLowerCase().includes(query);

      // Status filter
      const matchesStatus =
        selectedStatus === 'ALL' || app.status === selectedStatus;

      // Type filter
      const matchesType =
        selectedType === 'ALL' || app.applicationType === selectedType;

      return matchesSearch && matchesStatus && matchesType;
    }).sort((a, b) => {
      let comparison = 0;
      if (sortBy === 'date') {
        comparison = new Date(b.submissionDate).getTime() - new Date(a.submissionDate).getTime();
      } else if (sortBy === 'score') {
        comparison = b.complianceScore - a.complianceScore;
      } else if (sortBy === 'id') {
        comparison = a.applicationId.localeCompare(b.applicationId);
      }
      return sortOrder === 'desc' ? comparison : -comparison;
    });
  }, [applications, searchQuery, selectedStatus, selectedType, sortBy, sortOrder]);

  // Pagination
  const totalPages = Math.ceil(filteredApplications.length / itemsPerPage) || 1;
  const paginatedApps = filteredApplications.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleStatusFilterChange = (status: string) => {
    setSelectedStatus(status);
    setCurrentPage(1);
    if (status === 'ALL') {
      searchParams.delete('status');
      setSearchParams(searchParams);
    } else {
      setSearchParams({ status });
    }
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!formData.organizationName.trim()) errors.organizationName = 'Organization name is required';
    if (!formData.contactName.trim()) errors.contactName = 'Contact person name is required';
    if (!formData.contactEmail.trim() || !formData.contactEmail.includes('@')) {
      errors.contactEmail = 'Valid contact email is required';
    }
    if (!formData.panNumber.trim() || formData.panNumber.length !== 10) {
      errors.panNumber = 'Valid 10-character PAN is required (e.g. AABCB4891Q)';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    addApplication({
      applicant: {
        id: `apl-${Date.now()}`,
        name: formData.contactName,
        organizationName: formData.organizationName,
        applicantType: 'organization',
        contactEmail: formData.contactEmail,
        contactPhone: formData.contactPhone || '+91 98000 00000',
        panNumber: formData.panNumber.toUpperCase(),
        gstNumber: formData.gstNumber ? formData.gstNumber.toUpperCase() : undefined,
        address: formData.address || 'Commercial District Sector 12',
        city: formData.city || 'New Delhi',
        state: formData.state || 'Delhi',
        pincode: formData.pincode || '110001'
      },
      applicationType: formData.applicationType,
      documentCount: 2,
      status: 'PENDING',
      complianceScore: 80,
      assignedReviewer: {
        id: 'rev-01',
        name: 'Dr. Rajesh Varma',
        role: 'Senior Compliance Reviewer'
      },
      priority: formData.priority,
      remarks: 'Initial demo registration submitted. Awaiting document validation.'
    });

    setIsAddModalOpen(false);
    setFormData({
      organizationName: '',
      contactName: '',
      contactEmail: '',
      contactPhone: '',
      panNumber: '',
      gstNumber: '',
      applicationType: 'Vendor Registration',
      priority: 'medium',
      address: '',
      city: '',
      state: '',
      pincode: ''
    });
  };

  return (
    <div className="space-y-6">
      {/* Header & Primary Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            Applications Management Registry
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage, filter, and review submitted verification files and compliance dossiers.
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Add Application</span>
        </button>
      </div>

      {/* Filter and Search Bar Controls */}
      <div className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by ID, organization, contact, or PAN..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
            />
          </div>

          {/* Type Filter */}
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="ALL">All Application Types</option>
              <option value="Vendor Registration">Vendor Registration</option>
              <option value="Grant Application">Grant Application</option>
              <option value="Regulatory Clearance">Regulatory Clearance</option>
              <option value="License Renewal">License Renewal</option>
              <option value="Identity Verification">Identity Verification</option>
            </select>

            {/* Sort Toggle */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="date">Sort by Submission Date</option>
              <option value="score">Sort by Compliance Score</option>
              <option value="id">Sort by Application ID</option>
            </select>

            <button
              onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
              className="p-2 border border-slate-200 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-600 text-xs"
              title="Toggle Sort Order"
            >
              <ArrowUpDown className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Status Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100 text-xs">
          <span className="text-slate-400 font-medium mr-2">Status:</span>
          {['ALL', 'PENDING', 'ATTENTION_REQUIRED', 'VERIFIED', 'REJECTED'].map((st) => (
            <button
              key={st}
              onClick={() => handleStatusFilterChange(st)}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                selectedStatus === st
                  ? 'bg-blue-600 text-white shadow-2xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st === 'ALL'
                ? 'All Applications'
                : st === 'ATTENTION_REQUIRED'
                ? 'Action Required'
                : st}
            </button>
          ))}
        </div>
      </div>

      {/* Applications Table */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200/70 text-slate-500 font-semibold uppercase tracking-wider">
                <th className="py-3.5 px-4">Application ID</th>
                <th className="py-3.5 px-4">Applicant / Entity</th>
                <th className="py-3.5 px-4">Application Type</th>
                <th className="py-3.5 px-4">Submitted</th>
                <th className="py-3.5 px-4 text-center">Docs</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-center">Score</th>
                <th className="py-3.5 px-4">Reviewer</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedApps.length > 0 ? (
                paginatedApps.map((app) => (
                  <tr key={app.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-blue-600">
                      <Link to={`/applications/${app.id}`} className="hover:underline">
                        {app.applicationId}
                      </Link>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-slate-900">{app.applicant.organizationName}</p>
                      <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5">
                        <span>{app.applicant.name}</span>
                        <span>&bull;</span>
                        <span className="font-mono">{app.applicant.panNumber}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-700">{app.applicationType}</td>
                    <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap">
                      {new Date(app.submissionDate).toLocaleDateString([], {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span className="font-semibold px-2 py-0.5 bg-slate-100 rounded text-slate-700">
                        {app.documentCount}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={app.status} size="sm" />
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span
                        className={`font-mono font-bold px-2 py-0.5 rounded ${
                          app.complianceScore >= 90
                            ? 'bg-emerald-50 text-emerald-700'
                            : app.complianceScore >= 70
                            ? 'bg-blue-50 text-blue-700'
                            : 'bg-rose-50 text-rose-700'
                        }`}
                      >
                        {app.complianceScore}%
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="text-slate-800 font-medium truncate max-w-[130px]">
                        {app.assignedReviewer.name}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link
                          to={`/applications/${app.id}`}
                          className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-[11px] transition-colors"
                        >
                          Details
                        </Link>
                        <Link
                          to={`/review?appId=${app.id}`}
                          className="px-2.5 py-1 rounded bg-blue-50 hover:bg-blue-600 hover:text-white text-blue-700 font-semibold text-[11px] transition-colors"
                        >
                          Review
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-500">
                    <Building2 className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="font-semibold text-sm text-slate-700">No applications found</p>
                    <p className="text-xs text-slate-400 mt-1">
                      Try adjusting your search criteria or clear the filters.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="p-4 border-t border-slate-100 bg-slate-50 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
          <div>
            Showing <span className="font-semibold">{filteredApplications.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0}</span> to{' '}
            <span className="font-semibold">
              {Math.min(currentPage * itemsPerPage, filteredApplications.length)}
            </span>{' '}
            of <span className="font-semibold">{filteredApplications.length}</span> records
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setCurrentPage(p => Math.max(p - 1, 1))}
              disabled={currentPage === 1}
              className="p-1.5 rounded border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-40 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-3 py-1 font-semibold text-slate-800">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-40 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Add Application Modal Form */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 max-w-2xl w-full overflow-hidden max-h-[90vh] flex flex-col">
            <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-blue-100 text-blue-700">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">Register New Application</h3>
                  <p className="text-xs text-slate-500">Create a demonstration application record</p>
                </div>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-md hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="p-5 overflow-y-auto space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Organization / Entity Legal Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Acme Tech Solutions Pvt Ltd"
                    value={formData.organizationName}
                    onChange={(e) => setFormData({ ...formData, organizationName: e.target.value })}
                    className={`w-full text-xs rounded-lg border px-3 py-2 text-slate-800 ${
                      formErrors.organizationName ? 'border-rose-400 bg-rose-50/20' : 'border-slate-300'
                    }`}
                  />
                  {formErrors.organizationName && (
                    <p className="text-[11px] text-rose-500 mt-0.5">{formErrors.organizationName}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Authorized Contact Person *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Ramesh Kumar (Director)"
                    value={formData.contactName}
                    onChange={(e) => setFormData({ ...formData, contactName: e.target.value })}
                    className={`w-full text-xs rounded-lg border px-3 py-2 text-slate-800 ${
                      formErrors.contactName ? 'border-rose-400 bg-rose-50/20' : 'border-slate-300'
                    }`}
                  />
                  {formErrors.contactName && (
                    <p className="text-[11px] text-rose-500 mt-0.5">{formErrors.contactName}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Contact Email *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="compliance@entity.in"
                    value={formData.contactEmail}
                    onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
                    className={`w-full text-xs rounded-lg border px-3 py-2 text-slate-800 ${
                      formErrors.contactEmail ? 'border-rose-400 bg-rose-50/20' : 'border-slate-300'
                    }`}
                  />
                  {formErrors.contactEmail && (
                    <p className="text-[11px] text-rose-500 mt-0.5">{formErrors.contactEmail}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Contact Phone
                  </label>
                  <input
                    type="text"
                    placeholder="+91 98765 43210"
                    value={formData.contactPhone}
                    onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
                    className="w-full text-xs rounded-lg border border-slate-300 px-3 py-2 text-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    PAN Number (10 Characters) *
                  </label>
                  <input
                    type="text"
                    maxLength={10}
                    placeholder="e.g. AABCA1234F"
                    value={formData.panNumber}
                    onChange={(e) => setFormData({ ...formData, panNumber: e.target.value.toUpperCase() })}
                    className={`w-full text-xs font-mono uppercase rounded-lg border px-3 py-2 text-slate-800 ${
                      formErrors.panNumber ? 'border-rose-400 bg-rose-50/20' : 'border-slate-300'
                    }`}
                  />
                  {formErrors.panNumber && (
                    <p className="text-[11px] text-rose-500 mt-0.5">{formErrors.panNumber}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    GSTIN (Optional)
                  </label>
                  <input
                    type="text"
                    maxLength={15}
                    placeholder="e.g. 27AABCA1234F1Z5"
                    value={formData.gstNumber}
                    onChange={(e) => setFormData({ ...formData, gstNumber: e.target.value.toUpperCase() })}
                    className="w-full text-xs font-mono uppercase rounded-lg border border-slate-300 px-3 py-2 text-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Application Type
                  </label>
                  <select
                    value={formData.applicationType}
                    onChange={(e) => setFormData({ ...formData, applicationType: e.target.value as any })}
                    className="w-full text-xs rounded-lg border border-slate-300 px-3 py-2 text-slate-800 bg-white"
                  >
                    <option value="Vendor Registration">Vendor Registration</option>
                    <option value="Grant Application">Grant Application</option>
                    <option value="Regulatory Clearance">Regulatory Clearance</option>
                    <option value="License Renewal">License Renewal</option>
                    <option value="Identity Verification">Identity Verification</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Review Priority
                  </label>
                  <select
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value as any })}
                    className="w-full text-xs rounded-lg border border-slate-300 px-3 py-2 text-slate-800 bg-white"
                  >
                    <option value="high">High Priority</option>
                    <option value="medium">Medium Priority</option>
                    <option value="low">Low Priority</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Registered Address
                </label>
                <input
                  type="text"
                  placeholder="Plot / Street / Business Park"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="w-full text-xs rounded-lg border border-slate-300 px-3 py-2 text-slate-800"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">City</label>
                  <input
                    type="text"
                    placeholder="City"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full text-xs rounded-lg border border-slate-300 px-3 py-2 text-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">State</label>
                  <input
                    type="text"
                    placeholder="State"
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                    className="w-full text-xs rounded-lg border border-slate-300 px-3 py-2 text-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Pincode</label>
                  <input
                    type="text"
                    placeholder="Pincode"
                    value={formData.pincode}
                    onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                    className="w-full text-xs rounded-lg border border-slate-300 px-3 py-2 text-slate-800"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-lg border border-slate-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs transition-colors"
                >
                  Create Application
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
