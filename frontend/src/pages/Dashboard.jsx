import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Brain,
  Droplets,
  FileScan,
  HeartPulse,
  ScanLine,
  ShieldCheck,
  UploadCloud,
} from 'lucide-react';
import toast from 'react-hot-toast';
import Card from '../components/Card';
import HealthChart from '../components/HealthChart';
import LoadingSpinner from '../components/LoadingSpinner';
import RiskBadge from '../components/RiskBadge';
import { getDashboardSummary } from '../services/analysisService';
import useAuth from '../hooks/useAuth';
import {
  deriveRiskFromPrediction,
  formatAnalysisType,
  formatDateTime,
  getGreeting,
  getRiskLabel,
} from '../utils/helpers';

const serviceCards = [
  { title: 'X-ray Analysis', description: 'Chest imaging review with anomaly detection and AI-supported findings.', icon: ScanLine, to: '/xray', color: 'from-primary-500 to-primary-600' },
  { title: 'MRI/CT Report Analysis', description: 'Advanced imaging insights for radiology-grade workflows.', icon: Brain, to: '/mri', color: 'from-violet-500 to-primary-500' },
  { title: 'ECG Analysis', description: 'Detect rhythm irregularities and arrhythmia patterns in seconds.', icon: Activity, to: '/ecg', color: 'from-danger to-rose-500' },
  { title: 'Blood Test Analysis', description: 'Monitor diabetic and metabolic risk trends from structured inputs.', icon: Droplets, to: '/diabetes', color: 'from-warning to-orange-500' },
  { title: 'Prescription OCR', description: 'Digitize handwritten or scanned prescriptions for rapid review.', icon: FileScan, to: '/reports', color: 'from-teal-400 to-primary-500' },
  { title: 'Overall Risk Score', description: 'Surface a fast clinical risk overview across your recent analyses.', icon: ShieldCheck, to: '/history', color: 'from-success to-teal-400' },
];

const Dashboard = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const summary = await getDashboardSummary();
        setData(summary);
      } catch {
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const latestRisk = useMemo(() => {
    if (data?.latestHeart?.riskLevel) return data.latestHeart.riskLevel;
    if (data?.latestDiabetes?.riskLevel) return data.latestDiabetes.riskLevel;
    if (data?.latestECG?.prediction) return deriveRiskFromPrediction(data.latestECG.prediction, data.latestECG.confidence).label;
    return 'Normal';
  }, [data]);

  const chartData = useMemo(() => {
    const series = [];
    if (data?.heartTrend?.length || data?.diabetesTrend?.length) {
      const maxLength = Math.max(data.heartTrend?.length || 0, data.diabetesTrend?.length || 0);
      for (let index = 0; index < maxLength; index += 1) {
        const heart = data.heartTrend?.[index];
        const diabetes = data.diabetesTrend?.[index];
        series.push({
          date: heart?.createdAt || diabetes?.createdAt || new Date().toISOString(),
          heartRisk: heart?.result?.riskPercentage ?? null,
          diabetesRisk: diabetes?.result?.riskPercentage ?? null,
        });
      }
    }
    return series;
  }, [data]);

  if (loading) {
    return <div className="flex min-h-[60vh] items-center justify-center"><LoadingSpinner size="lg" text="Loading dashboard..." /></div>;
  }

  return (
    <div className="space-y-6">
      <Card className="overflow-hidden p-0">
        <div className="grid gap-6 lg:grid-cols-[1.3fr,0.9fr]">
          <div className="p-6 md:p-8">
            <p className="section-title mb-3">{getGreeting()}</p>
            <h1 className="text-3xl font-semibold text-slate-900 dark:text-white">Welcome back, {user?.name?.split(' ')[0]}</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400">
              Your AI healthcare workspace is ready. Monitor report activity, launch new analyses, and keep an eye on risk changes from one unified dashboard.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/reports" className="btn-primary">
                <UploadCloud className="h-4 w-4" />
                Upload report
              </Link>
              <Link to="/analysis" className="btn-secondary">
                View analysis hub
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="bg-gradient-to-br from-primary-500 to-teal-400 p-6 text-white md:p-8">
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-white/70">Live overview</p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="rounded-3xl bg-white/10 p-4 backdrop-blur-sm">
                <p className="text-sm text-white/70">Overall risk</p>
                <p className="mt-2 text-3xl font-semibold">{getRiskLabel(latestRisk)}</p>
              </div>
              <div className="rounded-3xl bg-white/10 p-4 backdrop-blur-sm">
                <p className="text-sm text-white/70">Analyses completed</p>
                <p className="mt-2 text-3xl font-semibold">{data?.totalAnalyses || 0}</p>
              </div>
              <div className="rounded-3xl bg-white/10 p-4 backdrop-blur-sm sm:col-span-2">
                <p className="text-sm text-white/70">Latest update</p>
                <p className="mt-2 text-lg font-semibold">{data?.recentAnalyses?.[0]?.createdAt ? formatDateTime(data.recentAnalyses[0].createdAt) : 'No analysis yet'}</p>
              </div>
            </div>
          </div>
        </div>
      </Card>

      <div className="dashboard-grid">
        {serviceCards.map((card) => (
          <Link key={card.title} to={card.to}>
            <Card hover className="h-full rounded-2xl p-6 shadow-md hover:scale-105 hover:shadow-xl">
              <div className={`mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${card.color} text-white shadow-soft-sm`}>
                <card.icon className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{card.title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">{card.description}</p>
            </Card>
          </Link>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.35fr,0.9fr]">
        <Card className="p-6">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <p className="section-title mb-2">Trends</p>
              <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Longitudinal risk tracking</h2>
            </div>
            <RiskBadge level={latestRisk} />
          </div>
          <HealthChart data={chartData} />
        </Card>

        <Card className="p-6">
          <div className="mb-6">
            <p className="section-title mb-2">Activity</p>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Recent AI outputs</h2>
          </div>
          <div className="space-y-3">
            {data?.recentAnalyses?.length ? data.recentAnalyses.map((item, index) => {
              const risk = item.result?.riskLevel || deriveRiskFromPrediction(item.result?.prediction, item.result?.confidence).label;
              return (
                <div key={`${item.createdAt}-${index}`} className="rounded-2xl border border-slate-200/70 bg-white/70 p-4 dark:border-white/10 dark:bg-white/5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">{formatAnalysisType(item.type)}</p>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{item.result?.prediction || item.result?.riskLevel || 'Completed'}</p>
                    </div>
                    <RiskBadge level={risk} />
                  </div>
                  <p className="mt-3 text-xs text-slate-400 dark:text-slate-500">{formatDateTime(item.createdAt)}</p>
                </div>
              );
            }) : (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-white/50 p-8 text-center text-sm text-slate-400 dark:border-white/10 dark:bg-white/5 dark:text-slate-500">
                No recent analyses yet. Upload a report to populate this feed.
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
