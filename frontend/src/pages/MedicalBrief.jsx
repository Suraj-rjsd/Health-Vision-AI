import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { BarChart3, Download, FileUp, MessageCircle, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import Card from '../components/Card';
import LoadingSpinner from '../components/LoadingSpinner';
import ResultCard from '../components/ResultCard';
import { downloadPDF, generateBrief, getBriefs, getDataSummary } from '../services/reportService';
import { downloadBase64PDF, formatDateTime, getApiErrorMessage } from '../utils/helpers';

const MedicalBrief = () => {
  const [briefs, setBriefs] = useState([]);
  const [currentBrief, setCurrentBrief] = useState(null);
  const [dataSummary, setDataSummary] = useState({ chatCount: 0, analysisCount: 0, reportCount: 0 });
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [briefResponse, summaryResponse] = await Promise.all([getBriefs(), getDataSummary()]);
        setBriefs(briefResponse.briefs || []);
        setDataSummary(summaryResponse);
      } catch {
        toast.error('Failed to load data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const data = await generateBrief();
      setCurrentBrief(data.brief);
      setBriefs((prev) => [data.brief, ...prev]);
      toast.success('Health brief generated!');
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to generate brief.'));
    } finally {
      setGenerating(false);
    }
  };

  const handleDownloadPDF = async () => {
    setPdfLoading(true);
    try {
      const data = await downloadPDF({
        analysis_type: 'Medical History Brief',
        description: currentBrief?.summaryText || '',
      });
      downloadBase64PDF(data.pdf_base64, `Health_Brief_${Date.now()}.pdf`);
      toast.success('Brief downloaded!');
    } catch {
      toast.error('PDF download failed');
    } finally {
      setPdfLoading(false);
    }
  };

  const formatBriefText = (text) => {
    if (!text) return '';
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/^## (.*)/gm, '<h3 class="text-lg font-semibold text-slate-900 dark:text-white mt-4 mb-2">$1</h3>')
      .replace(/^# (.*)/gm, '<h2 class="text-xl font-bold text-slate-900 dark:text-white mt-4 mb-2">$1</h2>')
      .replace(/^- (.*)/gm, '<li class="text-sm text-slate-600 dark:text-slate-300 ml-4">$1</li>')
      .replace(/^(\d+)\. (.*)/gm, '<li class="text-sm text-slate-600 dark:text-slate-300 ml-4">$1. $2</li>')
      .replace(/\n/g, '<br />');
  };

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <LoadingSpinner size="lg" text="Loading..." />
      </div>
    );
  }

  const statItems = [
    {
      icon: MessageCircle,
      iconClassName: 'text-emerald-500 dark:text-emerald-300',
      surfaceClassName: 'bg-emerald-50 dark:bg-emerald-500/10',
      value: dataSummary.chatCount,
      label: 'Conversations',
    },
    {
      icon: BarChart3,
      iconClassName: 'text-primary-500 dark:text-primary-300',
      surfaceClassName: 'bg-primary-50 dark:bg-primary-500/10',
      value: dataSummary.analysisCount,
      label: 'Analyses',
    },
    {
      icon: FileUp,
      iconClassName: 'text-amber-500 dark:text-amber-300',
      surfaceClassName: 'bg-amber-50 dark:bg-amber-500/10',
      value: dataSummary.reportCount,
      label: 'Reports',
    },
  ];

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-4 lg:p-6">
      <Card className="p-6 md:p-8">
        <p className="section-title mb-3">Medical Brief</p>
        <h1 className="text-3xl font-semibold text-slate-900 dark:text-white">AI medical history brief</h1>
        <p className="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-400">
          Generate a concise summary from your conversations, analyses, and uploaded reports in the same polished dashboard style as the rest of the product.
        </p>
      </Card>

      <div className="glass-card p-6">
        <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          {statItems.map((item, index) => (
            <div key={index} className={`rounded-2xl border border-slate-200/70 p-4 text-center dark:border-white/10 ${item.surfaceClassName}`}>
              <item.icon className={`mx-auto mb-1 h-6 w-6 ${item.iconClassName}`} />
              <p className="text-lg font-bold text-slate-800 dark:text-white">{item.value}</p>
              <p className="text-xs text-slate-400 dark:text-slate-500">{item.label}</p>
            </div>
          ))}
        </div>

        <button onClick={handleGenerate} disabled={generating} className="btn-primary w-full !py-4 text-base">
          {generating ? <LoadingSpinner size="sm" /> : <><Sparkles className="h-5 w-5" /> Generate My Health Brief</>}
        </button>
        {generating && <p className="mt-3 animate-pulse text-center text-sm text-slate-400 dark:text-slate-500">AI is analyzing your health history...</p>}
      </div>

      {currentBrief && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
          <ResultCard title="Your Health Brief">
            <div className="prose max-w-none text-sm leading-relaxed text-slate-600 dark:text-slate-300" dangerouslySetInnerHTML={{ __html: formatBriefText(currentBrief.summaryText) }} />
          </ResultCard>
          <button onClick={handleDownloadPDF} disabled={pdfLoading} className="btn-secondary">
            {pdfLoading ? <LoadingSpinner size="sm" /> : <><Download className="h-4 w-4" /> Download as PDF</>}
          </button>
        </motion.div>
      )}

      {briefs.length > 0 && (
        <div>
          <h2 className="mb-4 text-lg font-semibold text-slate-800 dark:text-white">Previous Briefs</h2>
          <div className="space-y-3">
            {briefs.map((brief, index) => (
              <motion.div
                key={brief._id || index}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="glass-card-hover cursor-pointer p-4"
                onClick={() => setCurrentBrief(brief)}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-200">Health Brief</p>
                    <p className="text-xs text-slate-400 dark:text-slate-500">{formatDateTime(brief.generatedAt)}</p>
                  </div>
                  <div className="flex gap-2 text-xs text-slate-400 dark:text-slate-500">
                    <span>{brief.dataUsed?.chatCount || 0} chats</span>
                    <span>|</span>
                    <span>{brief.dataUsed?.analysisCount || 0} analyses</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default MedicalBrief;
