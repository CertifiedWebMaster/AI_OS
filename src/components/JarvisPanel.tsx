import React, { useEffect, useRef, useState } from 'react';
import {
  Mic,
  MicOff,
  Paperclip,
  Send,
  Trash2,
  Volume2,
  VolumeX,
  X,
  AlertCircle,
  CheckCircle2,
  Loader2,
} from 'lucide-react';
import { useOS } from '../context/OSContext';
import { NexusOrb } from './AppIcon3D';

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  onresult: ((e: { results: ArrayLike<{ 0: { transcript: string } }> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export const JarvisPanel: React.FC = () => {
  const {
    jarvisOpen,
    setJarvisOpen,
    jarvisMessages,
    jarvisBusy,
    voiceEnabled,
    setVoiceEnabled,
    sendJarvisCommand,
    clearJarvisHistory,
  } = useOS();

  const [input, setInput] = useState('');
  const [listening, setListening] = useState(false);
  const [attachments, setAttachments] = useState<{ name: string; content: string; size: number }[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const recRef = useRef<SpeechRecognitionInstance | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [jarvisMessages, jarvisBusy, jarvisOpen]);

  if (!jarvisOpen) return null;

  const toggleVoiceInput = () => {
    if (listening) {
      recRef.current?.stop();
      setListening(false);
      return;
    }

    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SR = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SR) {
      setInput('Voice recognition is not supported in this browser.');
      return;
    }

    const rec = new SR();
    rec.lang = 'en-US';
    rec.interimResults = false;
    rec.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript ?? '';
      if (transcript) {
        setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    recRef.current = rec;
    setListening(true);
    rec.start();
  };

  const handleAttach = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList) return;
    Array.from(fileList).forEach((f) => {
      const reader = new FileReader();
      reader.onload = () => {
        const text = typeof reader.result === 'string' ? reader.result : '';
        setAttachments((prev) => [...prev, { name: f.name, content: text.slice(0, 4000), size: f.size }]);
      };
      reader.readAsText(f);
    });
    e.target.value = '';
  };

  const submit = async (textOverride?: string) => {
    const value = (textOverride ?? input).trim();
    if (!value || jarvisBusy) return;
    setInput('');
    const currentAttachments = attachments;
    setAttachments([]);
    await sendJarvisCommand(value, currentAttachments);
  };

  return (
    <aside className="animate-menu-in fixed top-3 right-3 bottom-[68px] w-[min(410px,calc(100vw-24px))] z-[880] flex flex-col rounded-2xl overflow-hidden border border-slate-900/12 dark:border-white/14 bg-white/88 dark:bg-[#0B111E]/90 backdrop-blur-3xl shadow-[0_32px_90px_-18px_rgba(2,6,23,0.7)] text-slate-900 dark:text-slate-100">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3.5 border-b border-slate-900/8 dark:border-white/8">
        <div className="flex items-center gap-3">
          <NexusOrb size={36} active={jarvisBusy} listening={listening} />
          <div>
            <div className="font-display text-sm font-semibold leading-tight">NEXUS Assistant</div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              {listening ? 'Listening for voice command' : jarvisBusy ? 'Executing request' : 'Ready for commands'}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            title={voiceEnabled ? 'Mute voice responses' : 'Enable voice responses'}
            onClick={() => setVoiceEnabled(!voiceEnabled)}
            className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-900/8 dark:hover:bg-white/10"
          >
            {voiceEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
          <button
            type="button"
            title="Clear history"
            onClick={clearJarvisHistory}
            className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-900/8 dark:hover:bg-white/10"
          >
            <Trash2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            aria-label="Close assistant"
            onClick={() => setJarvisOpen(false)}
            className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-900/8 dark:hover:bg-white/10"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {jarvisMessages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-blue-600 text-white'
                  : msg.error
                    ? 'bg-rose-500/12 border border-rose-500/25 text-rose-700 dark:text-rose-200'
                    : 'bg-slate-900/[0.045] dark:bg-white/[0.06] border border-slate-900/8 dark:border-white/8 text-slate-800 dark:text-slate-100'
              }`}
            >
              {msg.error && (
                <div className="flex items-center gap-1.5 text-xs font-semibold mb-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>Action error</span>
                </div>
              )}
              <p className="whitespace-pre-wrap">{msg.text}</p>

              {msg.attachments && msg.attachments.length > 0 && (
                <div className="mt-2 pt-2 border-t border-white/20 text-[11px] opacity-85">
                  Attached: {msg.attachments.map((a) => a.name).join(', ')}
                </div>
              )}

              {msg.actions && msg.actions.length > 0 && (
                <div className="mt-2.5 pt-2 border-t border-slate-900/10 dark:border-white/10 space-y-1">
                  {msg.actions.map((act, idx) => (
                    <div key={idx} className="flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-300">
                      <CheckCircle2 className="w-3 h-3 text-emerald-500 shrink-0" />
                      <span className="truncate">
                        {act.type.replace('_', ' ')}
                        {act.title || act.appId || act.agentId ? `: ${act.title || act.appId || act.agentId}` : ''}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <span className="mt-1 px-1 text-[10px] text-slate-500 dark:text-slate-400 tabular-nums">
              {msg.timestamp}
            </span>

            {msg.followUps && msg.followUps.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {msg.followUps.map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => void submit(f)}
                    className="px-2.5 py-1 rounded-lg text-[11px] border border-slate-900/10 dark:border-white/10 bg-white/60 dark:bg-white/[0.04] hover:bg-blue-600 hover:text-white hover:border-blue-600 transition-colors"
                  >
                    {f}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}

        {jarvisBusy && (
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-500" />
            <span>Interpreting command and coordinating workspace...</span>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Composer */}
      <div className="p-3 border-t border-slate-900/8 dark:border-white/8 bg-slate-900/[0.02] dark:bg-white/[0.02]">
        {attachments.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-2">
            {attachments.map((att, i) => (
              <div
                key={i}
                className="flex items-center gap-1.5 px-2 py-1 rounded-lg text-[11px] bg-slate-900/8 dark:bg-white/10"
              >
                <span className="truncate max-w-[160px]">{att.name}</span>
                <button
                  type="button"
                  onClick={() => setAttachments((prev) => prev.filter((_, idx) => idx !== i))}
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
          className="flex items-center gap-1.5"
        >
          <input ref={fileRef} type="file" multiple className="hidden" onChange={handleAttach} />
          <button
            type="button"
            title="Attach file"
            onClick={() => fileRef.current?.click()}
            className="w-9 h-9 rounded-xl inline-flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-900/8 dark:hover:bg-white/10 shrink-0"
          >
            <Paperclip className="w-4 h-4" />
          </button>

          <button
            type="button"
            title={listening ? 'Stop listening' : 'Voice command'}
            onClick={toggleVoiceInput}
            className={`w-9 h-9 rounded-xl inline-flex items-center justify-center shrink-0 transition-colors ${
              listening
                ? 'bg-rose-600 text-white'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-900/8 dark:hover:bg-white/10'
            }`}
          >
            {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>

          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask NEXUS to act or delegate..."
            className="flex-1 h-9 px-3 rounded-xl bg-slate-900/6 dark:bg-white/[0.07] border border-slate-900/10 dark:border-white/10 text-[13px] outline-none focus:ring-2 focus:ring-blue-500/50 placeholder:text-slate-500 dark:placeholder:text-slate-400"
          />

          <button
            type="submit"
            disabled={!input.trim() || jarvisBusy}
            aria-label="Send command"
            className="w-9 h-9 rounded-xl inline-flex items-center justify-center bg-blue-600 text-white hover:bg-blue-500 disabled:opacity-40 transition-colors shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </aside>
  );
};
