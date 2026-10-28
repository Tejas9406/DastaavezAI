import React, { useState, useEffect } from 'react';
import {
  FileText,
  ChevronLeft,
  ChevronRight,
  Hash,
  CheckCircle2,
  AlertTriangle,
  Eye,
  Copy,
  Check,
} from 'lucide-react';
import { DocumentItem } from '../types';
import { ApiService } from '../services/api';

interface EvidenceViewerProps {
  documents: DocumentItem[];
  selectedDocumentId: string | null;
  setSelectedDocumentId: (id: string) => void;
  targetSnippet: string | null;
  targetPage: number | null;
}

export const EvidenceViewer: React.FC<EvidenceViewerProps> = ({
  documents,
  selectedDocumentId,
  setSelectedDocumentId,
  targetSnippet,
  targetPage,
}) => {
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageTextList, setPageTextList] = useState<{ page_number: number; text: string }[]>([]);
  const [loadingText, setLoadingText] = useState<boolean>(false);
  const [copiedHash, setCopiedHash] = useState<boolean>(false);

  const activeDoc = documents.find((d) => d.id === selectedDocumentId) || documents[0];

  useEffect(() => {
    if (activeDoc) {
      if (!selectedDocumentId) {
        setSelectedDocumentId(activeDoc.id);
      }
      loadDocumentPages(activeDoc.id);
    }
  }, [activeDoc?.id]);

  useEffect(() => {
    if (targetPage && targetPage > 0) {
      setCurrentPage(targetPage);
    }
  }, [targetPage, targetSnippet]);

  const loadDocumentPages = async (docId: string) => {
    setLoadingText(true);
    try {
      const res = await ApiService.getDocumentText(docId);
      setPageTextList(res.pages || []);
    } catch (err) {
      console.error('Failed to load doc pages:', err);
      setPageTextList([]);
    } finally {
      setLoadingText(false);
    }
  };

  const copyHashToClipboard = () => {
    if (activeDoc?.sha256_hash) {
      navigator.clipboard.writeText(activeDoc.sha256_hash);
      setCopiedHash(true);
      setTimeout(() => setCopiedHash(false), 2000);
    }
  };

  const currentPageData = pageTextList.find((p) => p.page_number === currentPage);
  const rawText = currentPageData?.text || 'No printable text layer extracted for this page.';

  // Highlight snippet in text
  const renderHighlightedText = (text: string, snippet: string | null) => {
    if (!snippet || !snippet.trim() || !text) {
      return <span>{text}</span>;
    }

    // Match first several words of the snippet
    const searchTerms = snippet.trim().split(' ').slice(0, 5).join(' ');
    const parts = text.split(new RegExp(`(${searchTerms})`, 'gi'));

    return (
      <>
        {parts.map((part, i) =>
          part.toLowerCase() === searchTerms.toLowerCase() ? (
            <mark
              key={i}
              className="bg-amber-200 text-amber-950 border border-amber-400 px-1 py-0.5 rounded font-bold transition-all shadow-sm"
            >
              {part}
            </mark>
          ) : (
            <span key={i}>{part}</span>
          )
        )}
      </>
    );
  };

  if (!activeDoc) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 text-center text-gov-text-muted bg-gov-card">
        <FileText className="w-12 h-12 mb-3 text-gov-border" />
        <p className="text-sm font-medium">No compliance documents attached to this application dossier.</p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-white border-r border-gov-border">
      {/* Document Selector Header */}
      <div className="border-b border-gov-border bg-gov-card-subtle p-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {documents.map((doc) => {
            const isSelected = doc.id === activeDoc.id;
            return (
              <button
                key={doc.id}
                onClick={() => {
                  setSelectedDocumentId(doc.id);
                  setCurrentPage(1);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all flex items-center gap-2 ${
                  isSelected
                    ? 'bg-white text-navy-800 border border-navy-300 font-semibold shadow-gov-sm'
                    : 'text-gov-text-secondary hover:text-gov-text hover:bg-gov-muted'
                }`}
              >
                <FileText
                  className={`w-3.5 h-3.5 ${isSelected ? 'text-navy-700' : 'text-gov-text-muted'}`}
                />
                <span className="truncate max-w-[150px]">{doc.file_name}</span>
                <span className="text-[10px] font-mono text-gov-text-muted">
                  ({doc.page_count}p)
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Doc Metadata bar */}
        <div className="mt-2.5 pt-2 border-t border-gov-border flex flex-wrap items-center justify-between gap-2 text-xs text-gov-text-secondary">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-gov-text">{activeDoc.document_type}</span>
            <span>•</span>
            <button
              onClick={copyHashToClipboard}
              className="flex items-center gap-1 font-mono text-[11px] text-gov-text-muted hover:text-navy-700 transition-colors"
              title="Click to copy full SHA-256 Checksum"
            >
              <Hash className="w-3 h-3 text-navy-600" />
              <span>SHA-256: {activeDoc.sha256_hash.slice(0, 12)}...</span>
              {copiedHash ? (
                <Check className="w-3 h-3 text-teal-600" />
              ) : (
                <Copy className="w-3 h-3 opacity-60" />
              )}
            </button>
          </div>

          <div>
            {activeDoc.forensic_status === 'NO_SIGNAL_OBSERVED' ? (
              <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-300 text-[11px] font-medium flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                <span>Forensics: Standard Scan</span>
              </span>
            ) : activeDoc.forensic_status === 'SIGNAL_OBSERVED' ? (
              <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-800 border border-indigo-300 text-[11px] font-medium flex items-center gap-1">
                <AlertTriangle className="w-3 h-3 text-indigo-600" />
                <span>Forensics: Advisory Flag</span>
              </span>
            ) : (
              <span className="px-2 py-0.5 rounded-full bg-gov-muted text-gov-text-secondary text-[11px]">
                Inconclusive
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Target Citation Alert if jumping */}
      {targetSnippet && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-xs text-amber-900 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 truncate">
            <Eye className="w-4 h-4 text-amber-700 shrink-0" />
            <span className="font-medium truncate">
              Synchronized Citation (Page {targetPage || currentPage}):
              <span className="font-mono text-amber-950 font-semibold ml-1">
                "{targetSnippet.slice(0, 70)}..."
              </span>
            </span>
          </div>
          <span className="text-[10px] uppercase font-bold font-mono px-1.5 py-0.5 rounded bg-amber-200/80 text-amber-900 shrink-0 border border-amber-300">
            Verified Trace
          </span>
        </div>
      )}

      {/* Document Text Rendering Canvas (Physical Paper Sheet Style) */}
      <div className="flex-1 overflow-y-auto p-6 bg-slate-100/80">
        {loadingText ? (
          <div className="h-full flex items-center justify-center text-gov-text-muted text-xs font-mono">
            <div className="animate-spin w-5 h-5 border-2 border-navy-700 border-t-transparent rounded-full mr-2.5" />
            <span>Parsing document pages...</span>
          </div>
        ) : (
          <div className="max-w-2xl mx-auto bg-white border border-slate-300 rounded-lg p-8 shadow-gov-md min-h-[560px] flex flex-col justify-between">
            <div>
              {/* Paper Header */}
              <div className="text-[11px] uppercase tracking-wider text-gov-text-muted border-b border-slate-200 pb-3 mb-6 flex justify-between items-center font-mono">
                <span className="font-semibold text-gov-text truncate max-w-[320px]">
                  {activeDoc.file_name}
                </span>
                <span>
                  Page {currentPage} of {activeDoc.page_count}
                </span>
              </div>

              {/* Text Body */}
              <div className="font-mono text-xs leading-relaxed text-slate-800 whitespace-pre-wrap selection:bg-amber-200">
                {renderHighlightedText(rawText, targetSnippet)}
              </div>
            </div>

            {/* Paper Footer */}
            <div className="pt-6 mt-8 border-t border-slate-200 flex justify-between items-center text-[10px] font-mono text-slate-400">
              <span>DASTAAVEZ AI · REGULATORY SCRUTINY EVIDENCE</span>
              <span>CERTIFIED EXTRACTION</span>
            </div>
          </div>
        )}
      </div>

      {/* Pagination Controls Footer */}
      <div className="border-t border-gov-border bg-gov-card-subtle px-4 py-2.5 flex items-center justify-between text-xs">
        <div className="flex items-center gap-1 font-mono text-gov-text-secondary">
          <span>
            Page <strong className="text-gov-text">{currentPage}</strong> of{' '}
            <strong className="text-gov-text">{activeDoc.page_count || 1}</strong>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            disabled={currentPage <= 1}
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            className="px-2.5 py-1.5 rounded-md bg-white border border-gov-border hover:bg-gov-muted disabled:opacity-40 disabled:cursor-not-allowed text-gov-text transition-colors flex items-center gap-1 shadow-gov-sm"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>Previous</span>
          </button>
          <button
            disabled={currentPage >= (activeDoc.page_count || 1)}
            onClick={() => setCurrentPage((p) => Math.min(activeDoc.page_count || 1, p + 1))}
            className="px-2.5 py-1.5 rounded-md bg-white border border-gov-border hover:bg-gov-muted disabled:opacity-40 disabled:cursor-not-allowed text-gov-text transition-colors flex items-center gap-1 shadow-gov-sm"
          >
            <span>Next</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
