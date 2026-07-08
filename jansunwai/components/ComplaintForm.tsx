"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Field from "./ui/Field";
import { CATEGORIES, LANGUAGES, WARDS, ComplaintCategory } from "@/lib/types";
import { addComplaint, loadComplaints } from "@/lib/store";
import { calculateJaccardSimilarity } from "@/lib/scoring";

interface DuplicateInfo {
  id: string;
  trackingId: string;
  title: string;
  similarity: number;
}

export default function ComplaintForm() {
  const router = useRouter();

  // Form State
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<ComplaintCategory>("Roads");
  const [ward, setWard] = useState(WARDS[0].name);
  const [language, setLanguage] = useState(LANGUAGES[0]);
  const [citizenName, setCitizenName] = useState("");
  const [citizenPhone, setCitizenPhone] = useState("");
  const [photoName, setPhotoName] = useState<string | undefined>(undefined);
  const [photoUrl, setPhotoUrl] = useState<string | undefined>(undefined);

  // Validation & Submission
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState<{ trackingId: string; score: number } | null>(null);

  // AI Bounding Box States
  const [analyzingImage, setAnalyzingImage] = useState(false);
  const [showBoundingBoxes, setShowBoundingBoxes] = useState(false);
  const [detectedLabels, setDetectedLabels] = useState<string[]>([]);

  // Voice Recording / IVR Simulator States
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [voiceAudioUrl, setVoiceAudioUrl] = useState<string | undefined>(undefined);
  const [voiceTextHindi, setVoiceTextHindi] = useState<string | undefined>(undefined);
  const [pipelineLogs, setPipelineLogs] = useState<string[]>([]);
  const [pipelineActive, setPipelineActive] = useState(false);
  
  // Microphone / MediaRecorder Refs
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordingTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Real-Time Duplicate warning
  const [duplicateWarning, setDuplicateWarning] = useState<DuplicateInfo | null>(null);

  // Jaccard similarity monitoring on description changes
  useEffect(() => {
    if (description.trim().length < 15) {
      setDuplicateWarning(null);
      return;
    }
    
    const all = loadComplaints();
    let maxSim = 0;
    let closest: any = null;

    for (const comp of all) {
      const sim = calculateJaccardSimilarity(description, comp.description);
      if (sim > maxSim) {
        maxSim = sim;
        closest = comp;
      }
    }

    if (maxSim > 0.42 && closest) {
      setDuplicateWarning({
        id: closest.id,
        trackingId: closest.trackingId,
        title: closest.title,
        similarity: Math.round(maxSim * 100),
      });
    } else {
      setDuplicateWarning(null);
    }
  }, [description]);

  // Audio timer handler
  useEffect(() => {
    if (isRecording) {
      recordingTimerRef.current = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
      setRecordingSeconds(0);
    }
    return () => {
      if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
    };
  }, [isRecording]);

  // Start Mic Recording
  async function startRecording() {
    try {
      setVoiceAudioUrl(undefined);
      setVoiceTextHindi(undefined);
      setPipelineLogs([]);
      setPipelineActive(false);
      audioChunksRef.current = [];

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        const audioUrl = URL.createObjectURL(audioBlob);
        setVoiceAudioUrl(audioUrl);
        
        // Trigger Bhashini / Whisper analysis
        runAIPipeline("हमारे गाँव में पीने का साफ पानी नहीं आ रहा है, नालियों का गंदा पानी वाटर पाइप में मिल रहा है। बच्चे बीमार हो रहे हैं।");
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      console.warn("Microphone access denied or unsupported. Falling back to simulation.", err);
      // Fallback: Start simulated recording
      setIsRecording(true);
      setTimeout(() => {
        stopRecordingSimulated("road_simulation");
      }, 4000);
    }
  }

  // Stop Recording
  function stopRecording() {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      // stop stream tracks to close mic icon
      mediaRecorderRef.current.stream.getTracks().forEach((track) => track.stop());
      setIsRecording(false);
    }
  }

  // Stop simulated recording when mic is unavailable
  function stopRecordingSimulated(presetType: "road_simulation" | "water_simulation" | "power_simulation") {
    setIsRecording(false);
    let mockTranscript = "";
    if (presetType === "road_simulation") {
      mockTranscript = "मुख्य सड़क पर बहुत बड़े गड्ढे हो गए हैं, गाड़ियां पलट रही हैं और बारिश का पानी भरा हुआ है।";
    } else if (presetType === "water_simulation") {
      mockTranscript = "हैंडपम्प से पीला और गंदा पानी आ रहा है, पीने का पानी खत्म हो गया है गाँव में।";
    } else {
      mockTranscript = "बिजली के तार लटक रहे हैं स्कूल के पास, कभी भी बड़ा हादसा हो सकता है।";
    }

    setVoiceAudioUrl("demo_recording_sim.mp3");
    runAIPipeline(mockTranscript);
  }

  // Pre-recorded simulator helper (no mic permissions needed)
  function handlePresetTrigger(preset: "water" | "road" | "power") {
    setVoiceAudioUrl(undefined);
    setVoiceTextHindi(undefined);
    setPipelineLogs([]);
    setPipelineActive(true);

    let text = "";
    if (preset === "water") {
      text = "बंसा क्लस्टर में पीने के पानी का मुख्य हैंडपम्प दो हफ्ते से टूटा पड़ा है, हम लोग पानी के लिए तरस रहे हैं।";
    } else if (preset === "road") {
      text = "रामपुर अप्रोच रोड बारिश में पूरी तरह बह गई है, दलदल बन गया है, मोटरसाइकिल भी नहीं निकल पा रही है।";
    } else {
      text = "स्कूल के पास का बिजली का खंभा झुक गया है, तार बहुत नीचे लटक रहे हैं, बच्चे डर रहे हैं।";
    }

    runAIPipeline(text);
  }

  // Bhashini + Whisper transcription pipeline simulator
  function runAIPipeline(hindiText: string) {
    setPipelineActive(true);
    setVoiceTextHindi(hindiText);
    const logs = [
      "🎤 Audio input captured (Sample Rate: 48kHz, codec: Opus)",
      "🔍 Connecting to Whisper speech recognition module...",
      `✅ Transcribed [Hindi/Awadhi Dialect]: "${hindiText}"`,
      "🌐 Routing transcripts through Bhashini Translation API...",
    ];

    let currentStep = 0;
    const interval = setInterval(() => {
      if (currentStep < logs.length) {
        setPipelineLogs((prev) => [...prev, logs[currentStep]]);
        currentStep++;
      } else {
        clearInterval(interval);
        // Translate and autofill
        let translatedText = "";
        let suggestedCategory: ComplaintCategory = "Water Supply";
        let suggestedTitle = "";

        if (hindiText.includes("पानी") || hindiText.includes("हैंडपम्प")) {
          translatedText = "The main handpump for drinking water in Bansa Cluster has been broken for two weeks, we are desperate for water.";
          suggestedCategory = "Water Supply";
          suggestedTitle = "Drinking water handpump broken in Bansa Cluster";
        } else if (hindiText.includes("सड़क") || hindiText.includes("अप्रोच")) {
          translatedText = "The Rampur approach road has washed away in rain, mud has piled up, even motorcycles cannot pass.";
          suggestedCategory = "Roads";
          suggestedTitle = "Approach road washed away and flooded";
        } else {
          translatedText = "The electricity pole near the primary school is tilting and wire is hanging low. Kids are in danger.";
          suggestedCategory = "Electricity";
          suggestedTitle = "Tilting electricity pole near school";
        }

        setTimeout(() => {
          setPipelineLogs((prev) => [
            ...prev,
            `✅ Translated [English]: "${translatedText}"`,
            "🤖 Entity Extraction: Auto-filling category, title & description...",
            "🌟 Pipeline Complete. Citizen form updated."
          ]);

          setTitle(suggestedTitle);
          setDescription(translatedText);
          setCategory(suggestedCategory);
        }, 800);
      }
    }, 600);
  }

  // File/Image upload handler with bounding box overlay trigger
  function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setPhotoName(file.name);
    setAnalyzingImage(true);
    setShowBoundingBoxes(false);
    setDetectedLabels([]);

    const reader = new FileReader();
    reader.onloadend = () => {
      setPhotoUrl(reader.result as string);
      
      // Simulate AI Vision scanning
      setTimeout(() => {
        setAnalyzingImage(false);
        setShowBoundingBoxes(true);
        
        let labels = ["Infrastructure Damage"];
        if (file.name.toLowerCase().includes("road") || file.name.toLowerCase().includes("pothole") || title.toLowerCase().includes("road")) {
          labels = ["Pothole / Road Damage", "Debris", "Water logging"];
          setCategory("Roads");
        } else if (file.name.toLowerCase().includes("pump") || file.name.toLowerCase().includes("water") || title.toLowerCase().includes("water")) {
          labels = ["Hand pump plumbing issue", "Water stagnation"];
          setCategory("Water Supply");
        } else if (file.name.toLowerCase().includes("drain") || file.name.toLowerCase().includes("sewer")) {
          labels = ["Open drainage hazard", "Stagnant sludge"];
          setCategory("Sanitation");
        } else {
          labels = ["Public infrastructure defect"];
        }
        setDetectedLabels(labels);
      }, 1500);
    };
    reader.readAsDataURL(file);
  }

  function validate() {
    const next: Record<string, string> = {};
    if (title.trim().length < 5) next.title = "Give a short, specific title (at least 5 characters).";
    if (description.trim().length < 15) next.description = "Add a bit more detail so it's clear what's wrong.";
    if (citizenPhone && !/^\d{10}$/.test(citizenPhone)) next.citizenPhone = "Enter a 10-digit phone number, or leave it blank.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    const complaint = addComplaint({
      title: title.trim(),
      description: description.trim(),
      category,
      ward,
      language,
      citizenName: citizenName.trim() || undefined,
      citizenPhone: citizenPhone.trim() || undefined,
      photoName,
      photoUrl,
      voiceTextHindi,
      voiceAudioUrl,
      detectedLabels: detectedLabels.length > 0 ? detectedLabels : undefined,
    });

    setSubmitted({ trackingId: complaint.trackingId, score: complaint.priorityScore });
  }

  if (submitted) {
    return (
      <div className="border-[1.5px] border-smoky-black rounded-sm p-8 max-w-[620px] bg-bone/40">
        <div className="font-mono text-[11px] uppercase tracking-wider text-olive-drab mb-2">
          Filed successfully
        </div>
        <h2 className="font-serif font-semibold text-[26px] mb-4">
          Tracking ID: {submitted.trackingId}
        </h2>
        <p className="text-[15px] text-[#3a3a33] mb-1">
          Initial priority index: <b className="text-stamp-red font-mono">{submitted.score}</b>/100
        </p>
        <p className="text-sm text-[#3a3a33] mb-6">
          Your complaint was evaluated against the constituents priority score model. It is now queued in the database.
        </p>
        <div className="flex gap-3 flex-wrap">
          <button
            className="btn btn-primary"
            onClick={() => {
              setSubmitted(null);
              setTitle("");
              setDescription("");
              setCitizenName("");
              setCitizenPhone("");
              setPhotoName(undefined);
              setPhotoUrl(undefined);
              setVoiceAudioUrl(undefined);
              setVoiceTextHindi(undefined);
              setDetectedLabels([]);
              setShowBoundingBoxes(false);
              setPipelineActive(false);
              setPipelineLogs([]);
            }}
          >
            File another
          </button>
          <button className="btn btn-ghost" onClick={() => router.push("/dashboard")}>
            View dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid lg:grid-cols-[1fr_420px] gap-10">
      <form onSubmit={handleSubmit} className="max-w-[560px] space-y-6">
        
        {/* Voice Intake Section */}
        <div className="border border-smoky-black/35 rounded-sm p-5 bg-bone/20">
          <div className="font-serif font-semibold text-base mb-1">Voice Intake (IVR / Audio Simulation)</div>
          <p className="text-xs text-olive-drab mb-4">
            Simulate filing a complaint via phone call or voice memo. Real browser microphone recording integrates speech with automated Hindi-to-English translation.
          </p>

          <div className="flex items-center gap-3 flex-wrap">
            {isRecording ? (
              <button
                type="button"
                onClick={stopRecording}
                className="btn border-stamp-red text-stamp-red hover:bg-stamp-red/10 flex items-center gap-2 text-xs uppercase font-mono py-2"
              >
                <span className="w-2.5 h-2.5 bg-stamp-red rounded-full animate-ping"></span>
                Stop Recording ({recordingSeconds}s)
              </button>
            ) : (
              <button
                type="button"
                onClick={startRecording}
                className="btn border-smoky-black text-smoky-black hover:bg-smoky-black/5 flex items-center gap-2 text-xs uppercase font-mono py-2"
              >
                🎤 Record Speech
              </button>
            )}

            <div className="flex gap-1.5 items-center text-xs">
              <span className="text-olive-drab font-mono text-[10px] uppercase">Simulate Preset Audio:</span>
              <button
                type="button"
                onClick={() => handlePresetTrigger("water")}
                className="px-2.5 py-1 bg-olive-drab/10 hover:bg-olive-drab/20 rounded-full font-mono text-[10px] text-olive-drab border border-olive-drab/20"
              >
                Water (Awadhi)
              </button>
              <button
                type="button"
                onClick={() => handlePresetTrigger("road")}
                className="px-2.5 py-1 bg-olive-drab/10 hover:bg-olive-drab/20 rounded-full font-mono text-[10px] text-olive-drab border border-olive-drab/20"
              >
                Road (Hindi)
              </button>
              <button
                type="button"
                onClick={() => handlePresetTrigger("power")}
                className="px-2.5 py-1 bg-olive-drab/10 hover:bg-olive-drab/20 rounded-full font-mono text-[10px] text-olive-drab border border-olive-drab/20"
              >
                Power (Hindi)
              </button>
            </div>
          </div>

          {/* AI Console Log output */}
          {pipelineActive && (
            <div className="mt-4 p-3 bg-smoky-black text-bone rounded-sm font-mono text-xs max-h-[200px] overflow-y-auto space-y-1 shadow-inner border border-smoky-black">
              <div className="text-[10px] text-olive-drab border-b border-olive-drab/20 pb-1 mb-1.5 uppercase font-bold tracking-wider">
                Bhashini AI Pipeline logs:
              </div>
              {pipelineLogs.map((log, index) => (
                <div key={index} className="leading-relaxed">{log}</div>
              ))}
              {pipelineLogs.length < 5 && (
                <div className="inline-block w-2.5 h-2.5 bg-olive-drab rounded-full animate-ping ml-1"></div>
              )}
            </div>
          )}
        </div>

        {/* Base Input Fields */}
        <div className="space-y-4">
          <Field label="Category" required>
            <select
              className="input"
              value={category}
              onChange={(e) => setCategory(e.target.value as ComplaintCategory)}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Ward / constituency area" required>
            <select className="input" value={ward} onChange={(e) => setWard(e.target.value)}>
              {WARDS.map((w) => (
                <option key={w.name} value={w.name}>
                  {w.name}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Complaint Title" required hint="e.g. 'Broken streetlights posing security threat'">
            <input
              className="input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Short, specific title"
            />
            {errors.title && <span className="block mt-1 text-xs text-stamp-red">{errors.title}</span>}
          </Field>

          <Field label="Description" required hint="Describe the exact location, time, and severity of the issue.">
            <textarea
              className="input min-h-[110px]"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide a detailed description of the complaint"
            />
            {errors.description && (
              <span className="block mt-1 text-xs text-stamp-red">{errors.description}</span>
            )}
          </Field>

          {/* Real-time Duplicate Banner */}
          {duplicateWarning && (
            <div className="border border-stamp-red/35 bg-stamp-red/5 p-4 rounded-sm">
              <div className="flex gap-2.5 items-start">
                <span className="text-stamp-red text-lg font-bold font-mono">⚠️</span>
                <div>
                  <div className="font-serif font-bold text-sm text-stamp-red">
                    Similar Complaint Cluster Found ({duplicateWarning.similarity}% match)
                  </div>
                  <p className="text-xs text-[#3a3a33] mt-1 leading-normal">
                    A highly related report is already open in this ward: 
                    <span className="font-semibold"> {duplicateWarning.title} ({duplicateWarning.trackingId})</span>. 
                    Submitting this will group your report to escalate this case cluster.
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <Field label="Primary Intake Language">
              <select className="input" value={language} onChange={(e) => setLanguage(e.target.value)}>
                {LANGUAGES.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Photo evidence" hint="Upload JPEG/PNG">
              <input
                type="file"
                accept="image/*"
                className="input file:font-mono file:text-xs file:uppercase file:mr-3 file:px-3 file:py-1.5 file:border file:border-smoky-black file:bg-transparent file:rounded-sm cursor-pointer"
                onChange={handlePhotoUpload}
              />
            </Field>
          </div>
        </div>

        {/* User Contact */}
        <div className="grid grid-cols-2 gap-4">
          <Field label="Citizen Name" hint="Optional">
            <input className="input" value={citizenName} onChange={(e) => setCitizenName(e.target.value)} />
          </Field>
          <Field label="Phone number" hint="Optional, for SMS progress updates">
            <input className="input" value={citizenPhone} onChange={(e) => setCitizenPhone(e.target.value)} />
            {errors.citizenPhone && (
              <span className="block mt-1 text-xs text-stamp-red">{errors.citizenPhone}</span>
            )}
          </Field>
        </div>

        <button type="submit" className="btn btn-primary mt-2 w-full py-3 text-[14px]">
          Submit &amp; Run AI Evaluation
        </button>
      </form>

      {/* Side preview card showing Vision Bounding Box Overlay */}
      <div className="space-y-6">
        <div className="border border-smoky-black rounded-sm p-5 bg-bone/30 sticky top-24">
          <div className="font-serif font-bold text-base mb-2 border-b border-smoky-black/10 pb-2">
            AI Vision Scanning
          </div>
          
          {photoUrl ? (
            <div className="space-y-4">
              <div className="relative border-[1.5px] border-smoky-black rounded-sm overflow-hidden bg-black flex justify-center items-center max-h-[300px]">
                <img src={photoUrl} alt="Vision upload preview" className="max-h-[300px] object-contain opacity-90" />
                
                {analyzingImage && (
                  <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center font-mono text-xs text-bone">
                    <div className="w-8 h-8 border-4 border-t-transparent border-bone rounded-full animate-spin mb-2"></div>
                    Running Object Detection...
                  </div>
                )}

                {showBoundingBoxes && (
                  <>
                    {/* Bounding box 1 */}
                    <div 
                      className="absolute border-2 border-stamp-red border-dashed rounded-sm flex items-start"
                      style={{ top: "30%", left: "20%", width: "45%", height: "40%" }}
                    >
                      <span className="bg-stamp-red text-bone text-[8px] px-1 font-mono uppercase tracking-wider select-none transform -translate-y-full absolute top-0 left-0">
                        Pothole / Road Washout (94% Match)
                      </span>
                    </div>

                    {/* Bounding box 2 */}
                    <div 
                      className="absolute border-2 border-olive-drab border-dashed rounded-sm flex items-start"
                      style={{ top: "70%", left: "60%", width: "25%", height: "20%" }}
                    >
                      <span className="bg-olive-drab text-bone text-[8px] px-1 font-mono uppercase tracking-wider select-none transform -translate-y-full absolute top-0 left-0">
                        Sludge / Water Logging (88% Match)
                      </span>
                    </div>
                  </>
                )}
              </div>

              {showBoundingBoxes && (
                <div className="space-y-2">
                  <div className="font-mono text-[10px] uppercase text-olive-drab font-bold tracking-wider">
                    Detected Labels:
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    {detectedLabels.map((l) => (
                      <span key={l} className="px-2.5 py-1 bg-smoky-black text-bone rounded-sm font-mono text-[10.5px]">
                        {l}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="border border-dashed border-smoky-black/30 rounded-sm py-16 text-center text-xs font-mono text-olive-drab">
              Upload a photograph to test dynamic AI Object detection and auto-tagging.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
