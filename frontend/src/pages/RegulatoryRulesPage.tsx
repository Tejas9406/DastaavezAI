import React, { useState, useMemo } from 'react';
import {
  Scale,
  Plus,
  Search,
  Info,
  X
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { RegulatoryRule, RuleSeverity } from '../types';

export const RegulatoryRulesPage: React.FC = () => {
  const { rules, addRule, toggleRuleStatus, searchQuery, setSearchQuery } = useApp();

  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedRule, setSelectedRule] = useState<RegulatoryRule | null>(null);

  // Add Rule Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    ruleCode: '',
    name: '',
    category: 'Identity' as RegulatoryRule['category'],
    description: '',
    ruleVersion: 'v1.0 (Demo Draft)',
    effectiveDate: new Date().toISOString().split('T')[0],
    severity: 'HIGH' as RuleSeverity,
    applicability: 'All Commercial Applicants'
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const filteredRules = useMemo(() => {
    return rules.filter((rule) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        rule.ruleCode.toLowerCase().includes(q) ||
        rule.name.toLowerCase().includes(q) ||
        rule.description.toLowerCase().includes(q) ||
        rule.category.toLowerCase().includes(q);

      const matchesCat = selectedCategory === 'ALL' || rule.category === selectedCategory;

      return matchesSearch && matchesCat;
    });
  }, [rules, searchQuery, selectedCategory]);

  const validateForm = () => {
    const err: Record<string, string> = {};
    if (!formData.ruleCode.trim()) err.ruleCode = 'Rule code is required (e.g. REG-STAT-901)';
    if (!formData.name.trim()) err.name = 'Rule name is required';
    if (!formData.description.trim()) err.description = 'Rule description is required';
    setFormErrors(err);
    return Object.keys(err).length === 0;
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    addRule({
      ruleCode: formData.ruleCode.toUpperCase(),
      name: formData.name,
      category: formData.category,
      description: formData.description,
      ruleVersion: formData.ruleVersion,
      effectiveDate: formData.effectiveDate,
      isActive: true,
      severity: formData.severity,
      applicability: formData.applicability
    });

    setIsAddModalOpen(false);
    setFormData({
      ruleCode: '',
      name: '',
      category: 'Identity',
      description: '',
      ruleVersion: 'v1.0 (Demo Draft)',
      effectiveDate: new Date().toISOString().split('T')[0],
      severity: 'HIGH',
      applicability: 'All Commercial Applicants'
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            Regulatory Rules Framework Catalog
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Configurable regulatory criteria, statutory thresholds, and compliance validation parameters.
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Add Custom Rule</span>
        </button>
      </div>

      {/* Demonstration Disclaimer Banner */}
      <div className="p-4 rounded-xl bg-slate-900 text-slate-300 border border-slate-800 text-xs flex items-start gap-3">
        <Info className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
        <div>
          <span className="font-bold text-white">Demonstration Regulatory Model Disclaimer:</span> The rules listed below represent demonstration compliance specifications modeled on common MCA, Income Tax, and GST statutory norms for this technical hackathon prototype. They are provided for testing automated rule evaluation logic and are clearly distinguished from authentic, gazetted statutory mandates.
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 text-xs">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search rules by code, name, category, or description..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-500/20"
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-slate-400 font-medium">Category:</span>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="text-xs font-medium bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          >
            <option value="ALL">All Rule Categories</option>
            <option value="Identity">Identity</option>
            <option value="Financial">Financial</option>
            <option value="Taxation">Taxation</option>
            <option value="Corporate Governance">Corporate Governance</option>
            <option value="Statutory Eligibility">Statutory Eligibility</option>
          </select>
        </div>
      </div>

      {/* Rules Table */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200/70 text-slate-500 font-semibold uppercase tracking-wider">
                <th className="py-3.5 px-4">Rule Code</th>
                <th className="py-3.5 px-4">Rule Name &amp; Description</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Version</th>
                <th className="py-3.5 px-4">Effective Date</th>
                <th className="py-3.5 px-4">Severity</th>
                <th className="py-3.5 px-4 text-center">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredRules.map((rule) => (
                <tr key={rule.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3.5 px-4 font-mono font-bold text-blue-600 whitespace-nowrap">
                    {rule.ruleCode}
                    {rule.isCustom && (
                      <span className="block text-[9px] text-amber-600 font-sans font-semibold">
                        Custom Rule
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 max-w-sm">
                    <p className="font-bold text-slate-900">{rule.name}</p>
                    <p className="text-slate-500 text-[11px] mt-0.5 line-clamp-2">
                      {rule.description}
                    </p>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold text-[11px]">
                      {rule.category}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-slate-600 whitespace-nowrap">
                    {rule.ruleVersion}
                  </td>
                  <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap">
                    {rule.effectiveDate}
                  </td>
                  <td className="py-3.5 px-4">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      rule.severity === 'CRITICAL'
                        ? 'bg-rose-50 text-rose-700 border border-rose-200'
                        : rule.severity === 'HIGH'
                        ? 'bg-amber-50 text-amber-800 border border-amber-200'
                        : 'bg-blue-50 text-blue-700 border border-blue-200'
                    }`}>
                      {rule.severity}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <button
                      onClick={() => toggleRuleStatus(rule.id)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-all ${
                        rule.isActive
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                          : 'bg-slate-100 text-slate-500 border border-slate-200 hover:bg-slate-200'
                      }`}
                      title="Click to toggle rule status"
                    >
                      {rule.isActive ? 'Active' : 'Inactive'}
                    </button>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      onClick={() => setSelectedRule(rule)}
                      className="px-2.5 py-1 rounded bg-slate-100 hover:bg-blue-600 hover:text-white text-slate-700 font-bold text-[11px] transition-colors"
                    >
                      View Specs
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* View Rule Specs Drawer/Modal */}
      {selectedRule && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 max-w-lg w-full p-6 space-y-4">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="font-mono text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                  {selectedRule.ruleCode}
                </span>
                <h3 className="font-bold text-slate-900 text-base mt-1.5">{selectedRule.name}</h3>
              </div>
              <button
                onClick={() => setSelectedRule(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-md"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <span className="text-slate-400 font-semibold block">Regulatory Description</span>
                <p className="text-slate-700 mt-0.5 leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-200/80">
                  {selectedRule.description}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-slate-400 font-semibold block">Category</span>
                  <p className="font-bold text-slate-900 mt-0.5">{selectedRule.category}</p>
                </div>
                <div>
                  <span className="text-slate-400 font-semibold block">Version</span>
                  <p className="font-mono text-slate-800 mt-0.5">{selectedRule.ruleVersion}</p>
                </div>
                <div>
                  <span className="text-slate-400 font-semibold block">Effective Since</span>
                  <p className="text-slate-800 mt-0.5">{selectedRule.effectiveDate}</p>
                </div>
                <div>
                  <span className="text-slate-400 font-semibold block">Severity</span>
                  <p className="font-bold text-slate-900 mt-0.5">{selectedRule.severity}</p>
                </div>
              </div>

              <div>
                <span className="text-slate-400 font-semibold block">Target Applicability</span>
                <p className="text-slate-800 mt-0.5 font-medium">{selectedRule.applicability}</p>
              </div>
            </div>

            <div className="flex items-center justify-end pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setSelectedRule(null)}
                className="px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-bold hover:bg-blue-700"
              >
                Close Specification
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Custom Rule Modal Form */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 max-w-xl w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Scale className="w-5 h-5 text-blue-600" />
                <h3 className="font-bold text-slate-900 text-base">Define Demonstration Rule</h3>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Rule Code *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. REG-TAX-901"
                    value={formData.ruleCode}
                    onChange={(e) => setFormData({ ...formData, ruleCode: e.target.value })}
                    className="w-full uppercase font-mono rounded-lg border border-slate-300 px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                  {formErrors.ruleCode && (
                    <p className="text-[11px] text-rose-500 mt-0.5">{formErrors.ruleCode}</p>
                  )}
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Category *
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as any })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-800 bg-white"
                  >
                    <option value="Identity">Identity</option>
                    <option value="Financial">Financial</option>
                    <option value="Taxation">Taxation</option>
                    <option value="Corporate Governance">Corporate Governance</option>
                    <option value="Statutory Eligibility">Statutory Eligibility</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Rule Name / Statutory Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Valid Professional Tax Enrollment Verification"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
                {formErrors.name && (
                  <p className="text-[11px] text-rose-500 mt-0.5">{formErrors.name}</p>
                )}
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Rule Description &amp; Verification Formula *
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="Describe evaluation logic and expected document values..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
                {formErrors.description && (
                  <p className="text-[11px] text-rose-500 mt-0.5">{formErrors.description}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Severity</label>
                  <select
                    value={formData.severity}
                    onChange={(e) => setFormData({ ...formData, severity: e.target.value as any })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-800 bg-white"
                  >
                    <option value="CRITICAL">CRITICAL</option>
                    <option value="HIGH">HIGH</option>
                    <option value="MEDIUM">MEDIUM</option>
                    <option value="LOW">LOW</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Applicability</label>
                  <input
                    type="text"
                    value={formData.applicability}
                    onChange={(e) => setFormData({ ...formData, applicability: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-800"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold shadow-2xs"
                >
                  Save Demonstration Rule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
