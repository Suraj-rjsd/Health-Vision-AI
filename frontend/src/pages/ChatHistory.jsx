import { useEffect, useMemo, useState } from 'react';
import { FileClock, Eye } from 'lucide-react';
import toast from 'react-hot-toast';
import Card from '../components/Card';
import RiskBadge from '../components/RiskBadge';
import Table from '../components/Table';
import { getAnalyses } from '../services/analysisService';
import { getReports } from '../services/reportService';
import {
  deriveRiskFromPrediction,
  formatAnalysisType,
  formatDateTime,
  getStatusTone,
  truncateText,
} from '../utils/helpers';

const History = () => {
  const [rows, setRows] = useState([]);
  const [selectedRow, setSelectedRow] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const [analysesResponse, reportsResponse] = await Promise.all([
          getAnalyses().catch(() => ({ analyses: [] })),
          getReports().catch(() => ({ reports: [] })),
        ]);

        const analysisRows = (analysesResponse.analyses || []).map((item, index) => ({
          id: item._id || `analysis-${index}`,
          date: item.createdAt,
          reportType: formatAnalysisType(item.type),
          riskLevel: item.result?.riskLevel || deriveRiskFromPrediction(item.result?.prediction, item.result?.confidence).label,
          status: 'Completed',
          details: item.result?.description || item.result?.prediction || 'Analysis completed.',
        }));

        const reportRows = (reportsResponse.reports || []).map((item, index) => ({
          id: item._id || `report-${index}`,
          date: item.uploadedAt,
          reportType: item.description || 'Uploaded medical report',
          riskLevel: item.aiAnalysis?.prediction ? deriveRiskFromPrediction(item.aiAnalysis.prediction, item.aiAnalysis.confidence).label : 'Moderate',
          status: item.aiAnalysis ? 'Analyzed' : 'Pending review',
          details: item.aiAnalysis?.description || item.fileName || 'Uploaded report awaiting review.',
        }));

        const combined = [...analysisRows, ...reportRows].sort((a, b) => new Date(b.date) - new Date(a.date));
        setRows(combined);
      } catch {
        toast.error('Failed to load history');
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  const columns = useMemo(() => [
    {
      key: 'date',
      label: 'Date',
      render: (row) => <span className="text-sm text-slate-600 dark:text-slate-300">{formatDateTime(row.date)}</span>,
    },
    {
      key: 'reportType',
      label: 'Report Type',
      render: (row) => (
        <div>
          <p className="font-semibold text-slate-900 dark:text-white">{row.reportType}</p>
          <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">{truncateText(row.details, 56)}</p>
        </div>
      ),
    },
    {
      key: 'riskLevel',
      label: 'Risk Level',
      render: (row) => <RiskBadge level={row.riskLevel} />,
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getStatusTone(row.status)}`}>{row.status}</span>,
    },
    {
      key: 'view',
      label: 'View',
      render: (row) => (
        <button onClick={() => setSelectedRow(row)} className="btn-secondary !px-3 !py-2 !text-xs">
          <Eye className="h-3.5 w-3.5" />
          View
        </button>
      ),
    },
  ], []);

  return (
    <div className="space-y-6">
      <Card className="p-6 md:p-8">
        <p className="section-title mb-3">History</p>
        <h1 className="text-3xl font-semibold text-slate-900 dark:text-white">Report and analysis timeline</h1>
        <p className="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-400">
          Review uploads, completed AI analyses, and outcome status in a clean healthcare operations table.
        </p>
      </Card>

      <Card className="p-0">
        {loading ? (
          <div className="flex min-h-[280px] items-center justify-center">
            <div className="text-center text-sm text-slate-400 dark:text-slate-500">Loading history...</div>
          </div>
        ) : (
          <Table
            columns={columns}
            data={rows}
            emptyState={
              <div className="flex min-h-[280px] flex-col items-center justify-center gap-3 text-center">
                <FileClock className="h-12 w-12 text-slate-300 dark:text-slate-600" />
                <p className="text-sm text-slate-500 dark:text-slate-400">No history yet. Upload a report to start building your timeline.</p>
              </div>
            }
          />
        )}
      </Card>

      {selectedRow && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm" onClick={() => setSelectedRow(null)}>
          <div className="glass-card w-full max-w-xl p-6" onClick={(event) => event.stopPropagation()}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="section-title mb-2">Details</p>
                <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">{selectedRow.reportType}</h2>
              </div>
              <RiskBadge level={selectedRow.riskLevel} />
            </div>
            <p className="mt-4 text-sm leading-6 text-slate-600 dark:text-slate-300">{selectedRow.details}</p>
            <div className="mt-6 flex items-center justify-between">
              <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getStatusTone(selectedRow.status)}`}>{selectedRow.status}</span>
              <button onClick={() => setSelectedRow(null)} className="btn-secondary !px-4 !py-2">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default History;
