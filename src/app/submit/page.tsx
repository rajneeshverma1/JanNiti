"use client";

import { useState, useRef } from 'react';
import { Mic, Send, Image as ImageIcon, MapPin, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import Link from 'next/link';

export default function SubmitRequest() {
  const [text, setText] = useState('');
  const [interimText, setInterimText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  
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
      setInterimText('');
      return;
    }

    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;
    
    // Fast Response Config
    recognition.lang = 'hi-IN'; 
    recognition.continuous = true; 
    recognition.interimResults = true; 

    recognition.onstart = () => setIsRecording(true);
    
    recognition.onerror = (event: any) => {
      if (event.error !== 'aborted') console.warn("Microphone status: ", event.error);
      setIsRecording(false);
      setInterimText('');
    };

    recognition.onend = () => {
      setIsRecording(false);
      setInterimText('');
    };
    
    recognition.onresult = (event: any) => {
      let finalChunk = '';
      let interimChunk = '';
      
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalChunk += event.results[i][0].transcript + ' ';
        } else {
          interimChunk += event.results[i][0].transcript;
        }
      }
      
      if (finalChunk) {
        setText((prev) => prev + (prev.endsWith(' ') || prev === '' ? '' : ' ') + finalChunk);
      }
      setInterimText(interimChunk);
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
      // In a real hackathon MVP, we can convert image to Base64 to send to OpenAI Vision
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
      
      setIsSubmitted(true);
    } catch (error) {
      console.error(error);
      alert("Failed to submit. Check if Supabase is connected properly.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitted) {
    return (
      <div className="max-w-md mx-auto mt-20 p-8 bg-white border rounded-xl shadow-sm text-center space-y-6">
        <CheckCircle2 className="w-16 h-16 mx-auto text-green-600" />
        <div className="space-y-2">
          <h2 className="text-2xl font-bold tracking-tight">Request Logged</h2>
          <p className="text-zinc-500">
            The AI has classified your issue and securely sent it to the MP's dashboard via Supabase.
          </p>
        </div>
        <Link href="/" className="block w-full py-2.5 px-4 bg-black text-white rounded-md hover:bg-zinc-800 font-medium transition-colors">
          Return to Command Center
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Citizen Submission Portal</h1>
        <p className="text-zinc-500">
          Try the real hardware features: use the microphone, attach a photo, or drop a pin.
        </p>
      </div>

      <div className="bg-white p-6 md:p-8 rounded-xl border shadow-sm">
        <form onSubmit={handleSubmit} className="space-y-6">
          
          <div className="space-y-3">
            <label className="text-sm font-semibold text-zinc-700">Describe the issue (Hindi or English)</label>
            <div className="relative flex flex-col gap-2">
              <textarea 
                value={text + (interimText ? (text.endsWith(' ') ? '' : ' ') + interimText : '')}
                onChange={(e) => setText(e.target.value)}
                className={`w-full min-h-[140px] p-4 bg-zinc-50 border rounded-lg focus:ring-2 focus:ring-black focus:border-transparent outline-none transition-all resize-y ${isRecording ? 'border-red-400 ring-2 ring-red-100 bg-red-50/30' : ''}`}
                placeholder="Examples:&#10;• 'Hamare gaon ki sadak toot gayi hai'&#10;• 'School mein toilet aur drinking water ki kami hai'"
                required={!imageFile}
              />
              <button 
                type="button"
                onClick={handleMicrophoneClick}
                className={`absolute bottom-4 right-4 p-3 border shadow-sm rounded-full transition-all ${isRecording ? 'bg-red-500 text-white animate-pulse border-red-600' : 'bg-white text-zinc-600 hover:text-black hover:border-black'}`}
                title="Click to dictate (Web Speech API)"
              >
                <Mic className="w-5 h-5" />
              </button>
            </div>
            {isRecording && <p className="text-xs text-red-500 animate-pulse font-medium px-1">Listening in Hindi/English... Speak now.</p>}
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
              className={`flex items-center justify-center gap-2 py-3 px-4 border rounded-lg transition-colors text-sm font-medium ${imageFile ? 'bg-green-50 text-green-700 border-green-200' : 'hover:bg-zinc-50 text-zinc-700'}`}
            >
              <ImageIcon className="w-4 h-4" />
              {imageFile ? 'Photo Attached' : 'Attach Photo'}
            </button>
            <button 
              type="button" 
              onClick={handleDropPin}
              className={`flex items-center justify-center gap-2 py-3 px-4 border rounded-lg transition-colors text-sm font-medium ${location ? 'bg-blue-50 text-blue-700 border-blue-200' : 'hover:bg-zinc-50 text-zinc-700'}`}
            >
              <MapPin className="w-4 h-4" />
              {location ? 'Location Pinned' : 'Drop Pin'}
            </button>
          </div>

          <div className="p-4 bg-blue-50 border border-blue-100 rounded-lg flex gap-3 text-blue-800 text-sm">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <p>
              <strong>Live Database Connected:</strong> Submitting this will trigger the Next.js API route to analyze the payload via AI and insert the real record into your Supabase database.
            </p>
          </div>

          <button 
            type="submit" 
            disabled={isSubmitting || (!text && !imageFile)}
            className="w-full flex items-center justify-center gap-2 py-3.5 px-4 bg-black text-white rounded-lg font-medium hover:bg-zinc-800 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> Processing AI & Supabase...</>
            ) : (
              <>
                <span>Submit to AI Engine</span>
                <Send className="w-4 h-4" />
              </>
            )}
          </button>

        </form>
      </div>
    </div>
  );
}
