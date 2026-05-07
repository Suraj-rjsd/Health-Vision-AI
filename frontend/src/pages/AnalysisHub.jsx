import { Link } from 'react-router-dom';
import { Activity, ArrowRight, Brain, Droplets, FileText, HeartPulse, ScanLine } from 'lucide-react';
import Card from '../components/Card';

const analysisCards = [
  { title: 'Chest X-ray', description: 'Upload radiology images and review AI-detected thoracic findings.', to: '/xray', icon: ScanLine, accent: 'from-primary-500 to-primary-600' },
  { title: 'MRI / CT', description: 'Support advanced neuro and cross-sectional imaging review.', to: '/mri', icon: Brain, accent: 'from-violet-500 to-primary-500' },
  { title: 'ECG Analysis', description: 'Assess rhythm behavior and arrhythmia patterns from uploaded signals.', to: '/ecg', icon: Activity, accent: 'from-danger to-rose-500' },
  { title: 'Heart Risk', description: 'Predict cardiovascular risk using structured patient indicators.', to: '/heart', icon: HeartPulse, accent: 'from-pink-500 to-danger' },
  { title: 'Blood Test', description: 'Evaluate diabetic or metabolic risk from lab-related input flows.', to: '/diabetes', icon: Droplets, accent: 'from-warning to-orange-500' },
  { title: 'Medical Brief', description: 'Generate concise briefs and executive-ready patient summaries.', to: '/brief', icon: FileText, accent: 'from-teal-400 to-primary-500' },
];

const AnalysisHub = () => {
  return (
    <div className="space-y-6">
      <Card className="p-6 md:p-8">
        <p className="section-title mb-3">Analysis Hub</p>
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <h1 className="text-3xl font-semibold text-slate-900 dark:text-white">Launch specialized healthcare models</h1>
            <p className="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-400">
              Each workflow is styled for a modern AI SaaS experience while preserving your existing analysis logic. Choose a model below to upload, assess, and review results.
            </p>
          </div>
          <Link to="/reports" className="btn-primary">
            Upload from reports
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </Card>

      <div className="dashboard-grid">
        {analysisCards.map((item) => (
          <Link key={item.title} to={item.to}>
            <Card hover className="h-full p-6">
              <div className={`mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${item.accent} text-white shadow-soft-sm`}>
                <item.icon className="h-6 w-6" />
              </div>
              <h2 className="text-xl font-semibold text-slate-900 dark:text-white">{item.title}</h2>
              <p className="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-400">{item.description}</p>
              <div className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary-600 dark:text-primary-300">
                Open workflow
                <ArrowRight className="h-4 w-4" />
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default AnalysisHub;
