import React, { useState, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { DisplayLg, HeadlineSm, TitleMd, BodyMd, LabelSm } from '../components/Typography';
import { GlassCard } from '../components/Cards';
import { Button } from '../components/Buttons';
import { scannerService } from '../services/scannerService';
import { UploadCloud, FileImage, RefreshCw, CheckCircle, XCircle, Zap } from 'lucide-react';

type ScanState = 'idle' | 'uploaded' | 'scanning' | 'error';

export const ReceiptScanner: React.FC = () => {
  const [scanState, setScanState] = useState<ScanState>('idle');
  const [fileName, setFileName] = useState('');
  const [isDragOver, setIsDragOver] = useState(false);
  const [progress, setProgress] = useState(0);
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback((file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file (JPG, PNG, etc.)');
      return;
    }
    setFileName(file.name);
    setScanState('uploaded');
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => setIsDragOver(false);

  const handleProcess = async () => {
    setScanState('scanning');
    setProgress(0);
    
    // Simulate progress increments
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 90) { clearInterval(progressInterval); return 90; }
        return prev + Math.random() * 15;
      });
    }, 300);

    try {
      const dummyFile = new File(["receipt"], fileName || "receipt.jpg", { type: "image/jpeg" });
      const result = await scannerService.processReceipt(dummyFile);
      clearInterval(progressInterval);
      setProgress(100);
      
      // Brief pause at 100% then navigate
      setTimeout(() => {
        navigate('/review', { state: { ocrResult: result } });
      }, 400);
    } catch {
      clearInterval(progressInterval);
      setScanState('error');
    }
  };

  const reset = () => {
    setScanState('idle');
    setFileName('');
    setProgress(0);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8 min-h-[80vh] flex flex-col">
      <header>
        <DisplayLg><span className="text-gradient">Scan Document</span></DisplayLg>
        <BodyMd className="mt-2 text-base">Upload a receipt image and our AI will extract merchant details, line items, tax, and totals.</BodyMd>
      </header>

      <div className="flex-1 flex items-center justify-center">
        <AnimatePresence mode="wait">
          {/* IDLE: Drag & Drop Zone */}
          {scanState === 'idle' && (
            <motion.div
              key="idle"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-2xl"
            >
              <div
                className={`relative border-2 border-dashed rounded-3xl min-h-[400px] flex flex-col items-center justify-center p-12 cursor-pointer transition-all duration-300 ${
                  isDragOver 
                    ? 'border-accent bg-accent/5 shadow-glow-lg' 
                    : 'border-border hover:border-accent/40 hover:bg-bg-card'
                }`}
                onClick={() => fileInputRef.current?.click()}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
              >
                {/* Decorative glow */}
                <div className="absolute inset-0 bg-gradient-radial from-accent/5 via-transparent to-transparent rounded-3xl pointer-events-none" />
                
                <UploadCloud size={64} className={`mb-6 transition-colors ${isDragOver ? 'text-accent' : 'text-text-muted'}`} />
                <HeadlineSm className="mb-2">Drag & Drop Receipt</HeadlineSm>
                <BodyMd className="text-center">or <span className="text-accent-glow underline underline-offset-4 font-medium">click to browse</span> from your computer</BodyMd>
                <LabelSm className="mt-4 text-text-muted">Supports JPG, PNG, WEBP • Max 10MB</LabelSm>
                
                <input 
                  type="file" 
                  accept="image/*" 
                  className="hidden" 
                  ref={fileInputRef} 
                  onChange={handleFileChange}
                  id="receipt-upload"
                />
              </div>
            </motion.div>
          )}

          {/* UPLOADED: File ready to process */}
          {scanState === 'uploaded' && (
            <motion.div
              key="uploaded"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="w-full max-w-lg"
            >
              <GlassCard className="text-center space-y-6">
                <div className="mx-auto w-20 h-20 bg-accent-emerald/10 rounded-2xl flex items-center justify-center">
                  <FileImage size={40} className="text-accent-emerald" />
                </div>
                <div>
                  <TitleMd className="text-xl mb-1">Image Ready</TitleMd>
                  <BodyMd>{fileName}</BodyMd>
                </div>
                <div className="flex gap-3 pt-2">
                  <Button variant="ghost" fullWidth onClick={reset}>
                    <XCircle size={16} /> Replace
                  </Button>
                  <Button fullWidth onClick={handleProcess}>
                    <Zap size={16} /> Extract Data
                  </Button>
                </div>
              </GlassCard>
            </motion.div>
          )}

          {/* SCANNING: Processing animation */}
          {scanState === 'scanning' && (
            <motion.div
              key="scanning"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full max-w-lg"
            >
              <GlassCard className="text-center space-y-8 py-12">
                <div className="relative mx-auto w-20 h-20">
                  <div className="absolute inset-0 bg-accent/20 rounded-full animate-ping" />
                  <div className="relative bg-accent/10 rounded-full w-full h-full flex items-center justify-center">
                    <RefreshCw size={32} className="text-accent animate-spin" />
                  </div>
                </div>
                <div>
                  <HeadlineSm className="mb-2">Receipt Intelligence</HeadlineSm>
                  <BodyMd>AI is extracting merchant, items, tax & total...</BodyMd>
                </div>
                {/* Progress bar */}
                <div className="w-full max-w-xs mx-auto">
                  <div className="h-2 w-full bg-bg-elevated rounded-full overflow-hidden">
                    <motion.div 
                      className="h-full bg-accent-gradient rounded-full"
                      animate={{ width: `${progress}%` }}
                      transition={{ duration: 0.3 }}
                    />
                  </div>
                  <p className="text-text-muted text-xs mt-2 font-inter">{Math.round(progress)}% complete</p>
                </div>
              </GlassCard>
            </motion.div>
          )}

          {/* ERROR */}
          {scanState === 'error' && (
            <motion.div
              key="error"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full max-w-lg"
            >
              <GlassCard className="text-center space-y-6 border-accent-rose/20">
                <div className="mx-auto w-20 h-20 bg-accent-rose/10 rounded-2xl flex items-center justify-center">
                  <XCircle size={40} className="text-accent-rose" />
                </div>
                <div>
                  <TitleMd className="text-accent-rose text-xl mb-1">Extraction Failed</TitleMd>
                  <BodyMd>Could not process the receipt. Please try again with a clearer image.</BodyMd>
                </div>
                <Button variant="ghost" onClick={reset}>Try Again</Button>
              </GlassCard>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};
