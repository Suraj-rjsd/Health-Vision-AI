import { useCallback, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { File, FileText, Upload, X } from 'lucide-react';
import toast from 'react-hot-toast';

const UploadBox = ({
  onFileSelect,
  acceptedTypes = '.jpg,.jpeg,.png,.pdf',
  label = 'Upload File',
  maxSize = 10,
}) => {
  const [preview, setPreview] = useState(null);
  const [fileName, setFileName] = useState('');
  const [isDragActive, setIsDragActive] = useState(false);
  const inputRef = useRef(null);

  const processFile = useCallback((file) => {
    if (!file) return;
    const ext = `.${file.name.split('.').pop().toLowerCase()}`;
    const allowed = acceptedTypes.split(',').map((type) => type.trim().toLowerCase());

    if (!allowed.includes(ext)) {
      toast.error('File type not supported');
      return;
    }

    if (file.size > maxSize * 1024 * 1024) {
      toast.error(`File too large. Max: ${maxSize}MB`);
      return;
    }

    setFileName(file.name);
    onFileSelect(file);

    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (event) => setPreview(event.target.result);
      reader.readAsDataURL(file);
    } else {
      setPreview(null);
    }
  }, [acceptedTypes, maxSize, onFileSelect]);

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragActive(false);
    const file = event.dataTransfer.files[0];
    processFile(file);
  };

  const handleChange = (event) => {
    const file = event.target.files[0];
    processFile(file);
  };

  const clearFile = (event) => {
    event.stopPropagation();
    setPreview(null);
    setFileName('');
    onFileSelect(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div
      onClick={() => inputRef.current?.click()}
      onDrop={handleDrop}
      onDragOver={(event) => {
        event.preventDefault();
        setIsDragActive(true);
      }}
      onDragLeave={() => setIsDragActive(false)}
      className={`relative cursor-pointer overflow-hidden rounded-[2rem] border-2 border-dashed p-8 text-center transition-all duration-300 ${
        isDragActive
          ? 'border-primary-400 bg-primary-50/70 dark:bg-primary-500/10'
          : fileName
            ? 'border-success/40 bg-success/5'
            : 'border-slate-200 bg-white/60 hover:border-primary-300 hover:bg-primary-50/40 dark:border-white/10 dark:bg-slate-950/20 dark:hover:bg-primary-500/5'
      }`}
    >
      <div className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-primary-300/70 to-transparent" />
      <input ref={inputRef} type="file" accept={acceptedTypes} onChange={handleChange} className="hidden" />

      {fileName ? (
        <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
          {preview ? (
            <img src={preview} alt="Preview" className="h-24 w-24 rounded-2xl border border-slate-200 object-cover dark:border-white/10" />
          ) : (
            <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-primary-50 text-primary-500 dark:bg-primary-500/10 dark:text-primary-300">
              {acceptedTypes.includes('.pdf') ? <FileText className="h-9 w-9" /> : <File className="h-9 w-9" />}
            </div>
          )}
          <div className="text-center sm:text-left">
            <p className="max-w-[220px] truncate text-sm font-semibold text-slate-800 dark:text-slate-100">{fileName}</p>
            <p className="mt-1 text-xs text-success">Ready for analysis</p>
          </div>
          <button onClick={clearFile} className="rounded-xl p-2 text-slate-400 transition-colors hover:bg-slate-100 dark:hover:bg-white/5">
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <div>
          <motion.div
            animate={isDragActive ? { scale: 1.1, y: -4 } : { scale: 1, y: 0 }}
            className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-[1.75rem] bg-gradient-to-br from-primary-500/10 to-teal-400/15 text-primary-500 dark:text-primary-300"
          >
            <Upload className={`h-7 w-7 ${isDragActive ? 'text-primary-500' : 'text-current'}`} />
          </motion.div>
          <p className="text-base font-semibold text-slate-800 dark:text-slate-100">{label}</p>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Drag and drop or <span className="font-semibold text-primary-500">browse securely</span>
          </p>
          <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">Accepted: {acceptedTypes} • Max {maxSize}MB</p>
        </div>
      )}
    </div>
  );
};

export default UploadBox;
