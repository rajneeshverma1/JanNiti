"use client";

import { useState, useRef } from 'react';
import { Mic, Send, Image as ImageIcon, MapPin, CheckCircle2, AlertCircle, Loader2, Play } from 'lucide-react';
import Link from 'next/link';

export default function SubmitRequest() {
  const [text, setText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [aiResult, setAiResult] = useState<{ category: string; severity: string } | null>(null);
  
  // Hardware States
  const [isRecording, setIsRecording] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [location, setLocation] = useState<{lat: number, lng: number} | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const recognitionRef = useRef<any>(null);

  // 1. Voice Recording (Web Speech API)
  const handleMicrophoneClick = () => {
    // @ts-ignore - SpeechRecognition is not fully typed in standard TS
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Your browser does not support voice input. Chrome or Safari is recommended.");
      return;
    }

    if (isRecording) {
      if (recognitionRef.current) recognitionRef.current.stop();
      setIsRecording(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;
    
    recognition.lang = 'hi-IN'; 
    recognition.continuous = false; 
    recognition.interimResults = false; 

    recognition.onstart = () => setIsRecording(true);
    
    recognition.onerror = (event: any) => {
      if (event.error !== 'aborted') {
        console.warn("Microphone status: ", event.error);
      }
      setIsRecording(false);
    };

    recognition.onend = () => {
      setIsRecording(false);
    };
    
    recognition.onresult = (event: any) => {
      const transcriptChunk = event.results[0][0].transcript;
      if (transcriptChunk) {
        setText((prev) => prev + (prev.endsWith(' ') || prev === '' ? '' : ' ') + transcriptChunk + ' ');
      }
    };

    try {
      recognition.start();
    } catch (e) {
      console.warn("Already started");
    }
  };

  // 2. Image Upload (Base64)
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setImageFile(e.target.files[0]);
    }
  };

  // 3. Geolocation (Drop Pin)
  const handleDropPin = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude
        });
      },
      () => alert("Unable to retrieve your location.")
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      let imageBase64 = null;
      if (imageFile) {
        const reader = new FileReader();
        imageBase64 = await new Promise((resolve) => {
          reader.onload = () => resolve(reader.result);
          reader.readAsDataURL(imageFile);
        });
      }

      const response = await fetch('/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          imageBase64,
          lat: location?.lat,
          lng: location?.lng
        })
      });

      if (!response.ok) throw new Error('Failed to submit');
      const data = await response.json();
      
      if (data.success) {
        setAiResult({
          category: data.aiAnalysis.category,
          severity: data.aiAnalysis.severity
        });
      }
      
      setIsSubmitted(true);
    } catch (error) {
      console.error(error);
      alert("Failed to submit. Please verify the development server is active.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitted) {
    return (
      <div className="max-w-md mx-auto mt-16 p-8 bg-white border border-zinc-200 rounded-2xl shadow-md text-center space-y-6 animate-in fade-in duration-500">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 border border-emerald-200">
          <CheckCircle2 className="w-10 h-10 text-emerald-600 animate-bounce" />
        </div>
        
        <div className="space-y-2">
          <h2 className="text-2xl font-black text-zinc-950 tracking-tight">Request Logged</h2>
          <p className="text-zinc-550 text-xs leading-relaxed max-w-sm mx-auto">
            Your grievance has been successfully submitted and stored in the database. The AI Engine has automatically parsed and categorized the item.
          </p>
        </div>

        {aiResult && (
          <div className="p-4 bg-zinc-50 border border-zinc-200 rounded-xl space-y-2.5 text-left text-xs font-bold text-zinc-700">
            <span className="text-[10px] text-zinc-400 uppercase tracking-wide">AI Classification Results</span>
            <div className="flex justify-between items-center border-t border-zinc-200/50 pt-2">
              <span>Category Sector:</span>
              <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 border border-indigo-100 rounded">{aiResult.category}</span>
            </div>
            <div className="flex justify-between items-center">
              <span>Calculated Severity:</span>
              <span className={`px-2 py-0.5 rounded border ${
                aiResult.severity === 'Critical' ? 'bg-red-50 text-red-700 border-red-200' : 'bg-orange-50 text-orange-700 border-orange-200'
              }`}>{aiResult.severity}</span>
            </div>
          </div>
        )}

        <Link 
          href="/" 
          className="block w-full py-3 px-4 bg-zinc-950 hover:bg-zinc-800 text-white rounded-xl text-xs font-bold transition-all shadow"
        >
          Return to Command Center
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-zinc-900 text-white rounded-full text-[10px] font-bold uppercase tracking-wider">
          <MapPin className="w-3 h-3 text-indigo-400" />
          <span>Constituency Grievance Ingestion</span>
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900">Citizen Representation Portal</h1>
        <p className="text-zinc-500 text-xs max-w-md mx-auto">
          Submit local suggestions or complaints. Use voice dictation, attach photos, and pin your location to assist MP resource allocation.
        </p>
      </div>

      <div className="bg-white p-6 md:p-8 rounded-2xl border border-zinc-200 shadow-sm">
        <form onSubmit={handleSubmit} className="space-y-6">
          
          <div className="space-y-2">
            <label className="text-xs font-bold text-zinc-700 uppercase tracking-wide">Describe the issue (Hindi or English)</label>
            <div className="relative flex flex-col gap-2">
              <textarea 
                value={text}
                onChange={(e) => setText(e.target.value)}
                className={`w-full min-h-[140px] p-4 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-950 focus:border-transparent outline-none transition-all resize-y text-sm leading-relaxed ${
                  isRecording ? 'border-red-400 ring-2 ring-red-100 bg-red-50/20' : ''
                }`}
                placeholder="Examples:&#10;• 'Hamare gaon ki sadak toot gayi hai'&#10;• 'School mein toilet aur drinking water ki kami hai'&#10;• 'Drinking water supply has been broken for 3 days'"
                required={!imageFile}
              />
              
              {/* Pulsating Micro-Waveform during Speech Recording */}
              <button 
                type="button"
                onClick={handleMicrophoneClick}
                className={`absolute bottom-4 right-4 p-3 border shadow-sm rounded-full transition-all ${
                  isRecording 
                    ? 'bg-red-500 text-white animate-pulse border-red-600 shadow-md shadow-red-200' 
                    : 'bg-white text-zinc-600 hover:text-black hover:border-black border-zinc-200'
                }`}
                title="Click to dictate (Web Speech API)"
              >
                <Mic className="w-5 h-5" />
              </button>
            </div>
            
            {isRecording && (
              <div className="flex items-center gap-2 px-1">
                <span className="flex h-2 w-2 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                </span>
                <p className="text-[10px] text-red-500 animate-pulse font-bold">Listening in Hindi/English... Speak clearly into your device.</p>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <input 
              type="file" 
              accept="image/*" 
              className="hidden" 
              ref={fileInputRef} 
              onChange={handleImageUpload} 
            />
            <button 
              type="button" 
              onClick={() => fileInputRef.current?.click()}
              className={`flex items-center justify-center gap-2 py-3 px-4 border rounded-xl transition-all text-xs font-bold shadow-sm ${
                imageFile 
                  ? 'bg-green-50 text-green-700 border-green-200 shadow-none' 
                  : 'hover:bg-zinc-50 border-zinc-200 text-zinc-700 hover:border-zinc-800'
              }`}
            >
              <ImageIcon className="w-4 h-4" />
              <span>{imageFile ? 'Photo Attached' : 'Attach Photo'}</span>
            </button>
            <button 
              type="button" 
              onClick={handleDropPin}
              className={`flex items-center justify-center gap-2 py-3 px-4 border rounded-xl transition-all text-xs font-bold shadow-sm ${
                location 
                  ? 'bg-indigo-50 text-indigo-700 border-indigo-200 shadow-none' 
                  : 'hover:bg-zinc-50 border-zinc-200 text-zinc-700 hover:border-zinc-800'
              }`}
            >
              <MapPin className="w-4 h-4" />
              <span>{location ? 'Location Pinned' : 'Drop GPS Pin'}</span>
            </button>
          </div>

          <div className="p-4 bg-indigo-50/70 border border-indigo-100 rounded-xl flex gap-3 text-indigo-900 text-xs font-semibold shadow-sm">
            <AlertCircle className="w-5 h-5 shrink-0 text-indigo-650" />
            <p className="leading-relaxed">
              Submitting this triggers the Next.js AI categorizer. Valid representations will be automatically clustered, mapped as demand hotspots, and indexed on the MP Command Center in real-time.
            </p>
          </div>

          <button 
            type="submit" 
            disabled={isSubmitting || (!text && !imageFile)}
            className="w-full flex items-center justify-center gap-2 py-3.5 px-4 bg-zinc-950 text-white rounded-xl text-xs font-bold hover:bg-zinc-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-white" /> 
                <span>Processing AI Categorization...</span>
              </>
            ) : (
              <>
                <span>Submit Grievance to AI Engine</span>
                <Send className="w-4 h-4" />
              </>
            )}
          </button>

        </form>
      </div>
    </div>
  );
}
