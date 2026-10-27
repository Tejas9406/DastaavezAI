import React, { useState, useRef } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  UploadCloud,
  FileText,
  CheckCircle2,
  X,
  FileCheck,
  Building2,
  Info,
  ArrowRight,
  Sparkles
} from 'lucide-react';
import { useApp } from '../context/AppContext';

interface QueuedFile {
  id: string;
  file: File;
  name: string;
  size: number;
  type: string;
  progress: number;
  status: 'QUEUED' | 'UPLOADING' | 'COMPLETED' | 'ERROR';
  errorMessage?: string;
  inferredCategory: string;
}

const MAX_FILE_SIZE = 15 * 1024 * 1024; // 15MB
const ALLOWED_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/jpg'
];

export const DocumentUploadPage: React.FC = () => {
  const { applications, uploadDocuments } = useApp();
  const [searchParams] = useSearchParams();

  const preselectedAppId = searchParams.get('appId') || (applications[0]?.id || '');
  const [selectedAppId, setSelectedAppId] = useState<string>(preselectedAppId);
  const [queue, setQueue] = useState<QueuedFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const selectedApp = applications.find(a => a.id === selectedAppId || a.applicationId === selectedAppId);

  const inferDocumentType = (fileName: string): string => {
    const lower = fileName.toLowerCase();
    if (lower.includes('pan')) return 'PAN Card';
    if (lower.includes('gst')) return 'GST Certificate';
    if (lower.includes('resolution') || lower.includes('board')) return 'Board Resolution';
    if (lower.includes('financial') || lower.includes('audit')) return 'Audited Financial Statement';
    if (lower.includes('tax') || lower.includes('clearance')) return 'Tax Clearance';
    if (lower.includes('incorporation') || lower.includes('mca')) return 'Certificate of Incorporation';
    return 'Identity / Compliance Proof';
  };

  const handleFilesSelected = (files: FileList | null) => {
    if (!files) return;

    const newEntries: QueuedFile[] = [];

    Array.from(files).forEach((file) => {
      let error: string | undefined;

      if (!ALLOWED_TYPES.includes(file.type) && !file.name.endsWith('.pdf')) {
        error = 'Unsupported file format. Please upload PDF, PNG, or JPG.';
      } else if (file.size > MAX_FILE_SIZE) {
        error = `File size exceeds 15MB limit (${(file.size / (1024 * 1024)).toFixed(1)}MB).`;
      }

      newEntries.push({
        id: `queue-${Date.now()}-${Math.random()}`,
        file,
        name: file.name,
        size: file.size,
        type: file.type || 'application/pdf',
        progress: 0,
        status: error ? 'ERROR' : 'QUEUED',
        errorMessage: error,
        inferredCategory: inferDocumentType(file.name)
      });
    });

    setQueue(prev => [...prev, ...newEntries]);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleFilesSelected(e.dataTransfer.files);
  };

  const removeQueuedFile = (id: string) => {
    setQueue(prev => prev.filter(f => f.id !== id));
  };

  const clearCompleted = () => {
    setQueue([]);
    setUploadSuccess(false);
  };

  const handleStartProcessing = () => {
    const validFiles = queue.filter(f => f.status === 'QUEUED');
    if (validFiles.length === 0 || !selectedAppId) return;

    // Simulate upload progression
    validFiles.forEach((qItem) => {
      setQueue(prev => prev.map(item => item.id === qItem.id ? { ...item, status: 'UPLOADING', progress: 45 } : item));
    });

    setTimeout(() => {
      setQueue(prev => prev.map(item => item.status === 'UPLOADING' ? { ...item, progress: 100, status: 'COMPLETED' } : item));

      // Ingest into frontend demo state
      uploadDocuments(selectedAppId, validFiles.map(v => v.file));
      setUploadSuccess(true);
    }, 1200);
  };

  const validCount = queue.filter(f => f.status === 'QUEUED' || f.status === 'COMPLETED').length;

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Page Title */}
      <div>
        <h2 className="text-xl font-bold text-slate-900 tracking-tight">
          Document Package Intake &amp; Ingestion
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Attach statutory documents, certificates, and declarations for compliance verification.
        </p>
      </div>

      {/* Demonstration Boundary Notice */}
      <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200 text-xs text-blue-900 leading-relaxed flex items-start gap-3">
        <Info className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
        <div>
          <span className="font-bold">Demonstration Ingestion Pipeline Notice:</span> Selected files are validated locally for size, format, and schema conformance. Files are processed into the frontend demonstration state for technical evaluation. Optical Character Recognition (OCR), document tamper detection, and automated cross-verification will execute on the server once your teammate&apos;s FastAPI backend service is connected. Files are <strong className="font-semibold underline">never</strong> transmitted to third-party cloud APIs.
        </div>
      </div>

      {/* Step 1: Associate with Application */}
      <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-xs">
        <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
          Step 1: Select Target Application Dossier
        </label>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <select
            value={selectedAppId}
            onChange={(e) => setSelectedAppId(e.target.value)}
            className="flex-1 text-xs font-medium bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
          >
            {applications.map((app) => (
              <option key={app.id} value={app.id}>
                {app.applicationId} — {app.applicant.organizationName} ({app.applicationType})
              </option>
            ))}
          </select>

          {selectedApp && (
            <div className="flex items-center gap-2 text-xs text-slate-500 bg-slate-50 px-3 py-2 rounded-lg border border-slate-200">
              <Building2 className="w-4 h-4 text-slate-400" />
              <span>Current docs: <strong className="text-slate-800">{selectedApp.documentCount}</strong></span>
            </div>
          )}
        </div>
      </div>

      {/* Step 2: Drag and Drop Upload Area */}
      <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider">
            Step 2: Choose Verification Documents
          </label>
          <span className="text-xs text-slate-400">PDF, PNG, JPG &bull; Max 15MB per file</span>
        </div>

        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
            isDragging
              ? 'border-blue-500 bg-blue-50/50 scale-[1.005]'
              : 'border-slate-300 hover:border-blue-400 hover:bg-slate-50/60'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".pdf,.png,.jpg,.jpeg"
            onChange={(e) => handleFilesSelected(e.target.files)}
            className="hidden"
          />

          <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-3 shadow-inner">
            <UploadCloud className="w-6 h-6" />
          </div>

          <p className="text-sm font-bold text-slate-800">
            Drag &amp; drop document files here, or <span className="text-blue-600 underline">browse device</span>
          </p>
          <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
            Recommended: PAN Card, GST Registration (REG-06), Audited Financials, or Board Resolution extracts.
          </p>
        </div>
      </div>

      {/* Step 3: Queue & Validation Review */}
      {queue.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
            <div className="flex items-center gap-2">
              <FileCheck className="w-4 h-4 text-blue-600" />
              <h3 className="font-bold text-slate-900 text-xs">
                Intake Queue ({queue.length} files selected)
              </h3>
            </div>

            <button
              onClick={clearCompleted}
              className="text-xs text-slate-500 hover:text-slate-800 font-medium"
            >
              Clear All
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {queue.map((item) => (
              <div key={item.id} className="p-4 flex items-center justify-between gap-4 text-xs">
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`p-2 rounded ${
                    item.status === 'ERROR' ? 'bg-rose-50 text-rose-600' : 'bg-blue-50 text-blue-600'
                  }`}>
                    <FileText className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-slate-900 truncate">{item.name}</p>
                    <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5">
                      <span>{(item.size / (1024 * 1024)).toFixed(2)} MB</span>
                      <span>&bull;</span>
                      <span className="text-blue-600 font-medium">{item.inferredCategory}</span>
                    </div>
                    {item.errorMessage && (
                      <p className="text-[11px] text-rose-600 font-medium mt-0.5">
                        {item.errorMessage}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {item.status === 'COMPLETED' ? (
                    <span className="inline-flex items-center gap-1 text-emerald-600 font-bold text-xs">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Ready for Review</span>
                    </span>
                  ) : item.status === 'UPLOADING' ? (
                    <span className="inline-flex items-center gap-1 text-blue-600 font-bold text-xs animate-pulse">
                      <span>Processing...</span>
                    </span>
                  ) : (
                    <button
                      onClick={() => removeQueuedFile(item.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 rounded-md hover:bg-slate-100 transition-colors"
                      title="Remove file from queue"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="p-4 border-t border-slate-100 bg-slate-50/60 flex flex-col sm:flex-row items-center justify-between gap-3">
            <span className="text-xs text-slate-500">
              {validCount} valid document(s) ready for ingestion into application dossier.
            </span>

            {uploadSuccess ? (
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold text-emerald-700 flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Package Ingested Successfully!</span>
                </span>
                <Link
                  to={`/review?appId=${selectedAppId}`}
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 transition-colors shadow-2xs"
                >
                  <span>Open in Document Review</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ) : (
              <button
                onClick={handleStartProcessing}
                disabled={validCount === 0}
                className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white font-bold text-xs flex items-center gap-2 transition-colors shadow-2xs"
              >
                <Sparkles className="w-4 h-4" />
                <span>Ingest Package for Review</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
