import { useContext, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, FileUp, ScanSearch, Sparkles, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { AuthContext } from '../context/AuthContext';
import AnalysisResultsPanel from '../components/AnalysisResultsPanel';
import Card from '../components/Card';
import LoadingSpinner from '../components/LoadingSpinner';
import ProgressBar from '../components/ProgressBar';
import ReportCard from '../components/ReportCard';
import UploadBox from '../components/UploadBox';
import { getApiErrorMessage } from '../utils/helpers';
import {
  analyzeDocument,
  deleteReport,
  downloadPDF,
  getReports,
  uploadReport,
} from '../services/reportService';

const reportTypes = ['X-ray', 'ECG', 'Blood Test', 'MRI/CT', 'Prescription'];

const UploadedReports = () => {
  const { user } = useContext(AuthContext);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [file, setFile] = useState(null);
  const [description, setDescription] = useState('');
  const [reportType, setReportType] = useState(reportTypes[0]);
  const [progress, setProgress] = useState(0);
  const [deleteId, setDeleteId] = useState(null);
  const [analyzeReportModal, setAnalyzeReportModal] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  useEffect(() => {
    fetchReports();
  }, []);

  useEffect(() => {
    if (!uploading && !isAnalyzing) {
      const timer = setTimeout(() => setProgress(0), 600);
      return () => clearTimeout(timer);
    }

    const interval = setInterval(() => {
      setProgress((current) => {
        const cap = isAnalyzing ? 92 : 82;
        if (current >= cap) return current;
        return current + (current < 50 ? 9 : 4);
      });
    }, 250);

    return () => clearInterval(interval);
  }, [uploading, isAnalyzing]);

  const fetchReports = async () => {
    try {
      const data = await getReports();
      setReports(data.reports || []);
    } catch {
      toast.error('Failed to load reports');
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      toast.error('Please select a file');
      return;
    }

    setUploading(true);
    setProgress(15);
    try {
      await uploadReport(file, description || reportType);
      setProgress(100);
      toast.success('Report uploaded');
      setFile(null);
      setDescription('');
      await fetchReports();
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Upload failed.'));
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async () => {
    try {
      await deleteReport(deleteId);
      setReports((prev) => prev.filter((report) => report._id !== deleteId));
      setDeleteId(null);
      toast.success('Report deleted');
    } catch {
      toast.error('Failed to delete report');
    }
  };

  const handleViewAnalysis = (report) => {
    setAnalyzeReportModal(report);
    setAnalysisResult(report.aiAnalysis || null);
  };

  const executeAnalysis = async () => {
    if (!analyzeReportModal) return;
    setIsAnalyzing(true);
    setProgress(20);
    try {
      const data = await analyzeDocument({ reportId: analyzeReportModal._id });
      setAnalysisResult(data);
      setProgress(100);
      toast.success('Document analyzed successfully');
      await fetchReports();
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to analyze document.'));
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleDownloadOriginal = (fileUrl) => {
    window.open(fileUrl, '_blank');
  };

  const handleDownloadPDF = async () => {
    if (!analysisResult) return;
    setDownloadingPdf(true);
    try {
      const payload = {
        analysis_type: 'Document Analysis',
        patient_name: user?.name || 'Patient',
        prediction: analysisResult.prediction,
        confidence: Math.round((analysisResult.confidence || 0) * 100),
        description: analysisResult.description,
        recommendations: analysisResult.recommendations || [],
      };

      const response = await downloadPDF(payload);
      const base64 = typeof response === 'object' && response.pdf_base64 ? response.pdf_base64 : response;
      const byteCharacters = atob(base64);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i += 1) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${analyzeReportModal?.fileName || 'Document'}-Analysis.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch {
      toast.error('Failed to generate PDF');
    } finally {
      setDownloadingPdf(false);
    }
  };

  if (loading) {
    return <div className="flex min-h-[60vh] items-center justify-center"><LoadingSpinner size="lg" text="Loading reports..." /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-6 xl:grid-cols-[1.05fr,0.95fr]">
        <Card className="p-6 md:p-8">
          <p className="section-title mb-3">Upload Report</p>
          <h1 className="text-3xl font-semibold text-slate-900 dark:text-white">Drag, drop, and analyze medical files</h1>
          <p className="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-400">
            Upload imaging, ECG, lab results, or prescriptions into a polished AI workflow without changing your underlying backend behavior.
          </p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-600 dark:text-slate-300">File type</label>
              <select value={reportType} onChange={(event) => setReportType(event.target.value)} className="input-field">
                {reportTypes.map((type) => <option key={type}>{type}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-600 dark:text-slate-300">Description</label>
              <input
                type="text"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Optional note for this report"
                className="input-field"
              />
            </div>
          </div>

          <div className="mt-6">
            <UploadBox
              onFileSelect={setFile}
              acceptedTypes=".jpg,.jpeg,.png,.pdf"
              label="Upload X-ray, ECG, blood test, MRI/CT, or prescription file"
            />
          </div>

          {(uploading || progress > 0) && (
            <div className="mt-6">
              <ProgressBar value={progress} label={uploading ? 'Uploading report' : 'Workflow progress'} hint={`${progress}%`} />
            </div>
          )}

          {(uploading || isAnalyzing) && (
            <div className="mt-6 flex items-center gap-3 rounded-2xl border border-primary-100 bg-primary-50/70 p-4 dark:border-primary-500/20 dark:bg-primary-500/10">
              <LoadingSpinner size="sm" />
              <div>
                <p className="font-semibold text-slate-900 dark:text-white">Analyzing Report...</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">AI is structuring the uploaded healthcare document.</p>
              </div>
            </div>
          )}

          <button onClick={handleUpload} disabled={!file || uploading} className="btn-primary mt-6 w-full">
            <FileUp className="h-4 w-4" />
            Upload report
          </button>
        </Card>

        <Card className="p-6 md:p-8">
          <p className="section-title mb-3">Workflow</p>
          <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">How the upload flow feels now</h2>
          <div className="mt-6 space-y-4">
            {[
              { title: 'Secure intake', description: 'Drag-and-drop upload with file type selection and glassmorphism styling.', icon: FileUp },
              { title: 'AI parsing', description: 'Progress feedback and live analysis states to remove dead moments.', icon: ScanSearch },
              { title: 'Clinical summary', description: 'Results open in a modern SaaS review surface with risk scoring.', icon: Sparkles },
            ].map((item) => (
              <div key={item.title} className="rounded-2xl border border-slate-200/70 bg-white/70 p-4 dark:border-white/10 dark:bg-white/5">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary-50 text-primary-500 dark:bg-primary-500/10 dark:text-primary-300">
                    <item.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">{item.title}</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">{item.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {reports.length === 0 ? (
        <Card className="p-10 text-center">
          <FileUp className="mx-auto h-14 w-14 text-slate-300 dark:text-slate-600" />
          <p className="mt-4 text-lg font-semibold text-slate-900 dark:text-white">No uploaded reports yet</p>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Your uploaded healthcare files will appear here with analysis shortcuts.</p>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {reports.map((report) => (
            <ReportCard
              key={report._id}
              report={report}
              onDelete={setDeleteId}
              onViewAnalysis={handleViewAnalysis}
              onDownloadOriginal={handleDownloadOriginal}
            />
          ))}
        </div>
      )}

      <AnimatePresence>
        {deleteId && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm" onClick={() => setDeleteId(null)}>
            <motion.div initial={{ scale: 0.96 }} animate={{ scale: 1 }} className="glass-card w-full max-w-sm p-6" onClick={(event) => event.stopPropagation()}>
              <h3 className="text-xl font-semibold text-slate-900 dark:text-white">Delete report?</h3>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">This action permanently removes the uploaded file from your history.</p>
              <div className="mt-6 flex gap-3">
                <button onClick={() => setDeleteId(null)} className="btn-secondary flex-1">Cancel</button>
                <button onClick={handleDelete} className="btn-primary flex-1 !bg-danger hover:!bg-red-600">Delete</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {analyzeReportModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm" onClick={() => !isAnalyzing && setAnalyzeReportModal(null)}>
            <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="mx-auto w-full max-w-5xl" onClick={(event) => event.stopPropagation()}>
              <Card className="p-0">
                <div className="flex items-center justify-between border-b border-slate-200/70 px-6 py-5 dark:border-white/10">
                  <div>
                    <p className="section-title mb-2">Document Review</p>
                    <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">{analyzeReportModal.fileName}</h2>
                  </div>
                  {!isAnalyzing && (
                    <button onClick={() => setAnalyzeReportModal(null)} className="rounded-2xl p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5">
                      <X className="h-5 w-5" />
                    </button>
                  )}
                </div>

                <div className="p-6">
                  {!analysisResult && !isAnalyzing ? (
                    <div className="flex flex-col items-center justify-center py-16 text-center">
                      <ScanSearch className="h-14 w-14 text-primary-500" />
                      <h3 className="mt-4 text-2xl font-semibold text-slate-900 dark:text-white">Ready to analyze this report</h3>
                      <p className="mt-2 max-w-md text-sm leading-6 text-slate-500 dark:text-slate-400">
                        Launch AI parsing to generate detected condition, findings, recommendations, and a visual risk score.
                      </p>
                      <button onClick={executeAnalysis} className="btn-primary mt-6">
                        <Sparkles className="h-4 w-4" />
                        Start analysis
                      </button>
                    </div>
                  ) : isAnalyzing ? (
                    <div className="py-16">
                      <div className="mx-auto max-w-xl space-y-5 text-center">
                        <LoadingSpinner size="lg" text="Analyzing Report..." />
                        <ProgressBar value={progress} label="Clinical AI pipeline" hint={`${progress}%`} />
                      </div>
                    </div>
                  ) : (
                    <AnalysisResultsPanel
                      result={analysisResult}
                      summaryLabel="Document summary"
                      recommendationsLabel="Recommendations"
                      note="This AI-generated summary is intended to support review and should be validated by a healthcare professional."
                    />
                  )}
                </div>

                {analysisResult && (
                  <div className="flex justify-end gap-3 border-t border-slate-200/70 px-6 py-5 dark:border-white/10">
                    <button onClick={() => setAnalyzeReportModal(null)} className="btn-secondary">Close</button>
                    <button onClick={handleDownloadPDF} disabled={downloadingPdf} className="btn-primary">
                      {downloadingPdf ? <LoadingSpinner size="sm" /> : <><Download className="h-4 w-4" /> Download PDF</>}
                    </button>
                  </div>
                )}
              </Card>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default UploadedReports;
