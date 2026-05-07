import { useState } from 'react';
import { Activity, Download } from 'lucide-react';
import toast from 'react-hot-toast';
import AnalysisResultsPanel from '../components/AnalysisResultsPanel';
import Card from '../components/Card';
import LoadingSpinner from '../components/LoadingSpinner';
import UploadBox from '../components/UploadBox';
import { analyzeECG } from '../services/analysisService';
import { downloadPDF } from '../services/reportService';
import { downloadBase64PDF, getApiErrorMessage } from '../utils/helpers';

const ECGAnalysis = () => {
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);

  const handleAnalyze = async () => {
    if (!file) {
      toast.error('Please upload an ECG signal file');
      return;
    }

    setLoading(true);
    setResult(null);
    try {
      const data = await analyzeECG(file);
      setResult(data);
      toast.success('ECG analysis complete');
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'ECG analysis failed.'));
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = async () => {
    setPdfLoading(true);
    try {
      const data = await downloadPDF({ analysis_type: 'ECG Analysis', ...result });
      downloadBase64PDF(data.pdf_base64, `ECG_Report_${Date.now()}.pdf`);
      toast.success('Report downloaded');
    } catch {
      toast.error('PDF generation failed');
    } finally {
      setPdfLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="p-6 md:p-8">
        <p className="section-title mb-3">ECG Analysis</p>
        <h1 className="text-3xl font-semibold text-slate-900 dark:text-white">ECG arrhythmia detection</h1>
        <p className="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-400">
          Upload ECG data into a modern healthcare dashboard flow, then review risk, findings, and recommendations in a unified results surface.
        </p>
      </Card>

      <Card className="p-6">
        <UploadBox onFileSelect={setFile} acceptedTypes=".jpg,.jpeg,.png,.pdf" label="Upload ECG signal" />
        <button onClick={handleAnalyze} disabled={!file || loading} className="btn-primary mt-6 w-full">
          <Activity className="h-4 w-4" />
          Analyze ECG
        </button>
      </Card>

      {loading && (
        <div className="flex justify-center py-10">
          <LoadingSpinner size="lg" text="Analyzing ECG..." />
        </div>
      )}

      {result && (
        <>
          <AnalysisResultsPanel
            result={result}
            summaryLabel="ECG insight"
            recommendationsLabel="Recommendations"
            note="AI-generated ECG assessments support triage and should be confirmed by a cardiologist."
          />
          <button onClick={handleDownloadPDF} disabled={pdfLoading} className="btn-secondary">
            {pdfLoading ? <LoadingSpinner size="sm" /> : <><Download className="h-4 w-4" /> Download PDF report</>}
          </button>
        </>
      )}
    </div>
  );
};

export default ECGAnalysis;
