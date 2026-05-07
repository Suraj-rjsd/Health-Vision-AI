export const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export const formatDateTime = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const formatTime = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
};

export const getInitials = (name) => {
  if (!name) return '?';
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

export const getInitialColor = (name) => {
  const colors = [
    'bg-primary-500', 'bg-teal-500', 'bg-emerald-500',
    'bg-amber-500', 'bg-rose-500', 'bg-cyan-500',
    'bg-indigo-500', 'bg-pink-500',
  ];
  if (!name) return colors[0];
  const index = name.charCodeAt(0) % colors.length;
  return colors[index];
};

export const normalizeRiskLevel = (level) => {
  const value = level?.toLowerCase();

  if (!value) return 'normal';
  if (value.includes('low') || value.includes('normal')) return 'normal';
  if (value.includes('moderate') || value.includes('medium')) return 'moderate';
  if (value.includes('high')) return 'high';

  return 'normal';
};

export const getRiskColor = (level) => {
  switch (normalizeRiskLevel(level)) {
    case 'normal':
      return 'text-success';
    case 'moderate':
      return 'text-warning';
    case 'high':
      return 'text-danger';
    default:
      return 'text-slate-400';
  }
};

export const getRiskBadgeClass = (level) => {
  switch (normalizeRiskLevel(level)) {
    case 'normal':
      return 'bg-success/10 text-success border border-success/20';
    case 'moderate':
      return 'bg-warning/10 text-warning border border-warning/20';
    case 'high':
      return 'bg-danger/10 text-danger border border-danger/20';
    default:
      return 'bg-slate-100 text-slate-500 border border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700';
  }
};

export const getRiskLabel = (level) => {
  switch (normalizeRiskLevel(level)) {
    case 'normal':
      return 'Normal';
    case 'moderate':
      return 'Moderate';
    case 'high':
      return 'High Risk';
    default:
      return 'Unknown';
  }
};

export const deriveRiskFromPrediction = (prediction, confidence = 0.75) => {
  const value = prediction?.toLowerCase() || '';

  if (
    value.includes('normal') ||
    value.includes('no tumor') ||
    value.includes('negative') ||
    value.includes('healthy')
  ) {
    return {
      label: 'Normal',
      tone: 'normal',
      score: Math.max(10, Math.round((1 - confidence) * 35)),
    };
  }

  if (confidence >= 0.82) {
    return {
      label: 'High Risk',
      tone: 'high',
      score: Math.min(96, Math.round(confidence * 100)),
    };
  }

  return {
    label: 'Moderate',
    tone: 'moderate',
    score: Math.max(40, Math.round(confidence * 100)),
  };
};

export const formatAnalysisType = (type = '') => {
  const value = type.toLowerCase();

  switch (value) {
    case 'ecg':
      return 'ECG Analysis';
    case 'xray':
      return 'X-ray Analysis';
    case 'mri':
      return 'MRI/CT Analysis';
    case 'heart':
      return 'Cardiac Risk';
    case 'diabetes':
      return 'Blood Test Analysis';
    case 'document':
      return 'Prescription OCR';
    default:
      return type || 'Medical Analysis';
  }
};

export const getStatusTone = (status = '') => {
  const value = status.toLowerCase();
  if (value.includes('complete') || value.includes('analy') || value.includes('ready')) {
    return 'bg-success/10 text-success border border-success/20';
  }
  if (value.includes('pending') || value.includes('process') || value.includes('upload')) {
    return 'bg-warning/10 text-warning border border-warning/20';
  }
  return 'bg-slate-100 text-slate-500 border border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700';
};

export const formatConfidence = (value) => {
  if (value === null || value === undefined || Number.isNaN(value)) return 'N/A';
  return `${Math.round(value * 100)}%`;
};

export const getAnalysisIcon = (type) => {
  switch (type) {
    case 'ecg': return 'Heart Pulse';
    case 'xray': return 'X-ray';
    case 'mri': return 'MRI';
    case 'heart': return 'Cardiac Risk';
    case 'diabetes': return 'Blood Test';
    default: return 'Analysis';
  }
};

export const getAnalysisLabel = (type) => {
  switch (type) {
    case 'ecg': return 'ECG Analysis';
    case 'xray': return 'X-Ray Analysis';
    case 'mri': return 'MRI Analysis';
    case 'heart': return 'Heart Risk';
    case 'diabetes': return 'Diabetes Risk';
    case 'document': return 'Document Analysis';
    default: return 'Analysis';
  }
};

export const downloadBase64PDF = (base64String, filename = 'report.pdf') => {
  try {
    const byteCharacters = atob(base64String);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  } catch (error) {
    console.error('Error downloading PDF:', error);
  }
};

export const truncateText = (text, maxLength = 100) => {
  if (!text) return '';
  return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
};

export const generateSessionId = () => {
  return 'session_' + Date.now() + '_' + Math.random().toString(36).substring(2, 11);
};

export const getApiErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }

  if (error?.code === 'ECONNABORTED') {
    return 'The request timed out. Please try again.';
  }

  if (!error?.response) {
    return 'Unable to reach the server. Make sure the backend services are running.';
  }

  return fallback;
};
