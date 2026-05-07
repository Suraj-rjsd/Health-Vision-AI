import { useState } from 'react';
import { Download, Droplets } from 'lucide-react';
import toast from 'react-hot-toast';
import AnalysisResultsPanel from '../components/AnalysisResultsPanel';
import Card from '../components/Card';
import LoadingSpinner from '../components/LoadingSpinner';
import { predictDiabetes } from '../services/analysisService';
import { downloadPDF } from '../services/reportService';
import { downloadBase64PDF, getApiErrorMessage } from '../utils/helpers';

const DiabetesRisk = () => {
  const [form, setForm] = useState({
    Pregnancies: '',
    Glucose: '',
    BloodPressure: '',
    SkinThickness: '',
    Insulin: '',
    BMI: '',
    DiabetesPedigreeFunction: '',
    Age: '',
  });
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
      const data = await predictDiabetes(numericData);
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
        analysis_type: 'Diabetes Risk',
        risk_percentage: result.risk_percentage,
        risk_level: result.risk_level,
        recommendations: result.recommendations,
      });
      downloadBase64PDF(data.pdf_base64, `Diabetes_Risk_Report_${Date.now()}.pdf`);
      toast.success('Report downloaded!');
    } catch {
      toast.error('PDF generation failed');
    } finally {
      setPdfLoading(false);
    }
  };

  const normalizedResult = result
    ? {
        prediction: result.risk_level || 'Diabetes Risk Assessment',
        description: result.note || `Estimated diabetes risk is ${Math.round(result.risk_percentage || 0)}% based on the submitted clinical parameters.`,
        confidence: (result.risk_percentage || 0) / 100,
        recommendations: result.recommendations || [],
      }
    : null;

  return (
    <div className="space-y-6">
      <Card className="p-6 md:p-8">
        <p className="section-title mb-3">Blood Test Analysis</p>
        <h1 className="text-3xl font-semibold text-slate-900 dark:text-white">Diabetes risk assessment</h1>
        <p className="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-400">
          This flow now uses the same dark-mode-safe layout and readable form styling as the rest of the dashboard.
        </p>
      </Card>

      <form onSubmit={handleSubmit}>
        <Card className="p-6">
          <h2 className="mb-5 text-xl font-semibold text-slate-900 dark:text-white">Enter clinical parameters</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <div><label className="mb-2 block text-sm font-medium text-slate-600 dark:text-slate-300">Number of Pregnancies</label><input type="number" name="Pregnancies" value={form.Pregnancies} onChange={handleChange} min="0" max="20" className="input-field" required /></div>
            <div><label className="mb-2 block text-sm font-medium text-slate-600 dark:text-slate-300">Glucose Level (mg/dL)</label><input type="number" name="Glucose" value={form.Glucose} onChange={handleChange} min="0" max="300" className="input-field" required /></div>
            <div><label className="mb-2 block text-sm font-medium text-slate-600 dark:text-slate-300">Blood Pressure (mm Hg)</label><input type="number" name="BloodPressure" value={form.BloodPressure} onChange={handleChange} min="0" max="200" className="input-field" required /></div>
            <div><label className="mb-2 block text-sm font-medium text-slate-600 dark:text-slate-300">Skin Thickness (mm)</label><input type="number" name="SkinThickness" value={form.SkinThickness} onChange={handleChange} min="0" max="100" className="input-field" required /></div>
            <div><label className="mb-2 block text-sm font-medium text-slate-600 dark:text-slate-300">Insulin Level (uU/mL)</label><input type="number" name="Insulin" value={form.Insulin} onChange={handleChange} min="0" max="900" className="input-field" required /></div>
            <div><label className="mb-2 block text-sm font-medium text-slate-600 dark:text-slate-300">BMI (kg/m^2)</label><input type="number" step="0.1" name="BMI" value={form.BMI} onChange={handleChange} min="0" max="70" className="input-field" required /></div>
            <div><label className="mb-2 block text-sm font-medium text-slate-600 dark:text-slate-300">Diabetes Pedigree Function</label><input type="number" step="0.001" name="DiabetesPedigreeFunction" value={form.DiabetesPedigreeFunction} onChange={handleChange} min="0" max="3" className="input-field" required /></div>
            <div><label className="mb-2 block text-sm font-medium text-slate-600 dark:text-slate-300">Age</label><input type="number" name="Age" value={form.Age} onChange={handleChange} min="1" max="120" className="input-field" required /></div>
          </div>
          <button type="submit" disabled={loading} className="btn-primary mt-6 w-full">
            {loading ? <LoadingSpinner size="sm" /> : <><Droplets className="h-4 w-4" /> Assess Diabetes Risk</>}
          </button>
        </Card>
      </form>

      {loading && <div className="flex justify-center py-10"><LoadingSpinner size="lg" text="Analyzing risk factors..." /></div>}

      {normalizedResult && (
        <>
          <AnalysisResultsPanel
            result={normalizedResult}
            summaryLabel="Risk summary"
            recommendationsLabel="Recommendations"
            note="AI-generated outputs are supportive only and should be reviewed with an endocrinologist or physician."
          />
          <button onClick={handleDownloadPDF} disabled={pdfLoading} className="btn-secondary">
            {pdfLoading ? <LoadingSpinner size="sm" /> : <><Download className="h-4 w-4" /> Download PDF Report</>}
          </button>
        </>
      )}
    </div>
  );
};

export default DiabetesRisk;
