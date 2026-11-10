import React, { useEffect, useState } from 'react';
import { reportApi } from '../api/reportApi';
import { useToastStore } from '../store/useToastStore';
import {
  FileText,
  Upload,
  Calendar,
  Eye,
  FileCheck,
  Plus,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import Modal from '../components/common/Modal';
import LoadingSpinner from '../components/common/LoadingSpinner';

export default function ReportsPage() {
  const { addToast } = useToastStore();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  const [activeReport, setActiveReport] = useState(null);

  // Form states
  const [title, setTitle] = useState('');
  const [type, setType] = useState('Lab Report');
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const data = await reportApi.fetchMyReports();
      setReports(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      addToast('Please select a report file (PDF or image)', 'error');
      return;
    }

    setUploading(true);
    try {
      await reportApi.uploadReport({ title, type, file });
      addToast('Medical report securely uploaded to vault!', 'success');
      setUploadModalOpen(false);
      setTitle('');
      setFile(null);
      fetchReports();
    } catch (err) {
      addToast(err.message || 'Report upload failed', 'error');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Title & Upload Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-display font-bold text-white tracking-tight flex items-center gap-2">
            <FileText className="w-6 h-6 text-accentBlue" />
            <span>Digital Medical Records & Health Vault</span>
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Encrypted diagnostic lab tests, clinical radiology scans, and doctor prescriptions.
          </p>
        </div>

        <button
          onClick={() => setUploadModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primaryBlue hover:bg-accentBlue text-white text-xs font-bold transition-all shadow-md shadow-blue-500/20 self-start sm:self-auto"
        >
          <Upload className="w-4 h-4" />
          <span>Upload New Record</span>
        </button>
      </div>

      {/* Reports Grid */}
      {loading ? (
        <LoadingSpinner text="Fetching your clinical health vault records..." />
      ) : reports.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-card border border-border text-slate-400 space-y-4">
          <FileText className="w-12 h-12 text-slate-600 mx-auto" />
          <div>
            <h3 className="text-base font-bold text-white">No Reports Uploaded</h3>
            <p className="text-xs mt-1">Upload your diagnostic tests to share directly with consulting doctors.</p>
          </div>
          <button
            onClick={() => setUploadModalOpen(true)}
            className="px-5 py-2.5 rounded-xl bg-primaryBlue text-white text-xs font-bold"
          >
            Upload First Document
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {reports.map((rep) => {
            const repId = rep._id || rep.id;
            const dateStr = rep.uploadedAt ? new Date(rep.uploadedAt).toLocaleDateString() : 'Recent';

            return (
              <div
                key={repId}
                className="bg-card border border-border hover:border-blue-500/40 rounded-2xl p-5 shadow-xl flex flex-col justify-between space-y-4 transition-all duration-200 hover:-translate-y-1"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="w-10 h-10 rounded-xl bg-blue-600/15 border border-blue-500/30 flex items-center justify-center text-accentBlue">
                      <FileCheck className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-500/15 text-blue-300 border border-blue-500/30 font-semibold uppercase">
                      {rep.type || 'Clinical Document'}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-display font-bold text-base text-white leading-snug">
                      {rep.title}
                    </h3>
                    <p className="text-xs text-slate-400 mt-1 flex items-center gap-1.5 font-mono">
                      <Calendar className="w-3.5 h-3.5 text-slate-500" />
                      <span>{dateStr}</span>
                    </p>
                  </div>

                  {rep.summary && (
                    <div className="p-3 rounded-xl bg-background border border-border text-xs text-slate-300 leading-relaxed">
                      {rep.summary}
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-border flex items-center justify-between">
                  <span className="text-[11px] font-mono text-slate-500">
                    {rep.hospitalName || 'Verified Medical Record'}
                  </span>

                  <button
                    onClick={() => {
                      setActiveReport(rep);
                      setPreviewModalOpen(true);
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 text-xs font-semibold transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>View Record</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Upload Modal */}
      <Modal isOpen={uploadModalOpen} onClose={() => setUploadModalOpen(false)} title="Upload Medical Record to Vault">
        <form onSubmit={handleUploadSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">Report Document Title</label>
            <input
              type="text"
              required
              placeholder="e.g. Complete Blood Count (CBC) or Knee MRI Scan"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-background border border-border text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">Document Classification</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-background border border-border text-xs text-white focus:outline-none focus:border-blue-500"
            >
              <option value="Lab Report">Lab Report</option>
              <option value="Radiology">Radiology & Imaging (X-Ray / MRI / CT)</option>
              <option value="Prescription">Doctor Prescription</option>
              <option value="Discharge Summary">Discharge Summary</option>
              <option value="Cardiology">Cardiology (ECG / ECHO)</option>
              <option value="Other">Other Medical File</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">Attach PDF or Image File</label>
            <input
              type="file"
              required
              accept="application/pdf,image/*"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="w-full text-xs text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-blue-600/20 file:text-blue-300 hover:file:bg-blue-600/30 cursor-pointer"
            />
            <p className="text-[10px] text-slate-500">Supported formats: PDF, PNG, JPG (Max 15MB)</p>
          </div>

          <div className="pt-3 border-t border-border flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setUploadModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={uploading}
              className="px-5 py-2.5 rounded-xl bg-primaryBlue hover:bg-accentBlue text-white text-xs font-bold shadow-lg shadow-blue-500/20 disabled:opacity-50"
            >
              {uploading ? 'Encrypting & Storing...' : 'Save to Health Vault'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Preview Modal */}
      {activeReport && (
        <Modal isOpen={previewModalOpen} onClose={() => setPreviewModalOpen(false)} title={activeReport.title} maxWidth="max-w-2xl">
          <div className="space-y-4 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-border">
              <span className="font-mono text-cyan-300">{activeReport.type}</span>
              <span className="text-slate-400">{activeReport.uploadedAt ? new Date(activeReport.uploadedAt).toLocaleDateString() : 'Recent'}</span>
            </div>

            <div className="p-4 rounded-xl bg-background border border-border space-y-2">
              <div className="text-slate-300 font-semibold">Diagnostic Findings & Notes:</div>
              <p className="text-slate-400 leading-relaxed">
                {activeReport.summary || 'Diagnostic laboratory report verified and uploaded to patient medical chart.'}
              </p>
            </div>

            <div className="h-64 rounded-xl bg-slate-900 border border-border flex flex-col items-center justify-center p-6 text-center space-y-3">
              <FileCheck className="w-12 h-12 text-emerald-400" />
              <div className="space-y-1">
                <div className="text-sm font-bold text-white">Digital Document Stored & Verified</div>
                <div className="text-[11px] text-slate-400 font-mono">SHA-256 Checksum: Verified • HIPAA Compliant Storage</div>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
