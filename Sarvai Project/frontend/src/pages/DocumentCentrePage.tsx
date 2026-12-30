import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import {
  UploadCloud, FileText, Trash2, MessageSquare, Sparkles,
  CheckCircle2, AlertCircle, Table, ArrowRight, Search, File
} from 'lucide-react';

interface DocumentItem {
  id: number;
  filename: string;
  file_type: string;
  file_size: number;
  summary?: string;
  doc_metadata?: any;
  created_at: string;
}

export const DocumentCentrePage: React.FC = () => {
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [selectedDoc, setSelectedDoc] = useState<DocumentItem | null>(null);
  const [query, setQuery] = useState('');
  const [queryResult, setQueryResult] = useState<any | null>(null);
  const [isQuerying, setIsQuerying] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const fetchDocs = async () => {
    try {
      const res = await api.get('/documents/');
      setDocuments(res.data);
      if (res.data.length > 0 && !selectedDoc) {
        setSelectedDoc(res.data[0]);
      }
    } catch (e) {
      console.warn(e);
    }
  };

  useEffect(() => {
    fetchDocs();
  }, []);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setUploadError(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await api.post('/documents/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      fetchDocs();
      setSelectedDoc(res.data);
    } catch (err: any) {
      setUploadError(err.response?.data?.detail || 'Failed to upload document.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleQueryDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDoc || !query.trim() || isQuerying) return;

    setIsQuerying(true);
    try {
      const res = await api.post(`/documents/${selectedDoc.id}/query`, {
        document_id: selectedDoc.id,
        query: query
      });
      setQueryResult(res.data);
    } catch (err: any) {
      console.warn(err);
    } finally {
      setIsQuerying(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await api.delete(`/documents/${id}`);
      fetchDocs();
      if (selectedDoc?.id === id) {
        setSelectedDoc(null);
        setQueryResult(null);
      }
    } catch (e) {
      console.warn(e);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
          Document Intelligence Centre (RAG)
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          Upload PDF notes, government circulars, legal notices, or sales CSV/Excel sheets. SARVAI extracts insights and answers citizen questions with verifiable citations.
        </p>
      </div>

      {/* Upload Box */}
      <div className="glass-panel p-6 rounded-3xl border-2 border-dashed border-slate-300 dark:border-slate-700 text-center hover:border-blue-500 transition-colors">
        <label className="cursor-pointer flex flex-col items-center justify-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-blue-100 dark:bg-blue-950 flex items-center justify-center text-blue-600 shadow-sm">
            <UploadCloud className="w-6 h-6" />
          </div>
          <div className="text-sm font-bold text-slate-800 dark:text-slate-200">
            {isUploading ? 'Extracting & Chunking Document...' : 'Click to Upload Document or Drag & Drop'}
          </div>
          <p className="text-xs text-slate-500">
            Supports PDF, DOCX, TXT, CSV, Excel (.xlsx), and Images (Max 25MB)
          </p>
          <input
            type="file"
            onChange={handleFileUpload}
            disabled={isUploading}
            accept=".pdf,.docx,.doc,.txt,.csv,.xlsx,.xls,.png,.jpg,.jpeg"
            className="hidden"
          />
        </label>
        {uploadError && (
          <p className="text-xs text-rose-600 mt-2">{uploadError}</p>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Document List */}
        <div className="glass-panel p-5 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700/60 pb-3">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-blue-600" />
              <span>Uploaded Documents ({documents.length})</span>
            </h3>
          </div>

          <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
            {documents.map((doc) => (
              <div
                key={doc.id}
                onClick={() => { setSelectedDoc(doc); setQueryResult(null); }}
                className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                  selectedDoc?.id === doc.id
                    ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-500 shadow-sm'
                    : 'bg-white dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 hover:border-slate-400'
                }`}
              >
                <div className="truncate mr-2">
                  <div className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">
                    {doc.filename}
                  </div>
                  <div className="text-[10px] text-slate-500 flex items-center gap-2 mt-0.5">
                    <span className="uppercase font-semibold text-blue-600">{doc.file_type}</span>
                    <span>•</span>
                    <span>{(doc.file_size / 1024).toFixed(1)} KB</span>
                  </div>
                </div>

                <button
                  onClick={(e) => { e.stopPropagation(); handleDelete(doc.id); }}
                  className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg transition-colors"
                  title="Delete Document"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}

            {documents.length === 0 && (
              <div className="text-center py-10 text-xs text-slate-400">
                No documents uploaded yet. Upload a syllabus, crop guide, or sales sheet above.
              </div>
            )}
          </div>
        </div>

        {/* Selected Document Details & RAG Q&A */}
        <div className="lg:col-span-2 space-y-6">
          {selectedDoc ? (
            <>
              {/* Document Summary Card */}
              <div className="glass-panel p-6 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-300 flex items-center justify-center font-bold text-xs uppercase">
                      {selectedDoc.file_type}
                    </div>
                    <div>
                      <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                        {selectedDoc.filename}
                      </h3>
                      <p className="text-[10px] text-slate-500">
                        Processed with Semantic Chunking & Vector Retrieval
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  <span className="font-bold text-blue-600 dark:text-blue-400 mr-1">Extracted Summary:</span>
                  {selectedDoc.summary || 'Summary generated upon upload.'}
                </div>
              </div>

              {/* Ask Questions to Document (RAG) */}
              <div className="glass-panel p-6 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-4">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-purple-600" />
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                    Ask Questions About This Document (RAG)
                  </h3>
                </div>

                <form onSubmit={handleQueryDocument} className="flex gap-2">
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={`e.g. What are the key points in ${selectedDoc.filename}?`}
                    className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    type="submit"
                    disabled={isQuerying || !query.trim()}
                    className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs flex items-center gap-1.5 transition-colors shrink-0 shadow-sm disabled:opacity-50"
                  >
                    <span>{isQuerying ? 'Searching...' : 'Ask AI'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </form>

                {queryResult && (
                  <div className="p-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-3 shadow-sm">
                    <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      <span>Synthesized Answer:</span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 whitespace-pre-wrap leading-relaxed">
                      {queryResult.answer}
                    </p>

                    {queryResult.relevant_chunks && queryResult.relevant_chunks.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-700/60">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                          Retrieved Document Chunks:
                        </div>
                        <div className="space-y-1.5">
                          {queryResult.relevant_chunks.map((chk: any, cIdx: number) => (
                            <div key={cIdx} className="p-2 rounded-lg bg-slate-50 dark:bg-slate-900 text-[11px] text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800">
                              <span className="font-bold text-blue-600 mr-1.5">Snippet {chk.chunk_index + 1} (Score: {chk.score}):</span>
                              {chk.content}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="glass-panel p-12 rounded-3xl border border-slate-200 dark:border-slate-800 text-center text-slate-400 space-y-2">
              <File className="w-10 h-10 mx-auto text-slate-300 dark:text-slate-600" />
              <p className="text-sm font-semibold">Select a document to inspect or ask questions.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

