
import React, { useState, useRef } from 'react';
import { Calculation } from '../types';
import { solveWithAI } from '../services/geminiService';

interface AISolverProps {
  onCalculationComplete: (calc: Calculation) => void;
  onShowHistory: () => void;
}

const AISolver: React.FC<AISolverProps> = ({ onCalculationComplete, onShowHistory }) => {
  const [prompt, setPrompt] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const startCamera = async () => {
    try {
      setIsCameraActive(true);
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      setError("Unable to access camera. Please check permissions.");
      setIsCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(video, 0, 0);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
      setImage(dataUrl);
      stopCamera();
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSolve = async () => {
    if (!prompt && !image) {
      setError("Please provide a text query or an image of the problem.");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const finalPrompt = prompt || "Solve the mathematical problem in this image.";
      const result = await solveWithAI(finalPrompt, image || undefined);
      
      onCalculationComplete({
        id: Math.random().toString(36).substr(2, 9),
        expression: prompt || "Image-based calculation",
        result: result.result,
        explanation: result.explanation,
        timestamp: Date.now(),
        type: 'ai'
      });
      
      setPrompt('');
      setImage(null);
    } catch (err: any) {
      setError(err.message || "Failed to solve with AI. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl relative overflow-hidden h-[600px] flex flex-col">
      <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-emerald-600/10 blur-[100px] rounded-full"></div>

      <div className="mb-6 flex items-start justify-between">
        <div>
          <h3 className="text-lg font-bold text-emerald-400 mb-1 flex items-center gap-2">
            <i className="fas fa-brain"></i>
            AI Reasoning Engine
          </h3>
          <p className="text-sm text-slate-500">Solve equations from text or photos.</p>
        </div>
        <button 
          onClick={onShowHistory}
          className="text-slate-500 hover:text-emerald-400 transition-all flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest bg-slate-950/80 px-3 py-1.5 rounded-xl border border-slate-800 shadow-md"
          title="View History"
        >
          <i className="fas fa-history text-emerald-400"></i>
          History
        </button>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto pr-1">
        <div className="space-y-3">
          <textarea 
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Type your problem here..."
            className="w-full h-32 bg-slate-950 border border-slate-800 rounded-2xl p-4 text-sm font-medium focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/50 outline-none transition-all resize-none placeholder:text-slate-600"
          />
          
          <div className="flex gap-2">
             <button 
              onClick={() => isCameraActive ? capturePhoto() : startCamera()}
              className="flex-1 h-12 rounded-xl bg-slate-800 border border-slate-700 hover:bg-slate-700 transition-all flex items-center justify-center gap-2 text-sm font-semibold"
            >
              <i className={`fas ${isCameraActive ? 'fa-camera' : 'fa-camera-rotate'} text-emerald-400`}></i>
              {isCameraActive ? 'Capture' : 'Camera'}
            </button>
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="flex-1 h-12 rounded-xl bg-slate-800 border border-slate-700 hover:bg-slate-700 transition-all flex items-center justify-center gap-2 text-sm font-semibold"
            >
              <i className="fas fa-upload text-emerald-400"></i>
              Upload
            </button>
          </div>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileUpload} 
            className="hidden" 
            accept="image/*" 
          />
        </div>

        {isCameraActive && (
          <div className="relative rounded-2xl overflow-hidden border-2 border-emerald-500/30 bg-black aspect-video">
            <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
            <button 
              onClick={stopCamera}
              className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/80"
            >
              <i className="fas fa-times"></i>
            </button>
          </div>
        )}

        {image && !isCameraActive && (
          <div className="relative rounded-2xl overflow-hidden border border-slate-700 bg-slate-950 p-2">
            <img src={image} alt="Preview" className="w-full h-40 object-contain rounded-lg" />
            <button 
              onClick={() => setImage(null)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-red-500/80 text-white flex items-center justify-center hover:bg-red-500 shadow-lg"
            >
              <i className="fas fa-trash-alt text-xs"></i>
            </button>
          </div>
        )}

        {error && (
          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-2">
            <i className="fas fa-exclamation-circle"></i>
            {error}
          </div>
        )}
      </div>

      <canvas ref={canvasRef} className="hidden" />

      <div className="mt-4">
        <button 
          onClick={handleSolve}
          disabled={loading || (!prompt && !image)}
          className={`w-full h-14 rounded-2xl font-bold transition-all flex items-center justify-center gap-3 shadow-xl ${
            loading || (!prompt && !image)
            ? 'bg-slate-800 text-slate-600 cursor-not-allowed'
            : 'bg-emerald-600 text-white hover:bg-emerald-500 shadow-emerald-500/20 active:scale-[0.98]'
          }`}
        >
          {loading ? (
            <>
              <i className="fas fa-circle-notch animate-spin"></i>
              Thinking...
            </>
          ) : (
            <>
              <i className="fas fa-bolt"></i>
              Solve with AI
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default AISolver;
