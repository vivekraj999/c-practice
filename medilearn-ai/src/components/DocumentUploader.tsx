/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { PRESET_REPORTS, PresetReport } from '../data/presets';
import { Upload, FileText, Image, AlertCircle, Sparkles, CheckCircle2 } from 'lucide-react';

interface DocumentUploaderProps {
  onAnalyze: (config: { text: string; imageData: string | null; mimeType: string | null; fileName?: string }) => void;
  isLoading: boolean;
  searchQuery?: string;
}

export const DocumentUploader: React.FC<DocumentUploaderProps> = ({ onAnalyze, isLoading, searchQuery = '' }) => {
  const [text, setText] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageMimeType, setImageMimeType] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>('');
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredPresets = PRESET_REPORTS.filter((preset) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      preset.title.toLowerCase().includes(q) ||
      preset.description.toLowerCase().includes(q) ||
      preset.type.toLowerCase().includes(q) ||
      preset.content.toLowerCase().includes(q)
    );
  });

  const selectPreset = (preset: PresetReport) => {
    setText(preset.content);
    setImagePreview(null);
    setImageMimeType(null);
    setFileName(`Sample: ${preset.title}`);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const processFile = (file: File) => {
    setFileName(file.name);
    
    // Check if it's an image
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const base64 = e.target?.result as string;
        setImagePreview(base64);
        setImageMimeType(file.type);
      };
      reader.readAsDataURL(file);
    } else {
      // It's a text file
      const reader = new FileReader();
      reader.onload = (e) => {
        const fileContent = e.target?.result as string;
        setText(fileContent);
        setImagePreview(null);
        setImageMimeType(null);
      };
      reader.readAsText(file);
    }
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const onDragLeave = () => {
    setIsDragOver(false);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const clearAttachment = () => {
    setImagePreview(null);
    setImageMimeType(null);
    setFileName('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() && !imagePreview) return;
    onAnalyze({
      text,
      imageData: imagePreview,
      mimeType: imageMimeType,
      fileName: fileName || (imagePreview ? 'Scanned Document.png' : 'Entered Medical Text')
    });
  };

  return (
    <div id="document-uploader-section" className="space-y-6">
      {/* Clinician statement disclaimer banner */}
      <div className="bg-[#1a0e05]/90 border border-brand-500/20 rounded-xl p-4 flex gap-3 text-brand-100">
        <AlertCircle className="w-5 h-5 text-brand-500 shrink-0 mt-0.5" />
        <div>
          <h4 className="text-xs font-bold text-white">Important Patient Safety Disclaimer</h4>
          <p className="text-[11px] leading-relaxed text-gray-200 mt-1">
            MediLearn AI is an educational health literacy tool powered by Gemini AI. It simplifies difficult clinical terms, acronyms, and lab values to assist patients in understanding their documents. It is **not** a diagnostic engine and does **not** provide professional medical advice, therapy recommendation, or replace your primary care physician.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Side: File Intake */}
        <div className="lg:col-span-8 space-y-4">
          <form onSubmit={handleSubmit} className="immersive-card rounded-2xl p-5 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <FileText className="w-4 h-4 text-brand-500" />
              Provide Medical Document or Written Diagnosis
            </h3>

            {/* Drag and Drop Zone */}
            <div
              onDragOver={onDragOver}
              onDragLeave={onDragLeave}
              onDrop={onDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all flex flex-col items-center justify-center space-y-2 ${
                isDragOver ? 'border-brand-500 bg-brand-500/10' : 'border-white/10 hover:border-brand-500/30 bg-black/40'
              }`}
            >
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/*,text/plain"
                className="hidden"
              />
              <div className="bg-brand-500/10 p-2.5 rounded-full text-brand-500 border border-brand-500/20">
                <Upload className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-semibold text-white">
                  Drag & Drop file here or <span className="text-brand-500 underline">Browse files</span>
                </p>
                <p className="text-[10px] text-gray-300 mt-1">
                  Supports medical scans as Images (JPEG, PNG) or clinical Reports as Text files (TXT).
                </p>
              </div>
            </div>

            {/* Attachment pill */}
            {fileName && (
              <div className="flex items-center justify-between gap-3 bg-brand-500/10 border border-brand-500/20 p-2 rounded-lg">
                <div className="flex items-center gap-2 overflow-hidden">
                  {imagePreview ? (
                    <Image className="w-4 h-4 text-brand-500 shrink-0" />
                  ) : (
                    <FileText className="w-4 h-4 text-brand-500 shrink-0" />
                  )}
                  <span className="text-xs font-medium text-white truncate">{fileName}</span>
                </div>
                <button
                  type="button"
                  onClick={clearAttachment}
                  className="text-gray-400 hover:text-red-500 text-xs font-bold px-2 py-0.5 rounded hover:bg-white/5"
                >
                  Remove
                </button>
              </div>
            )}

            {/* Input clinical text */}
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">
                Clinical Text (Paste or Type manually)
              </label>
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Paste diagnostic notes, lab ranges, blood chemistry findings, doctor prescriptions, or sig codes here (e.g., 'Metformin 1000mg PO BID AC'...)"
                className="w-full min-h-[160px] max-h-[300px] bg-black/40 border border-white/10 rounded-xl p-3 text-xs focus:outline-none focus:ring-2 focus:ring-brand-500 text-white font-mono leading-relaxed"
              />
            </div>

            {/* Image Thumbnail Preview */}
            {imagePreview && (
              <div className="p-3 bg-white/5 border border-white/10 rounded-lg flex items-center gap-3">
                <img
                  src={imagePreview}
                  alt="Scanned prescription/lab"
                  className="w-14 h-14 object-cover rounded-md border border-white/15 shrink-0"
                />
                <div className="overflow-hidden">
                  <h5 className="text-xs font-semibold text-white">Scanned Document Attached</h5>
                  <p className="text-[10px] text-gray-300 truncate">
                    Gemini will scan the text within this medical card and explain it.
                  </p>
                </div>
              </div>
            )}

            {/* Run Button */}
            <button
              type="submit"
              disabled={isLoading || (!text.trim() && !imagePreview)}
              className="w-full bg-brand-500 hover:bg-brand-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-xs py-3 rounded-xl transition-all shadow-[0_0_15px_rgba(255,95,31,0.15)] flex items-center justify-center gap-2 cursor-pointer"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Analyzing Jargon & Adapting Literacy Explanation...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  Analyze and Explain to Patient Profile
                </>
              )}
            </button>
          </form>
        </div>

        {/* Right Side: Quick Presets */}
        <div className="lg:col-span-4 space-y-4">
          <div className="immersive-card rounded-2xl p-5 space-y-4">
            <div>
              <h3 className="text-sm font-bold text-white">Instant Presets & Examples</h3>
              <p className="text-xs text-gray-300">Test the adaptive tutor capability without writing text yourself</p>
            </div>

            <div className="space-y-3">
              {filteredPresets.length === 0 ? (
                <div className="p-4 bg-white/5 border border-white/5 rounded-xl text-center">
                  <p className="text-[11px] text-gray-400">No matching presets found.</p>
                </div>
              ) : (
                filteredPresets.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => selectPreset(preset)}
                    className="w-full text-left p-3.5 bg-black/30 border border-white/5 hover:border-brand-500/30 hover:shadow-[0_0_10px_rgba(255,95,31,0.08)] rounded-xl transition-all cursor-pointer group"
                  >
                    <div className="flex items-center justify-between gap-1 mb-1.5">
                      <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-brand-500/10 text-brand-300 border border-brand-500/20">
                        {preset.type === 'lab' ? '🔬 Lab Panel' : preset.type === 'prescription' ? '💊 RX Prescription' : '🫀 Diagnostic MRI'}
                      </span>
                      <span className="text-[10px] text-brand-500 font-semibold group-hover:underline">Load Preset</span>
                    </div>
                    <h4 className="text-xs font-bold text-white leading-snug group-hover:text-brand-500 transition-colors">
                      {preset.title}
                    </h4>
                    <p className="text-[10px] text-gray-300 mt-1 leading-normal">
                      {preset.description}
                    </p>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
