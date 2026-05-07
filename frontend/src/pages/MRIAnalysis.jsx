import { useState } from 'react';
import { Brain, Download } from 'lucide-react';
import toast from 'react-hot-toast';
import AnalysisResultsPanel from '../components/AnalysisResultsPanel';
import Card from '../components/Card';
import LoadingSpinner from '../components/LoadingSpinner';
import UploadBox from '../components/UploadBox';
import { analyzeMRI } from '../services/analysisService';
import { downloadPDF } from '../services/reportService';
import { downloadBase64PDF, getApiErrorMessage } from '../utils/helpers';

const MRIAnalysis = () => {
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);

  const handleAnalyze = async () => {
    if (!file) {
      toast.error('Please upload a brain MRI scan');
      return;
    }

    setLoading(true);
    setResult(null);
    try {
      const data = await analyzeMRI(file);
      setResult(data);
      toast.success('MRI analysis complete');
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'MRI analysis failed.'));
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = async () => {
    setPdfLoading(true);
    try {
      const data = await downloadPDF({ analysis_type: 'Brain MRI Analysis', ...result });
      downloadBase64PDF(data.pdf_base64, `MRI_Report_${Date.now()}.pdf`);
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
        <p className="section-title mb-3">MRI / CT Analysis</p>
        <h1 className="text-3xl font-semibold text-slate-900 dark:text-white">Brain MRI review</h1>
        <p className="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-400">
          Keep advanced imaging review inside the same polished dashboard experience with structured findings and visualized risk scoring.
        </p>
      </Card>

      <Card className="p-6">
        <UploadBox onFileSelect={setFile} acceptedTypes=".jpg,.jpeg,.png" label="Upload brain MRI scan" />
        <button onClick={handleAnalyze} disabled={!file || loading} className="btn-primary mt-6 w-full">
          <Brain className="h-4 w-4" />
          Analyze MRI
        </button>
      </Card>

      {loading && (
        <div className="flex justify-center py-10">
          <LoadingSpinner size="lg" text="Analyzing MRI scan..." />
        </div>
      )}

      {result && (
        <>
          <AnalysisResultsPanel
            result={result}
            summaryLabel="Imaging insight"
            recommendationsLabel="Recommendations"
            note="MRI outputs are AI-assisted summaries and should be confirmed by a neurologist or radiologist."
          />
          <button onClick={handleDownloadPDF} disabled={pdfLoading} className="btn-secondary">
            {pdfLoading ? <LoadingSpinner size="sm" /> : <><Download className="h-4 w-4" /> Download PDF report</>}
          </button>
        </>
      )}
    </div>
  );
};

export default MRIAnalysis;
