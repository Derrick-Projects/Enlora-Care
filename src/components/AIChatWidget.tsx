import React, { useState, useEffect, useRef } from 'react';
import { toast } from 'sonner';
import { MessageCircle, X } from 'lucide-react';
import { Button } from './ui/button';

type Msg = { id: string; role: 'user' | 'assistant' | 'system'; text: string };

type Props = { userId?: number | null };

export function AIChatWidget({ userId }: Props) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const listRef = useRef<HTMLDivElement | null>(null);

  // position state (pixels from viewport top/left)
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const dragRef = useRef<{ dragging: boolean; startX: number; startY: number; startPosX: number; startPosY: number } | null>(null);

  const storageKey = `ai_widget_pos_${userId ?? 'anon'}`;

  useEffect(() => {
    // seed message
    setMessages([{ id: 'm0', role: 'system', text: 'This chat provides educational information only. Never a substitute for medical advice.' }]);
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) {
        const p = JSON.parse(raw);
        if (p && typeof p.x === 'number' && typeof p.y === 'number') setPos(p);
      }
    } catch (e) {
      // ignore
    }
  }, []);

  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages, open]);

  useEffect(() => {
    if (pos) {
      try { window.localStorage.setItem(storageKey, JSON.stringify(pos)); } catch (e) { /* ignore */ }
    }
  }, [pos]);

  const send = async () => {
    const text = input.trim();
    if (!text) return;
    const userMsg: Msg = { id: String(Date.now()), role: 'user', text };
    setMessages((m) => [...m, userMsg]);
    setInput('');
    setLoading(true);
    try {
      // Send prior conversation only (the new message is in `message`); avoid duplicating the user message server-side
      const payloadMessages = messages.map((mm) => ({ role: mm.role, text: mm.text }));
      const res = await fetch('/api/ai/chat.php', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, messages: payloadMessages }),
      });
      const textResp = await res.text();
      let json: any = null;
      try { json = textResp ? JSON.parse(textResp) : null; } catch (e) { throw new Error('Invalid JSON from server: ' + textResp.slice(0,400)); }
      if (!res.ok) throw new Error(json?.error || res.statusText);
      const assistant: Msg = { id: 'a' + Date.now(), role: 'assistant', text: json.reply };
      setMessages((m) => [...m, assistant]);
    } catch (err: any) {
      console.error('Chat error', err);
      toast.error('Chat error: ' + (err?.message ?? String(err)));
    } finally {
      setLoading(false);
    }
  };

  // Drag handlers (mouse)
  const onMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    const el = e.currentTarget as HTMLElement;
    const rect = el.getBoundingClientRect();
    dragRef.current = { dragging: true, startX: e.clientX, startY: e.clientY, startPosX: pos?.x ?? (window.innerWidth - rect.width - 24), startPosY: pos?.y ?? (window.innerHeight - rect.height - 24) };
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  };

  const onMouseMove = (e: MouseEvent) => {
    if (!dragRef.current || !dragRef.current.dragging) return;
    const d = dragRef.current;
    const nx = d.startPosX + (e.clientX - d.startX);
    const ny = d.startPosY + (e.clientY - d.startY);
    // constrain inside viewport
    const cx = Math.max(8, Math.min(window.innerWidth - 72, nx));
    const cy = Math.max(8, Math.min(window.innerHeight - 100, ny));
    setPos({ x: cx, y: cy });
  };

  const onMouseUp = () => {
    if (!dragRef.current) return;
    dragRef.current.dragging = false;
    window.removeEventListener('mousemove', onMouseMove);
    window.removeEventListener('mouseup', onMouseUp);
  };

  // Touch handlers
  const onTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    const el = e.currentTarget as HTMLElement;
    const rect = el.getBoundingClientRect();
    dragRef.current = { dragging: true, startX: t.clientX, startY: t.clientY, startPosX: pos?.x ?? (window.innerWidth - rect.width - 24), startPosY: pos?.y ?? (window.innerHeight - rect.height - 24) };
  };

  const onTouchMove = (e: React.TouchEvent) => {
    if (!dragRef.current || !dragRef.current.dragging) return;
    const t = e.touches[0];
    const d = dragRef.current;
    const nx = d.startPosX + (t.clientX - d.startX);
    const ny = d.startPosY + (t.clientY - d.startY);
    const cx = Math.max(8, Math.min(window.innerWidth - 72, nx));
    const cy = Math.max(8, Math.min(window.innerHeight - 100, ny));
    setPos({ x: cx, y: cy });
  };

  const onTouchEnd = () => {
    if (!dragRef.current) return;
    dragRef.current.dragging = false;
  };

  const wrapperStyle: React.CSSProperties = pos ? { position: 'fixed', left: pos.x, top: pos.y, zIndex: 60 } : { position: 'fixed', right: 24, bottom: 24, zIndex: 60 };

  return (
    <div style={wrapperStyle} className="touch-none">
      <div className="flex items-end">
        {open && (
          <div className="w-80 bg-white shadow-xl rounded-xl overflow-hidden mr-3 flex flex-col" style={{height: '420px'}}>
            <div className="flex items-center justify-between p-3 border-b">
              <div className="flex items-center gap-2">
                <MessageCircle className="size-5 text-blue-600" />
                <div className="text-sm font-semibold">AI Chat</div>
              </div>
              <div className="flex items-center gap-2">
                <button title="Move" onMouseDown={onMouseDown} onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={onTouchEnd} className="p-2 rounded hover:bg-slate-100 mr-1">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="5" r="1"/><circle cx="19" cy="5" r="1"/><circle cx="5" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/><circle cx="12" cy="19" r="1"/><circle cx="19" cy="19" r="1"/><circle cx="5" cy="19" r="1"/></svg>
                </button>
                <button onClick={() => setOpen(false)} className="p-2 rounded hover:bg-slate-100"><X className="size-4" /></button>
              </div>
            </div>
            <div ref={listRef} className="p-3 flex-1 overflow-y-auto space-y-3 bg-slate-50">
              {messages.map((m) => (
                <div key={m.id} className={m.role === 'user' ? 'text-right' : 'text-left'}>
                  <div className={`inline-block px-3 py-2 rounded-lg ${m.role === 'user' ? 'bg-blue-600 text-white' : 'bg-white text-slate-800 border'}`}>
                    <div className="text-sm">{m.text}</div>
                  </div>
                </div>
              ))}
            </div>
            <div className="p-3 border-t">
              <div className="flex gap-2">
                <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') send(); }} placeholder="Ask about symptoms, test results, or general questions..." className="flex-1 rounded-md border px-3 py-2" />
                <Button onClick={send} disabled={loading} className="h-10">{loading ? '...' : 'Send'}</Button>
              </div>
              <div className="text-xs text-red-600 mt-2">Educational only — do not use for medical decisions.</div>
            </div>
          </div>
        )}
        <div>
          <button title="Open AI Chat" onClick={() => setOpen((s) => !s)} className="bg-blue-600 text-white rounded-full p-3 shadow-lg hover:bg-blue-700 touch-manipulation">
            <MessageCircle className="size-5" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default AIChatWidget;
