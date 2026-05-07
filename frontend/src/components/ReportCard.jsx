import { motion } from 'framer-motion';
import { Activity, Download, FileText, Image as ImageIcon, Trash2 } from 'lucide-react';
import { formatDateTime } from '../utils/helpers';

const ReportCard = ({ report, onDelete, onViewAnalysis, onDownloadOriginal }) => {
  const hasAnalysis = !!report.aiAnalysis;

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card-hover relative flex flex-col p-5">
      {hasAnalysis && (
        <span className="absolute right-4 top-4 rounded-full bg-primary-500/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-primary-600 dark:text-primary-300">AI ready</span>
      )}
      <div className="flex flex-1 items-start gap-3">
        <div className="mt-1 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-600 dark:bg-white/5 dark:text-slate-300">
          {report.fileType?.includes('pdf') ? <FileText className="h-5 w-5" /> : <ImageIcon className="h-5 w-5" />}
        </div>
        <div className="min-w-0 flex-1">
          <h4 className="mb-1 truncate text-sm font-semibold text-slate-900 dark:text-white">{report.fileName}</h4>
          {report.description && <p className="mt-0.5 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">{report.description}</p>}
          <p className="mt-3 flex items-center gap-1.5 text-[11px] font-medium text-slate-400 dark:text-slate-500">{formatDateTime(report.uploadedAt)}</p>

          {hasAnalysis && (
            <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-primary-100 bg-primary-50/80 px-3 py-1 dark:border-primary-500/20 dark:bg-primary-500/10">
              <span className={`h-1.5 w-1.5 rounded-full ${report.aiAnalysis.prediction.toLowerCase().includes('normal') ? 'bg-success' : 'bg-danger'}`} />
              <span className="max-w-[150px] truncate text-[11px] font-medium text-slate-700 dark:text-slate-200">{report.aiAnalysis.prediction}</span>
            </div>
          )}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-200/70 pt-4 dark:border-white/10">
        {hasAnalysis ? (
          <button onClick={() => onViewAnalysis(report)} className="btn-secondary min-w-[120px] flex-1 !py-2 !text-xs">
            <Activity className="h-3.5 w-3.5" /> View Analysis
          </button>
        ) : (
          <button onClick={() => onViewAnalysis(report)} className="btn-secondary min-w-[120px] flex-1 !py-2 !text-xs">Analyze</button>
        )}

        <button onClick={() => onDownloadOriginal(report.fileUrl)} className="btn-secondary min-w-[120px] flex-1 !py-2 !text-xs">
          <Download className="h-3.5 w-3.5" /> Original
        </button>

        {onDelete && (
          <button onClick={() => onDelete(report._id)} className="ml-auto flex items-center justify-center rounded-2xl p-2 text-slate-300 transition-colors hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-500/10">
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </motion.div>
  );
};

export default ReportCard;
