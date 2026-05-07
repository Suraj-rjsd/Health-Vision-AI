import { useState } from 'react';
import { Download, HeartPulse } from 'lucide-react';
import toast from 'react-hot-toast';
import AnalysisResultsPanel from '../components/AnalysisResultsPanel';
import Card from '../components/Card';
import LoadingSpinner from '../components/LoadingSpinner';
import { predictHeart } from '../services/analysisService';
import { downloadPDF } from '../services/reportService';
import { downloadBase64PDF, getApiErrorMessage } from '../utils/helpers';

const cpLabels = ['Typical Angina', 'Atypical Angina', 'Non-anginal Pain', 'Asymptomatic'];
const restecgLabels = ['Normal', 'ST-T Wave Abnormality', 'Left Ventricular Hypertrophy'];
const slopeLabels = ['Upsloping', 'Flat', 'Downsloping'];
const thalLabels = ['Normal', 'Fixed Defect', 'Reversible Defect'];

const HeartRisk = () => {
  const [form, setForm] = useState({ age: '', sex: '', cp: '', trestbps: '', chol: '', fbs: '', restecg: '', thalach: '', exang: '', oldpeak: '', slope: '', ca: '', thal: '' });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);

  const handleChange = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  const handleSubmit = async (event) => {
    event.preventDefault();
    for (const key of Object.keys(form)) {
      if (form[key] === '') {
        toast.error('Please fill in all fields');
        return;
      }
    }
    setLoading(true);
    setResult(null);
    try {
      const numericData = {};
      Object.keys(form).forEach((key) => {
        numericData[key] = parseFloat(form[key]);
      });
      const data = await predictHeart(numericData);
      setResult(data);
      toast.success('Risk assessment complete!');
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Prediction failed.'));
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = async () => {
    setPdfLoading(true);
    try {
      const data = await downloadPDF({
        analysis_type: 'Heart Disease Risk',
        risk_percentage: result.risk_percentage,
        risk_level: result.risk_level,
        confidence: result.confidence,
        recommendations: result.recommendations,
      });
      downloadBase64PDF(data.pdf_base64, `Heart_Risk_Report_${Date.now()}.pdf`);
      toast.success('Report downloaded!');
    } catch {
      toast.error('PDF generation failed');
    } finally {
      setPdfLoading(false);
    }
  };

  const normalizedResult = result
    ? {
        prediction: result.risk_level || 'Heart Disease Risk Assessment',
        description: result.note || `Estimated cardiovascular risk is ${Math.round(result.risk_percentage || 0)}% based on the submitted clinical parameters.`,
        confidence: result.confidence || (result.risk_percentage || 0) / 100,
        recommendations: result.recommendations || [],
      }
    : null;

  return (
    <div className="space-y-6">
      <Card className="p-6 md:p-8">
        <p className="section-title mb-3">Cardiac Risk</p>
        <h1 className="text-3xl font-semibold text-slate-900 dark:text-white">Heart disease risk assessment</h1>
        <p className="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-400">
          This screen now matches the rest of the authenticated dashboard, including readable dark-mode headings, labels, and buttons.
        </p>
      </Card>

      <form onSubmit={handleSubmit}>
        <Card className="p-6">
          <h2 className="mb-5 text-xl font-semibold text-slate-900 dark:text-white">Enter clinical parameters</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <div><label className="mb-2 block text-sm font-medium text-slate-600 dark:text-slate-300">Age (1-120)</label><input type="number" name="age" value={form.age} onChange={handleChange} min="1" max="120" className="input-field" required /></div>
            <div><label className="mb-2 block text-sm font-medium text-slate-600 dark:text-slate-300">Sex</label><select name="sex" value={form.sex} onChange={handleChange} className="input-field" required><option value="">Select</option><option value="1">Male</option><option value="0">Female</option></select></div>
            <div><label className="mb-2 block text-sm font-medium text-slate-600 dark:text-slate-300">Chest Pain Type</label><select name="cp" value={form.cp} onChange={handleChange} className="input-field" required><option value="">Select</option>{cpLabels.map((label, index) => <option key={index} value={index}>{label}</option>)}</select></div>
            <div><label className="mb-2 block text-sm font-medium text-slate-600 dark:text-slate-300">Resting Blood Pressure (mmHg)</label><input type="number" name="trestbps" value={form.trestbps} onChange={handleChange} className="input-field" required /></div>
            <div><label className="mb-2 block text-sm font-medium text-slate-600 dark:text-slate-300">Serum Cholesterol (mg/dL)</label><input type="number" name="chol" value={form.chol} onChange={handleChange} className="input-field" required /></div>
            <div><label className="mb-2 block text-sm font-medium text-slate-600 dark:text-slate-300">Fasting Blood Sugar &gt; 120 mg/dL</label><select name="fbs" value={form.fbs} onChange={handleChange} className="input-field" required><option value="">Select</option><option value="1">Yes</option><option value="0">No</option></select></div>
            <div><label className="mb-2 block text-sm font-medium text-slate-600 dark:text-slate-300">Resting ECG Results</label><select name="restecg" value={form.restecg} onChange={handleChange} className="input-field" required><option value="">Select</option>{restecgLabels.map((label, index) => <option key={index} value={index}>{label}</option>)}</select></div>
            <div><label className="mb-2 block text-sm font-medium text-slate-600 dark:text-slate-300">Max Heart Rate Achieved</label><input type="number" name="thalach" value={form.thalach} onChange={handleChange} className="input-field" required /></div>
            <div><label className="mb-2 block text-sm font-medium text-slate-600 dark:text-slate-300">Exercise Induced Angina</label><select name="exang" value={form.exang} onChange={handleChange} className="input-field" required><option value="">Select</option><option value="1">Yes</option><option value="0">No</option></select></div>
            <div><label className="mb-2 block text-sm font-medium text-slate-600 dark:text-slate-300">ST Depression (oldpeak)</label><input type="number" step="0.1" name="oldpeak" value={form.oldpeak} onChange={handleChange} className="input-field" required /></div>
            <div><label className="mb-2 block text-sm font-medium text-slate-600 dark:text-slate-300">Slope of Peak Exercise ST</label><select name="slope" value={form.slope} onChange={handleChange} className="input-field" required><option value="">Select</option>{slopeLabels.map((label, index) => <option key={index} value={index}>{label}</option>)}</select></div>
            <div><label className="mb-2 block text-sm font-medium text-slate-600 dark:text-slate-300">Number of Major Vessels (0-3)</label><select name="ca" value={form.ca} onChange={handleChange} className="input-field" required><option value="">Select</option>{[0, 1, 2, 3].map((value) => <option key={value} value={value}>{value}</option>)}</select></div>
            <div><label className="mb-2 block text-sm font-medium text-slate-600 dark:text-slate-300">Thalassemia</label><select name="thal" value={form.thal} onChange={handleChange} className="input-field" required><option value="">Select</option>{thalLabels.map((label, index) => <option key={index} value={index + 1}>{label}</option>)}</select></div>
          </div>
          <button type="submit" disabled={loading} className="btn-primary mt-6 w-full">
            {loading ? <LoadingSpinner size="sm" /> : <><HeartPulse className="h-4 w-4" /> Assess Heart Risk</>}
          </button>
        </Card>
      </form>

      {loading && <div className="flex justify-center py-10"><LoadingSpinner size="lg" text="Analyzing risk factors..." /></div>}

      {normalizedResult && (
        <>
          <AnalysisResultsPanel
            result={normalizedResult}
            summaryLabel="Cardiac summary"
            recommendationsLabel="Recommendations"
            note="AI-generated outputs are supportive only and should be reviewed by a cardiologist."
          />
          <button onClick={handleDownloadPDF} disabled={pdfLoading} className="btn-secondary">
            {pdfLoading ? <LoadingSpinner size="sm" /> : <><Download className="h-4 w-4" /> Download PDF Report</>}
          </button>
        </>
      )}
    </div>
  );
};

export default HeartRisk;
