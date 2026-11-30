import { useState, useRef } from 'react';
import { Upload, Download, FileText, AlertCircle, CheckCircle, X, BookOpen } from 'lucide-react';
import { AdminSidebar } from '../../components/layout/AdminSidebar';
import { bookService } from '../../services/bookService';
import { csvService } from '../../services/csvService';
import type { CsvImportResult } from '../../types';
import toast from 'react-hot-toast';

export function AdminImportPage() {
  const [file, setFile] = useState<File | null>(null);
  const [importing, setImporting] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [result, setResult] = useState<CsvImportResult | null>(null);
  const [progress, setProgress] = useState<{ row: number; total: number } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!f.name.endsWith('.csv')) {
      toast.error('Please select a CSV file');
      return;
    }
    setFile(f);
    setResult(null);
  };

  const handleImport = async () => {
    if (!file) return;
    setImporting(true);
    setResult(null);
    setProgress(null);

    try {
      const result = await csvService.importBooks(file, (row, total) => {
        setProgress({ row, total });
      });
      setResult(result);
      if (result.imported > 0) {
        toast.success(`Imported ${result.imported} book${result.imported !== 1 ? 's' : ''}`);
      }
      if (result.skipped > 0) {
        toast.error(`${result.skipped} rows skipped (see errors below)`);
      }
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Import failed');
    } finally {
      setImporting(false);
      setProgress(null);
    }
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      const books = await bookService.getAll(false);
      csvService.exportBooks(books);
      toast.success(`Exported ${books.length} books`);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Export failed');
    } finally {
      setExporting(false);
    }
  };

  const handleReset = () => {
    setFile(null);
    setResult(null);
    setProgress(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="admin-layout">
      <AdminSidebar />
      <div className="admin-content animate-in max-w-3xl">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-2xl bg-[#EEF0FF] flex items-center justify-center">
            <Upload size={20} className="text-[#4657E8]" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-[#171A2E]">CSV Import / Export</h1>
            <p className="text-[#72758C] text-sm">Bulk manage your book catalogue</p>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-6 mb-8">
          {/* Import Card */}
          <div className="card p-6">
            <h2 className="font-display font-bold text-[#171A2E] mb-1 flex items-center gap-2">
              <Upload size={16} className="text-[#4657E8]" />
              Import Books
            </h2>
            <p className="text-[#72758C] text-sm mb-4">
              Upload a CSV file with book data. Required columns: title, authors, isbn, category.
            </p>

            <div
              className="border-2 border-dashed border-slate-200 hover:border-[#4657E8] bg-[#F7F8FC]/60 rounded-2xl p-6 text-center transition-colors cursor-pointer mb-4"
              onClick={() => fileInputRef.current?.click()}
            >
              <FileText size={28} className="text-[#4657E8] mx-auto mb-2" />
              {file ? (
                <div>
                  <p className="text-[#171A2E] font-semibold">{file.name}</p>
                  <p className="text-[#72758C] text-xs">{(file.size / 1024).toFixed(1)} KB</p>
                </div>
              ) : (
                <>
                  <p className="text-[#171A2E] font-medium text-sm">Click to select CSV file</p>
                  <p className="text-[#72758C] text-xs mt-0.5">or drag and drop</p>
                </>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv"
                className="hidden"
                id="csv-file-input"
                onChange={handleFileChange}
              />
            </div>

            {progress && (
              <div className="mb-4">
                <div className="flex justify-between text-xs text-[#72758C] mb-1">
                  <span>Importing…</span>
                  <span>{progress.row}/{progress.total}</span>
                </div>
                <div className="h-2 bg-[#EEF0FF] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#4657E8] transition-all duration-200"
                    style={{ width: `${(progress.row / progress.total) * 100}%` }}
                  />
                </div>
              </div>
            )}

            <div className="flex gap-2">
              <button
                id="import-btn"
                className="btn-primary btn-sm flex-1"
                onClick={handleImport}
                disabled={!file || importing}
              >
                {importing ? 'Importing…' : 'Import'}
              </button>
              {file && (
                <button className="btn-ghost btn-sm !px-2" onClick={handleReset} title="Clear">
                  <X size={14} />
                </button>
              )}
            </div>
          </div>

          {/* Export Card */}
          <div className="card p-6">
            <h2 className="font-display font-bold text-[#171A2E] mb-1 flex items-center gap-2">
              <Download size={16} className="text-[#18B77A]" />
              Export Catalogue
            </h2>
            <p className="text-[#72758C] text-sm mb-4">
              Download all non-archived books as a CSV file with full metadata.
            </p>
            <button
              id="export-btn"
              className="btn-success btn-md w-full mb-4"
              onClick={handleExport}
              disabled={exporting}
            >
              <Download size={15} />
              {exporting ? 'Exporting…' : 'Export All Books'}
            </button>

            <div className="border-t border-slate-100 pt-4">
              <p className="text-[#72758C] text-xs mb-2">Need the import template?</p>
              <button
                className="btn-outline btn-sm w-full"
                onClick={() => csvService.downloadTemplate()}
              >
                <FileText size={14} />
                Download Template CSV
              </button>
            </div>
          </div>
        </div>

        {/* Import result */}
        {result && (
          <div className="card p-6 animate-in">
            <h3 className="font-display font-bold text-[#171A2E] mb-4">Import Results</h3>
            <div className="grid grid-cols-3 gap-4 mb-4">
              <div className="bg-[#F7F8FC] rounded-xl p-3 text-center">
                <p className="font-display text-2xl font-bold text-[#171A2E]">{result.total}</p>
                <p className="text-xs text-[#72758C]">Total rows</p>
              </div>
              <div className="bg-emerald-50 rounded-xl p-3 text-center">
                <p className="font-display text-2xl font-bold text-[#18B77A]">{result.imported}</p>
                <p className="text-xs text-[#72758C]">Imported</p>
              </div>
              <div className="bg-rose-50 rounded-xl p-3 text-center">
                <p className="font-display text-2xl font-bold text-[#EF5365]">{result.skipped}</p>
                <p className="text-xs text-slate-500">Skipped</p>
              </div>
            </div>

            {result.imported > 0 && (
              <div className="flex items-center gap-2 text-emerald-400 text-sm mb-3">
                <CheckCircle size={16} />
                <span>Successfully imported {result.imported} books</span>
              </div>
            )}

            {result.errors.length > 0 && (
              <div>
                <p className="text-red-400 text-sm font-medium mb-2 flex items-center gap-2">
                  <AlertCircle size={15} />
                  Errors ({result.errors.length})
                </p>
                <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3 max-h-48 overflow-y-auto space-y-1">
                  {result.errors.map((e, i) => (
                    <p key={i} className="text-red-300 text-xs">
                      Row {e.row}: {e.message}
                    </p>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Format guide */}
        <div className="card p-6 mt-6">
          <h3 className="font-display font-bold text-[#171A2E] mb-3 flex items-center gap-2">
            <BookOpen size={16} className="text-[#4657E8]" />
            CSV Format Reference
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-200">
                  {['Column', 'Required', 'Example'].map((h) => (
                    <th key={h} className="text-left py-2.5 px-3 text-[#72758C] font-semibold uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  ['title', 'Yes', 'Introduction to Algorithms'],
                  ['authors', 'Yes', 'Author 1, Author 2'],
                  ['isbn', 'Yes', '978-0-262-04630-5'],
                  ['category', 'Yes', 'Computer Science'],
                  ['edition', 'No', '4th Edition'],
                  ['publisher', 'No', 'MIT Press'],
                  ['publishYear', 'No', '2022'],
                  ['description', 'No', 'A great book...'],
                  ['keywords', 'No', 'algorithms, sorting'],
                ].map(([col, req, ex]) => (
                  <tr key={col} className="border-b border-slate-100">
                    <td className="py-2.5 px-3 font-mono font-semibold text-[#4657E8]">{col}</td>
                    <td className="py-2.5 px-3">
                      <span className={req === 'Yes' ? 'text-[#EF5365] font-semibold' : 'text-[#72758C]'}>{req}</span>
                    </td>
                    <td className="py-2.5 px-3 text-[#72758C]">{ex}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
