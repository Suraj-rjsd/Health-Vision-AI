import { AlertTriangle, CheckCircle2, ClipboardList, Lightbulb, ShieldCheck, TrendingUp } from 'lucide-react';
import Card from './Card';
import RiskBadge from './RiskBadge';
import { deriveRiskFromPrediction, formatConfidence, getRiskColor } from '../utils/helpers';

const RiskCircle = ({ score, tone }) => {
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.max(0, Math.min(100, score)) / 100) * circumference;
  const stroke = tone === 'high' ? '#EF4444' : tone === 'moderate' ? '#F59E0B' : '#22C55E';

  return (
    <div className="relative flex h-44 w-44 items-center justify-center">
      <svg className="-rotate-90" width="176" height="176" viewBox="0 0 176 176">
        <circle cx="88" cy="88" r={radius} stroke="rgba(148,163,184,0.18)" strokeWidth="14" fill="none" />
        <circle
          cx="88"
          cy="88"
          r={radius}
          stroke={stroke}
          strokeWidth="14"
          strokeLinecap="round"
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="absolute text-center">
        <p className={`text-4xl font-bold ${getRiskColor(tone)}`}>{score}</p>
        <p className="text-xs uppercase tracking-[0.2em] text-slate-400 dark:text-slate-500">Risk score</p>
      </div>
    </div>
  );
};

const AnalysisResultsPanel = ({
  result,
  summaryLabel = 'AI summary',
  recommendationsLabel = 'Recommendations',
  note,
}) => {
  if (!result) return null;

  const risk = deriveRiskFromPrediction(result.prediction, result.confidence);
  const findings = [
    result.description,
    ...(result.recommendations || []).slice(0, 3),
  ].filter(Boolean);

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <div className="grid gap-6 lg:grid-cols-[240px,1fr] lg:items-center">
          <div className="flex justify-center">
            <RiskCircle score={risk.score} tone={risk.tone} />
          </div>
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400 dark:text-slate-500">{summaryLabel}</p>
              <RiskBadge level={risk.label} />
            </div>
            <div>
              <h2 className="text-3xl font-semibold text-slate-900 dark:text-white">{result.prediction}</h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400">
                {result.description || 'AI completed the analysis and prepared a structured clinical summary.'}
              </p>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-slate-200/70 bg-white/70 p-4 dark:border-white/10 dark:bg-white/5">
                <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-100">
                  <ShieldCheck className="h-4 w-4 text-primary-500" />
                  Confidence Level
                </div>
                <p className="text-2xl font-semibold text-slate-900 dark:text-white">{formatConfidence(result.confidence)}</p>
              </div>
              <div className="rounded-2xl border border-slate-200/70 bg-white/70 p-4 dark:border-white/10 dark:bg-white/5">
                <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-100">
                  <TrendingUp className="h-4 w-4 text-teal-400" />
                  Risk Review
                </div>
                <p className="text-2xl font-semibold text-slate-900 dark:text-white">{risk.label}</p>
              </div>
            </div>
          </div>
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-6">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary-50 text-primary-500 dark:bg-primary-500/10 dark:text-primary-300">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">Detected Condition</p>
              <p className="text-xs text-slate-400 dark:text-slate-500">Primary AI determination</p>
            </div>
          </div>
          <p className="text-lg font-semibold text-slate-900 dark:text-white">{result.prediction}</p>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{result.description || 'Condition summary unavailable.'}</p>
        </Card>

        <Card className="p-6">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-50 text-warning dark:bg-warning/10">
              <ClipboardList className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">Key Findings</p>
              <p className="text-xs text-slate-400 dark:text-slate-500">Most relevant observations</p>
            </div>
          </div>
          <ul className="space-y-3 text-sm text-slate-600 dark:text-slate-300">
            {findings.length ? findings.map((item, index) => (
              <li key={`${item}-${index}`} className="flex gap-3">
                <span className="mt-2 h-1.5 w-1.5 rounded-full bg-warning" />
                <span>{item}</span>
              </li>
            )) : <li className="text-slate-400 dark:text-slate-500">No key findings available.</li>}
          </ul>
        </Card>

        <Card className="p-6">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-50 text-teal-500 dark:bg-teal-500/10 dark:text-teal-300">
              <Lightbulb className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">{recommendationsLabel}</p>
              <p className="text-xs text-slate-400 dark:text-slate-500">Suggested next actions</p>
            </div>
          </div>
          <ul className="space-y-3 text-sm text-slate-600 dark:text-slate-300">
            {result.recommendations?.length ? result.recommendations.map((item, index) => (
              <li key={`${item}-${index}`} className="flex gap-3">
                <span className="mt-2 h-1.5 w-1.5 rounded-full bg-teal-400" />
                <span>{item}</span>
              </li>
            )) : <li className="text-slate-400 dark:text-slate-500">No recommendations available.</li>}
          </ul>
        </Card>

        <Card className="p-6">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-red-50 text-danger dark:bg-danger/10">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">Confidence Level</p>
              <p className="text-xs text-slate-400 dark:text-slate-500">Model certainty and care note</p>
            </div>
          </div>
          <p className="text-3xl font-semibold text-slate-900 dark:text-white">{formatConfidence(result.confidence)}</p>
          <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">{note || 'AI-generated insights are supportive only and should be reviewed by a qualified clinician.'}</p>
        </Card>
      </div>
    </div>
  );
};

export default AnalysisResultsPanel;
