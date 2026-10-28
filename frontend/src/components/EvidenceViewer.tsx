import React, { useState, useEffect } from 'react';
import { FileText, ChevronLeft, ChevronRight, Hash, ShieldAlert, CheckCircle2, AlertTriangle, Eye } from 'lucide-react';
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

  const currentPageData = pageTextList.find((p) => p.page_number === currentPage);
  const rawText = currentPageData?.text || 'No printable text layer extracted for this page.';

  // Highlight snippet in text
  const renderHighlightedText = (text: string, snippet: string | null) => {
    if (!snippet || !snippet.trim() || !text) {
      return <span>{text}</span>;
    }

    // Clean snippet for matching
    const searchTerms = snippet.trim().split(' ').slice(0, 5).join(' ');
    const parts = text.split(new RegExp(`(${searchTerms})`, 'gi'));

    return (
      <>
        {parts.map((part, i) =>
          part.toLowerCase() === searchTerms.toLowerCase() ? (
            <mark key={i} className="bg-amber-400/30 text-amber-200 border border-amber-400/50 px-1 py-0.5 rounded font-semibold animate-pulse">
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
      <div className="h-full flex flex-col items-center justify-center p-8 text-center text-slate-500">
        <FileText className="w-12 h-12 mb-3 text-slate-600" />
        <p className="text-sm">No compliance documents attached to this application dossier.</p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-obsidian-900 border-r border-obsidian-700">
      {/* Document Selector Header */}
      <div className="border-b border-obsidian-700 bg-obsidian-900/50 p-2.5">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {documents.map((doc) => (
            <button
              key={doc.id}
              onClick={() => {
                setSelectedDocumentId(doc.id);
                setCurrentPage(1);
              }}
              className={`px-2.5 py-1.5 rounded text-xs font-mono whitespace-nowrap transition-all flex items-center gap-1.5 ${
                doc.id === activeDoc.id
                  ? 'bg-obsidian-700 text-white border border-obsidian-600 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-obsidian-800'
              }`}
            >
              <FileText className="w-3.5 h-3.5 text-slate-400" />
              <span className="truncate max-w-[140px]">{doc.file_name}</span>
            </button>
          ))}
        </div>

        {/* Active Doc Metadata bar */}
        <div className="mt-2 pt-2 border-t border-obsidian-800 flex items-center justify-between text-[11px] text-slate-400 font-mono">
          <div className="flex items-center gap-3">
            <span className="text-slate-300 font-sans font-medium">{activeDoc.document_type}</span>
            <span>•</span>
            <span className="flex items-center gap-1" title={activeDoc.sha256_hash}>
              <Hash className="w-3 h-3 text-slate-500" />
              <span>SHA-256: {activeDoc.sha256_hash.slice(0, 10)}...</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            {activeDoc.forensic_status === 'NO_SIGNAL_OBSERVED' ? (
              <span className="px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" />
                <span>Forensic: Standard</span>
              </span>
            ) : activeDoc.forensic_status === 'SIGNAL_OBSERVED' ? (
              <span className="px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-300 border border-indigo-500/30 flex items-center gap-1">
                <AlertTriangle className="w-3 h-3" />
                <span>Forensic: Advisory Signal</span>
              </span>
            ) : (
              <span className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">Inconclusive</span>
            )}
          </div>
        </div>
      </div>

      {/* Target Citation Alert if jumping */}
      {targetSnippet && (
        <div className="bg-amber-950/40 border-b border-amber-900/40 px-3 py-1.5 text-xs text-amber-300 flex items-center justify-between">
          <div className="flex items-center gap-2 truncate">
            <Eye className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span className="font-mono text-[11px] truncate">
              Synchronized Citation (Page {targetPage || currentPage}): "{targetSnippet}"
            </span>
          </div>
          <span className="text-[10px] uppercase font-mono px-1 py-0.5 rounded bg-amber-900/60 text-amber-200">
            Verified Trace
          </span>
        </div>
      )}

      {/* Document Text Rendering Canvas */}
      <div className="flex-1 overflow-y-auto p-6 bg-obsidian-950/70 font-mono text-xs leading-relaxed text-slate-300 whitespace-pre-wrap selection:bg-amber-400/30">
        {loadingText ? (
          <div className="h-full flex items-center justify-center text-slate-500">
            <div className="animate-spin w-5 h-5 border-2 border-emerald-500 border-t-transparent rounded-full mr-2" />
            <span>Parsing document pages...</span>
          </div>
        ) : (
          <div className="max-w-2xl mx-auto bg-obsidian-900/90 border border-obsidian-700/80 rounded-lg p-6 shadow-xl min-h-[500px]">
            <div className="text-[10px] uppercase tracking-wider text-slate-500 border-b border-obsidian-800 pb-2 mb-4 flex justify-between">
              <span>{activeDoc.file_name}</span>
              <span>Page {currentPage} of {activeDoc.page_count}</span>
            </div>
            {renderHighlightedText(rawText, targetSnippet)}
          </div>
        )}
      </div>

      {/* Pagination Controls Footer */}
      <div className="border-t border-obsidian-700 bg-obsidian-900 p-2.5 flex items-center justify-between text-xs">
        <div className="flex items-center gap-1 font-mono text-slate-400">
          <span>Page {currentPage} of {activeDoc.page_count || 1}</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            disabled={currentPage <= 1}
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            className="p-1.5 rounded bg-obsidian-800 border border-obsidian-700 hover:bg-obsidian-700 disabled:opacity-40 disabled:cursor-not-allowed text-slate-300"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            disabled={currentPage >= (activeDoc.page_count || 1)}
            onClick={() => setCurrentPage((p) => Math.min(activeDoc.page_count || 1, p + 1))}
            className="p-1.5 rounded bg-obsidian-800 border border-obsidian-700 hover:bg-obsidian-700 disabled:opacity-40 disabled:cursor-not-allowed text-slate-300"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

