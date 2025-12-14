import { useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Textarea } from './ui/textarea';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { Loader2, Lock, Mic, MicOff, StickyNote, Trash2, Type } from 'lucide-react';
import { createPrivateNote, deletePrivateNote, listPrivateNotes } from '../services/api';

interface PrivateNoteRecord {
  id: number;
  note_type: 'text' | 'voice';
  content?: string | null;
  transcript?: string | null;
  audio_url?: string | null;
  created_at: string;
}

export function PrivateNotes() {
  const [notes, setNotes] = useState<PrivateNoteRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [noteType, setNoteType] = useState<'text' | 'voice'>('text');
  const [noteBody, setNoteBody] = useState('');
  const [recording, setRecording] = useState(false);
  const [audioPreviewUrl, setAudioPreviewUrl] = useState<string | null>(null);
  const [audioPayload, setAudioPayload] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    let ignore = false;
    (async () => {
      try {
        const res = await listPrivateNotes();
        if (!ignore) {
          setNotes(res?.notes ?? []);
        }
      } catch (err: any) {
        if (!ignore) {
          toast.error('Could not load notes: ' + (err?.message ?? String(err)));
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    })();
    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    return () => {
      stopRecordingInternal();
    };
  }, []);

  useEffect(() => {
    return () => {
      if (audioPreviewUrl) {
        URL.revokeObjectURL(audioPreviewUrl);
      }
    };
  }, [audioPreviewUrl]);

  const formattedNotes = useMemo(() => {
    return notes.map((note) => ({
      ...note,
      created_at: note.created_at,
    }));
  }, [notes]);

  const startRecording = async () => {
    if (!('mediaDevices' in navigator) || !navigator.mediaDevices.getUserMedia) {
      toast.error('Voice recording is not supported in this browser.');
      return;
    }
    if (recording) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];
      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };
      recorder.onstop = async () => {
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        audioChunksRef.current = [];
        stream.getTracks().forEach((track) => track.stop());
        mediaStreamRef.current = null;
        setRecording(false);
        const previewUrl = URL.createObjectURL(blob);
        if (audioPreviewUrl) URL.revokeObjectURL(audioPreviewUrl);
        setAudioPreviewUrl(previewUrl);
        try {
          const dataUrl = await blobToBase64(blob);
          setAudioPayload(dataUrl);
        } catch (err) {
          console.error('Failed to encode audio', err);
          toast.error('Could not process audio clip.');
          setAudioPayload(null);
        }
      };
      recorder.start();
      setRecording(true);
    } catch (err: any) {
      console.error('Mic access error', err);
      toast.error('Microphone access denied or unavailable.');
    }
  };

  const stopRecording = () => {
    if (!recording) return;
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setRecording(false);
  };

  const stopRecordingInternal = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    setRecording(false);
  };

  const handleSaveNote = async () => {
    if (saving) return;
    if (noteType === 'text') {
      if (!noteBody.trim()) {
        toast.error('Add some content to your note first.');
        return;
      }
    } else {
      if (!audioPayload) {
        toast.error('Record a voice note before saving.');
        return;
      }
    }

    setSaving(true);
    try {
      let payload: { note_type: 'text' | 'voice'; body?: string; audio_base64?: string };
      if (noteType === 'text') {
        payload = { note_type: 'text', body: noteBody.trim() };
      } else {
        const audioData = audioPayload as string;
        payload = { note_type: 'voice', audio_base64: audioData, body: noteBody.trim() || undefined };
      }
      const res = await createPrivateNote(payload);
      if (res?.note) {
        setNotes((prev) => [res.note, ...prev]);
      }
      setNoteBody('');
      setAudioPayload(null);
      if (audioPreviewUrl) {
        URL.revokeObjectURL(audioPreviewUrl);
        setAudioPreviewUrl(null);
      }
      toast.success('Private note saved securely.');
    } catch (err: any) {
      toast.error('Could not save note: ' + (err?.message ?? String(err)));
    } finally {
      setSaving(false);
      stopRecordingInternal();
    }
  };

  const handleDeleteNote = async (id: number) => {
    if (deletingId) return;
    setDeletingId(id);
    try {
      await deletePrivateNote(id);
      setNotes((prev) => prev.filter((note) => note.id !== id));
      toast.success('Note deleted');
    } catch (err: any) {
      toast.error('Could not delete note: ' + (err?.message ?? String(err)));
    } finally {
      setDeletingId(null);
    }
  };

  const renderNoteBody = (note: PrivateNoteRecord) => {
    if (note.note_type === 'text') {
      return <p className="text-sm text-slate-800 whitespace-pre-wrap">{note.content}</p>;
    }
    return (
      <div className="space-y-2">
        {note.audio_url ? (
          <audio controls className="w-full">
            <source src={note.audio_url} type="audio/webm" />
          </audio>
        ) : (
          <p className="text-sm text-slate-500">Audio unavailable</p>
        )}
        {note.transcript && (
          <p className="text-xs text-slate-600">Transcript: {note.transcript}</p>
        )}
      </div>
    );
  };

  const heroDescription = noteType === 'text'
    ? 'Write quick reflections, reminders, or journaling entries that only you can see.'
    : 'Capture thoughts hands-free. Record short clips (up to ~1 minute) and optionally add a transcript.';

  return (
    <div className="max-w-4xl mx-auto p-4 pt-6 space-y-6">
      <Card className="border-blue-300 shadow-lg bg-gradient-to-r from-blue-100 via-yellow-100 to-blue-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <StickyNote className="size-5 text-blue-700" />
            Private Notes
          </CardTitle>
          <CardDescription>{heroDescription}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 text-sm text-slate-600">
          <div className="flex items-center gap-2 text-slate-700">
            <Lock className="size-4" />
            Notes are encrypted in transit, tied to your account, and never shared without consent.
          </div>
          <p>Store journaling entries, reminders for clinician visits, or voice memos after appointments.</p>
        </CardContent>
      </Card>

      <Card className="border-blue-200">
        <CardHeader>
          <CardTitle>New Note</CardTitle>
          <CardDescription>Switch between text and voice capture.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Tabs value={noteType} onValueChange={(v: string) => setNoteType(v as 'text' | 'voice')}>
            <TabsList className="grid grid-cols-2">
              <TabsTrigger value="text" className="flex items-center gap-2"><Type className="size-4" />Type</TabsTrigger>
              <TabsTrigger value="voice" className="flex items-center gap-2"><Mic className="size-4" />Voice</TabsTrigger>
            </TabsList>
            <TabsContent value="text" className="space-y-3 pt-4">
              <Textarea
                placeholder="Private note..."
                value={noteBody}
                onChange={(e) => setNoteBody(e.target.value)}
                rows={5}
              />
            </TabsContent>
            <TabsContent value="voice" className="space-y-4 pt-4">
              <div className="flex items-center gap-3">
                <Button
                  type="button"
                  onClick={recording ? stopRecording : startRecording}
                  variant={recording ? 'destructive' : 'default'}
                >
                  {recording ? <MicOff className="size-4 mr-2" /> : <Mic className="size-4 mr-2" />}
                  {recording ? 'Stop recording' : 'Start recording'}
                </Button>
                {recording && <span className="text-sm text-red-600 animate-pulse">Recording…</span>}
              </div>
              {audioPreviewUrl && (
                <div className="space-y-2">
                  <p className="text-xs text-slate-500">Preview</p>
                  <audio controls className="w-full">
                    <source src={audioPreviewUrl} type="audio/webm" />
                  </audio>
                </div>
              )}
              <Textarea
                placeholder="Optional transcript or context"
                value={noteBody}
                onChange={(e) => setNoteBody(e.target.value)}
                rows={4}
              />
            </TabsContent>
          </Tabs>

          <div className="flex justify-end">
            <Button onClick={handleSaveNote} disabled={saving}>
              {saving ? <Loader2 className="size-4 mr-2 animate-spin" /> : null}
              Save Note
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="border-slate-200">
        <CardHeader>
          <CardTitle>Recent Notes</CardTitle>
          <CardDescription>Your last 50 entries.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {loading && <p className="text-sm text-slate-500">Loading…</p>}
          {!loading && formattedNotes.length === 0 && (
            <div className="text-sm text-slate-500">No notes yet. Capture your first reflection above.</div>
          )}
          {!loading && formattedNotes.length > 0 && (
            <div className="space-y-4">
              {formattedNotes.map((note) => (
                <div key={note.id} className="p-4 border rounded-xl bg-white shadow-sm">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <Badge variant="secondary" className="capitalize">{note.note_type}</Badge>
                      <span>{new Date(note.created_at).toLocaleString()}</span>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteNote(note.id)}
                      disabled={deletingId === note.id}
                    >
                      {deletingId === note.id ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" />}
                    </Button>
                  </div>
                  <Separator className="my-3" />
                  {renderNoteBody(note)}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read blob'));
    reader.onloadend = () => {
      const result = reader.result;
      if (typeof result !== 'string') {
        reject(new Error('Unexpected reader result'));
        return;
      }
      resolve(result);
    };
    reader.readAsDataURL(blob);
  });
}
