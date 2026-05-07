import { useState } from 'react';
import { Download, ScanLine } from 'lucide-react';
import toast from 'react-hot-toast';
import AnalysisResultsPanel from '../components/AnalysisResultsPanel';
import Card from '../components/Card';
import LoadingSpinner from '../components/LoadingSpinner';
import UploadBox from '../components/UploadBox';
import { analyzeXray } from '../services/analysisService';
import { downloadPDF } from '../services/reportService';
import { downloadBase64PDF, getApiErrorMessage } from '../utils/helpers';

const XrayAnalysis = () => {
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [preview, setPreview] = useState(null);

  const handleFileSelect = (selectedFile) => {
    setFile(selectedFile);
    if (selectedFile?.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (event) => setPreview(event.target.result);
      reader.readAsDataURL(selectedFile);
    } else {
      setPreview(null);
    }
  };

  const handleAnalyze = async () => {
    if (!file) {
      toast.error('Please upload a chest X-ray image');
      return;
    }

    setLoading(true);
    setResult(null);
    try {
      const data = await analyzeXray(file);
      setResult(data);
      toast.success('X-ray analysis complete');
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'X-ray analysis failed.'));
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = async () => {
    setPdfLoading(true);
    try {
      const data = await downloadPDF({ analysis_type: 'Chest X-Ray Analysis', ...result });
      downloadBase64PDF(data.pdf_base64, `XRay_Report_${Date.now()}.pdf`);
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
        <p className="section-title mb-3">X-ray Analysis</p>
        <h1 className="text-3xl font-semibold text-slate-900 dark:text-white">Chest X-ray review</h1>
        <p className="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-400">
          Upload chest imaging into a cleaner AI SaaS dashboard and review the resulting condition summary, key findings, and confidence in one place.
        </p>
      </Card>

      <Card className="p-6">
        <UploadBox onFileSelect={handleFileSelect} acceptedTypes=".jpg,.jpeg,.png" label="Upload chest X-ray image" />
        {preview && (
          <div className="mt-6 overflow-hidden rounded-3xl border border-slate-200/70 dark:border-white/10">
            <img src={preview} alt="X-ray preview" className="max-h-80 w-full object-cover" />
          </div>
        )}
        <button onClick={handleAnalyze} disabled={!file || loading} className="btn-primary mt-6 w-full">
          <ScanLine className="h-4 w-4" />
          Analyze X-ray
        </button>
      </Card>

      {loading && (
        <div className="flex justify-center py-10">
          <LoadingSpinner size="lg" text="Analyzing X-ray..." />
        </div>
      )}

      {result && (
        <>
          <AnalysisResultsPanel
            result={result}
            summaryLabel="Radiology insight"
            recommendationsLabel="Recommendations"
            note="This AI-generated radiology support output should be validated by a qualified radiologist."
          />
          <button onClick={handleDownloadPDF} disabled={pdfLoading} className="btn-secondary">
            {pdfLoading ? <LoadingSpinner size="sm" /> : <><Download className="h-4 w-4" /> Download PDF report</>}
          </button>
        </>
      )}
    </div>
  );
};

export default XrayAnalysis;
