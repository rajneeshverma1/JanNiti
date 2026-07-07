"use client";

import { useState } from 'react';
import { Mic, Send, Image as ImageIcon, MapPin, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';

export default function SubmitRequest() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isRecording, setIsRecording] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    // Simulate AI processing time
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
    }, 2000);
  };

  if (isSubmitted) {
    return (
      <div className="flex-center animate-fade-in" style={{ minHeight: '60vh', flexDirection: 'column', gap: '24px', textAlign: 'center' }}>
        <CheckCircle2 size={64} color="var(--accent-success)" />
        <div>
          <h2 style={{ fontSize: '28px', fontWeight: 700, marginBottom: '8px' }}>Request Submitted</h2>
          <p style={{ color: 'var(--text-secondary)' }}>Our AI has processed your request and added it to the constituency analysis pipeline.</p>
        </div>
        <Link href="/" className="btn-outline" style={{ marginTop: '16px' }}>Return to Dashboard</Link>
      </div>
    );
  }

  return (
    <div className="animate-fade-in" style={{ maxWidth: '600px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '32px' }}>
      <div style={{ textAlign: 'center' }}>
        <h1 className="text-gradient" style={{ fontSize: '32px', fontWeight: 800, marginBottom: '12px' }}>Citizen Intake Simulator</h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          Simulating a citizen submitting a request via WhatsApp voice note or text. The AI auto-extracts location, category, and intent.
        </p>
      </div>

      <div className="glass-panel" style={{ padding: '32px' }}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-secondary)' }}>Describe the issue (Text or Voice)</label>
            <div style={{ position: 'relative' }}>
              <textarea 
                placeholder="e.g., The primary school in Village X needs a new roof before the monsoons..."
                style={{
                  width: '100%',
                  minHeight: '120px',
                  background: 'var(--bg-tertiary)',
                  border: '1px solid var(--border-strong)',
                  borderRadius: '12px',
                  padding: '16px',
                  color: 'var(--text-primary)',
                  fontFamily: 'inherit',
                  resize: 'vertical'
                }}
                required
              />
              <button 
                type="button"
                onClick={() => setIsRecording(!isRecording)}
                style={{
                  position: 'absolute',
                  bottom: '16px',
                  right: '16px',
                  background: isRecording ? 'var(--accent-danger)' : 'var(--bg-secondary)',
                  color: 'white',
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '1px solid var(--border-strong)'
                }}
              >
                <Mic size={20} className={isRecording ? 'animate-fade-in' : ''} />
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '16px' }}>
            <button type="button" className="btn-outline" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
              <ImageIcon size={18} />
              <span>Attach Photo</span>
            </button>
            <button type="button" className="btn-outline" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
              <MapPin size={18} />
              <span>Share Location</span>
            </button>
          </div>

          <button 
            type="submit" 
            className="btn-primary" 
            style={{ 
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', 
              marginTop: '16px', padding: '16px', fontSize: '16px' 
            }}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <span className="animate-fade-in">Processing via Jan-Sankalp AI...</span>
            ) : (
              <>
                <span>Submit to AI</span>
                <Send size={18} />
              </>
            )}
          </button>

        </form>
      </div>
    </div>
  );
}
