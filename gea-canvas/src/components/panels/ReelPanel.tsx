'use client';
import { useEffect, useRef, useState } from 'react';
import { AudioWaveform, Captions, Clapperboard, X, Loader2, Mic, Music2, Pause, Play, Sparkles, Square, Trash2, Upload, Wand2 } from 'lucide-react';
import { QUICK_PROMPTS } from '@/data/prompts';
import { textToSpeech } from '@/lib/ai/eleven';
import { generateReelScript } from '@/lib/ai/scriptAI';
import { aiReady, ensureKey, ensureVoice, useAi, voiceReady } from '@/lib/ai/settings';
import { loadMedia, mediaUrl, saveMedia } from '@/lib/media';
import { audioCtx, decodeBlob, synthMusic, videoAudioBuffer, wavSlice } from '@/lib/motion/audio';
import { exitPreview, refreshDuration, usePlayback } from '@/lib/motion/player';
import { audioOf, hasSubtitles, reelCues } from '@/lib/motion/timeline';
import { transcribeVideoAudio } from '@/lib/ai/transcribeAI';
import { VideoAudio, VideoTrim } from '../VideoEditor';
import { DirectorPanel } from '../DirectorPanel';
import { ANIMS, CAMERAS, MUSIC, SUB_STYLES, type AnimKey, type CameraKey, type MusicKey, type SubStyle } from '@/lib/types';
import { useCurrent, usePage, useStudio } from '@/store/studio';
import { ErrorNote } from '../ErrorNote';
import { Section, Segmented, Slider } from '../ui';

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;

/** Panel "Reel y voz": guion + voz con IA, voz en off, música con auto-ducking, subtítulos y movimiento. */
export function ReelPanel() {
  const project = useCurrent();
  const page = usePage();
  const a = audioOf(project);
  const setAudio = useStudio((s) => s.setAudio);
  const setBackground = useStudio((s) => s.setBackground);
  const checkpoint = useStudio((s) => s.checkpoint);
  const mutatePage = useStudio((s) => s.mutatePage);
  const duration = usePlayback((s) => s.duration);
  const ai = useAi();

  const [idea, setIdea] = useState('');
  const [script, setScript] = useState(a.script ?? '');
  const [busy, setBusy] = useState<'guion' | 'voz' | 'rec' | 'upload' | 'subs' | null>(null);
  const [subsErr, setSubsErr] = useState<unknown>(null);
  const [err, setErr] = useState<unknown>(null);
  const [recSecs, setRecSecs] = useState(0);
  const [playingVoice, setPlayingVoice] = useState(false);
  const recRef = useRef<MediaRecorder | null>(null);
  const voiceAudio = useRef<HTMLAudioElement | null>(null);
  const voiceInput = useRef<HTMLInputElement>(null);
  const musicInput = useRef<HTMLInputElement>(null);

  useEffect(() => setScript(a.script ?? ''), [a.script, project.id]);
  useEffect(() => () => voiceAudio.current?.pause(), []);

  /** Guarda un audio como voz en off del proyecto (IndexedDB) con su duración real. */
  const setVoiceBlob = async (blob: Blob, name: string, newScript?: string) => {
    const duration = (await decodeBlob(blob)).duration;
    const mediaId = await saveMedia(blob);
    exitPreview();
    setAudio({ voice: { mediaId, name, duration }, ...(newScript !== undefined ? { script: newScript } : {}) });
    setTimeout(refreshDuration, 0);
  };

  /** 🎙️ Subtítulos del video: extrae el audio del tramo recortado y Gemini 2.5 Flash lo transcribe con tiempos. */
  const transcribe = async () => {
    const bg = page.background;
    if (bg.kind !== 'video' || !bg.mediaId) return;
    if (!ensureKey('los subtítulos automáticos')) return;
    setSubsErr(null);
    setBusy('subs');
    try {
      const buf = await videoAudioBuffer(bg.mediaId, loadMedia);
      if (!buf) throw new Error('Este video no tiene pista de audio (o es demasiado pesado para extraerla en el navegador).');
      const from = Math.max(0, bg.trimStart ?? 0);
      const to = Math.min(buf.duration, bg.trimEnd ?? buf.duration, from + 300);
      const wav = await wavSlice(buf, from, to);
      const cues = await transcribeVideoAudio(wav, from, to - from);
      exitPreview();
      setAudio({ cues, subtitles: true });
    } catch (e) {
      setSubsErr(e);
    } finally {
      setBusy(null);
    }
  };
  const editCue = (i: number, text: string) => setAudio({ cues: (a.cues ?? []).map((c, k) => (k === i ? { ...c, text } : c)) }, { history: false });
  const removeCue = (i: number) => setAudio({ cues: (a.cues ?? []).filter((_, k) => k !== i) });

  /** ✨ Crear guion + voz: Gemini escribe, ElevenLabs locuta con la voz de Ceci. */
  const createAll = async () => {
    if (!ensureKey('el guionista de Reels')) return;
    if (!ensureVoice('la voz de Ceci')) return;
    setErr(null);
    try {
      setBusy('guion');
      const s = await generateReelScript(idea);
      setScript(s.guion);
      setAudio({ script: s.guion }, { history: false });
      setBusy('voz');
      await setVoiceBlob(await textToSpeech(s.guion), `Voz IA · ${s.titulo}`, s.guion);
    } catch (e) {
      setErr(e);
    } finally {
      setBusy(null);
    }
  };

  const onlyScript = async () => {
    if (!ensureKey('el guionista de Reels')) return;
    setErr(null);
    setBusy('guion');
    try {
      const s = await generateReelScript(idea);
      setScript(s.guion);
      setAudio({ script: s.guion });
    } catch (e) {
      setErr(e);
    } finally {
      setBusy(null);
    }
  };

  const voiceScript = async () => {
    if (!script.trim()) return setErr(new Error('Escribí o generá un guion primero.'));
    if (!ensureVoice('la voz de Ceci')) return;
    setErr(null);
    setBusy('voz');
    try {
      await setVoiceBlob(await textToSpeech(script.trim()), 'Voz IA · guion', script.trim());
    } catch (e) {
      setErr(e);
    } finally {
      setBusy(null);
    }
  };

  const uploadVoice = async (f?: File | null) => {
    if (!f) return;
    setErr(null);
    setBusy('upload');
    try {
      await setVoiceBlob(f, f.name);
    } catch {
      setErr(new Error('No se pudo leer ese audio. Probá con .mp3, .m4a o .wav.'));
    } finally {
      setBusy(null);
    }
  };

  /** Grabar con el micrófono del celular o la compu. */
  const toggleRec = async () => {
    if (recRef.current) {
      recRef.current.stop();
      return;
    }
    setErr(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      const rec = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
      const started = Date.now();
      const timer = setInterval(() => setRecSecs((Date.now() - started) / 1000), 200);
      rec.onstop = async () => {
        clearInterval(timer);
        stream.getTracks().forEach((t) => t.stop());
        recRef.current = null;
        setBusy(null);
        try {
          await setVoiceBlob(new Blob(chunks, { type: rec.mimeType || 'audio/webm' }), `Grabación ${new Date().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })}`);
        } catch {
          setErr(new Error('No se pudo procesar la grabación. Probá de nuevo.'));
        }
      };
      recRef.current = rec;
      setRecSecs(0);
      setBusy('rec');
      rec.start(250);
    } catch {
      setErr(new Error('No se pudo usar el micrófono. Revisá el permiso del navegador (ícono del candado junto a la dirección).'));
    }
  };

  const toggleVoicePreview = async () => {
    if (playingVoice) {
      voiceAudio.current?.pause();
      setPlayingVoice(false);
      return;
    }
    if (!a.voice) return;
    const url = await mediaUrl(a.voice.mediaId);
    if (!url) return;
    voiceAudio.current?.pause();
    const el = new Audio(url);
    el.volume = Math.min(1, a.voiceVolume);
    el.onended = () => setPlayingVoice(false);
    voiceAudio.current = el;
    await el.play().catch(() => undefined);
    setPlayingVoice(true);
  };

  /** Muestra de 3 segundos de cada música, sin tocar la mezcla del Reel. */
  const [sample, setSample] = useState<MusicKey | null>(null);
  const sampleNode = useRef<AudioBufferSourceNode | null>(null);
  const stopSample = () => {
    try {
      sampleNode.current?.stop();
    } catch {
      /* ya terminó */
    }
    sampleNode.current = null;
    setSample(null);
  };
  useEffect(() => () => stopSample(), []);
  const toggleSample = async (m: Exclude<MusicKey, 'none' | 'file'>) => {
    const was = sample;
    stopSample();
    if (was === m) return;
    setSample(m);
    const ctx = audioCtx();
    await ctx.resume().catch(() => undefined);
    const buf = await synthMusic(m, 3);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, ctx.currentTime);
    g.gain.linearRampToValueAtTime(0.9, ctx.currentTime + 0.15);
    g.gain.setValueAtTime(0.9, ctx.currentTime + 2.6);
    g.gain.linearRampToValueAtTime(0, ctx.currentTime + 3);
    src.connect(g).connect(ctx.destination);
    src.onended = () => {
      if (sampleNode.current === src) {
        sampleNode.current = null;
        setSample(null);
      }
    };
    sampleNode.current = src;
    src.start();
    src.stop(ctx.currentTime + 3);
  };

  const uploadMusic = async (f?: File | null) => {
    if (!f) return;
    try {
      await decodeBlob(f);
      const mediaId = await saveMedia(f);
      exitPreview();
      setAudio({ music: 'file', musicFile: { mediaId, name: f.name } });
    } catch {
      setErr(new Error('No se pudo leer ese archivo de música. Probá con .mp3 o .m4a.'));
    }
  };

  const animateAll = () => {
    const order: AnimKey[] = ['neon', 'slideUp', 'fade', 'zoom'];
    mutatePage((pg) => {
      let i = 0;
      for (const l of pg.layers) {
        if (l.props.kind === 'shade') {
          l.anim = 'fade';
          l.animDelay = 0;
          continue;
        }
        if (l.anim === 'spin') continue;
        l.anim = l.props.kind === 'logo' ? 'fade' : l.props.kind === 'stamp' || l.props.kind === 'text' ? 'neon' : order[i % order.length];
        l.animDelay = Math.round((0.3 + i * 0.45) * 100) / 100;
        i++;
      }
    });
    setTimeout(refreshDuration, 0);
  };

  const cues = reelCues(project, page, duration);
  const canSubs = hasSubtitles(project, page);
  const tl = (sec: number) => (sec - (page.background.trimStart ?? 0)) / (page.background.speed ?? 1);
  const fmtT = (sec: number) => `${String(Math.floor(Math.max(0, sec) / 60)).padStart(2, '0')}:${Math.max(0, sec % 60).toFixed(1).padStart(4, '0')}`;
  const isVideo = page.background.kind === 'video';

  return (
    <div>
      <DirectorPanel />

      {/* 1 · guion + voz */}
      <section className="border-b border-line px-4 pb-4 pt-5">
        <div className="mb-1 flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-neon" />
          <h2 className="font-display text-[11px] font-bold uppercase tracking-[0.25em] text-white">Guion + voz de Ceci</h2>
        </div>
        <p className="mb-3 text-[12px] leading-snug text-white/55">Gemini escribe una locución de 10 a 20 segundos y ElevenLabs la dice con la voz clonada de Ceci. Queda cargada en la pista de voz.</p>
        <div className="mb-2 flex flex-wrap gap-1.5">
          {QUICK_PROMPTS.map((q) => (
            <button key={q.id} onClick={() => setIdea(q.idea)} className={`rounded-full px-3 py-1.5 text-[11px] font-semibold ring-1 ${idea === q.idea ? 'bg-neon/20 text-white ring-neon' : 'bg-white/[0.05] text-white/75 ring-white/10'}`}>
              {q.emoji} {q.label}
            </button>
          ))}
        </div>
        <textarea
          rows={3}
          value={idea}
          onChange={(e) => setIdea(e.target.value)}
          placeholder="Idea del Reel (opcional). Ej.: viernes de pernocte, suite con jacuzzi y luz baja"
          className="w-full resize-y rounded-xl bg-black/50 px-3.5 py-3 text-[14px] leading-snug text-white ring-1 ring-white/15 placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-neon/70"
        />
        <button onClick={createAll} disabled={!!busy} className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-neon py-3.5 text-sm font-bold text-white shadow-neon disabled:opacity-60">
          {busy === 'guion' || busy === 'voz' ? <Loader2 className="h-5 w-5 animate-spin" /> : <Wand2 className="h-5 w-5" />}
          {busy === 'guion' ? 'Escribiendo el guion…' : busy === 'voz' ? 'Locutando con la voz de Ceci…' : '✨ Crear guion + voz con IA'}
        </button>
        <div className="mt-1.5 flex justify-between text-[10.5px] text-white/40">
          <button onClick={onlyScript} disabled={!!busy} className="hover:text-white">
            Solo el guion
          </button>
          <span>
            {aiReady(ai) ? 'Gemini ✓' : 'Gemini sin key'} · {voiceReady(ai) ? 'ElevenLabs ✓' : 'ElevenLabs sin configurar'}
          </span>
        </div>
        <label className={`mt-3 flex items-center gap-2.5 rounded-xl bg-white/[0.04] p-3 ring-1 ring-white/10 ${!canSubs ? 'opacity-60' : ''}`}>
          <Captions className="h-5 w-5 shrink-0 text-neon" />
          <span className="flex-1 text-[12px] leading-snug text-white/80">
            <b>Subtítulos automáticos</b>
            <span className="block text-[10.5px] text-white/45">
              {!canSubs ? 'Se activan con guion + voz, o generándolos del audio del video.' : a.subtitles ? `${cues.length} frases sincronizadas, en zona segura.` : 'Apagados.'}
            </span>
          </span>
          <input type="checkbox" checked={a.subtitles} disabled={!canSubs} onChange={(e) => setAudio({ subtitles: e.target.checked })} className="h-5 w-5 accent-[#FF2E88]" aria-label="Subtítulos automáticos" />
        </label>
        {(script || a.script) && (
          <div className="mt-3">
            <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-white/45">Guion (editable)</span>
            <textarea
              rows={4}
              value={script}
              onChange={(e) => setScript(e.target.value)}
              onBlur={() => script !== (a.script ?? '') && setAudio({ script })}
              className="w-full resize-y rounded-lg bg-black/40 px-3 py-2 text-[13px] leading-snug text-white ring-1 ring-white/10 focus:outline-none focus:ring-neon/60"
            />
            <button onClick={voiceScript} disabled={!!busy} className="mt-1.5 flex w-full items-center justify-center gap-2 rounded-lg bg-white/[0.06] py-2.5 text-[12px] font-semibold text-white ring-1 ring-white/10 hover:bg-white/10">
              <Mic className="h-4 w-4" /> Locutar este guion con la voz de Ceci
            </button>
          </div>
        )}
        {!!err && (
          <div className="mt-3">
            <ErrorNote error={err} />
          </div>
        )}
      </section>

      {/* subtítulos del video con IA + estilo */}
      {(isVideo || canSubs) && (
        <Section title="Subtítulos">
          {isVideo && (
            <>
              <button onClick={transcribe} disabled={!!busy} className="flex w-full items-center justify-center gap-2 rounded-xl bg-white py-3 text-[13px] font-bold text-ink disabled:opacity-60">
                {busy === 'subs' ? <Loader2 className="h-4 w-4 animate-spin" /> : <AudioWaveform className="h-4 w-4" />}
                {busy === 'subs' ? 'Escuchando el video y transcribiendo…' : a.cues?.length ? '🎙️ Volver a generar del video' : '🎙️ Generar subtítulos del video con IA'}
              </button>
              <p className="mt-1.5 text-[10.5px] leading-snug text-white/40">Gemini 2.5 Flash escucha el tramo recortado y lo transcribe en frases cortas con tiempos exactos. Los subtítulos del video tienen prioridad sobre los del guion.</p>
              {!!subsErr && (
                <div className="mt-2">
                  <ErrorNote error={subsErr} />
                </div>
              )}
            </>
          )}
          {!!a.cues?.length && isVideo && (
            <div className="mt-3">
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-white/45">{a.cues.length} frases (editables)</span>
                <button onClick={() => confirm('¿Borrar los subtítulos del video?') && setAudio({ cues: undefined })} className="text-[10.5px] text-red-300/80 hover:text-red-200">
                  Borrar todos
                </button>
              </div>
              <ol className="scroll-thin max-h-72 space-y-1.5 overflow-y-auto pr-1">
                {a.cues.map((c, i) => {
                  const out = c.end <= (page.background.trimStart ?? 0) || (page.background.trimEnd !== undefined && c.start >= page.background.trimEnd);
                  return (
                    <li key={i} className={`flex items-start gap-2 rounded-lg bg-black/30 p-2 ring-1 ring-white/10 ${out ? 'opacity-40' : ''}`}>
                      <span className="mt-1.5 shrink-0 font-mono text-[10px] leading-tight text-neon" title={out ? 'Fuera del recorte actual' : 'Tiempo en el Reel'}>
                        {fmtT(tl(c.start))}
                        <br />→ {fmtT(tl(c.end))}
                      </span>
                      <input value={c.text} onChange={(e) => editCue(i, e.target.value)} onFocus={checkpoint} className="min-w-0 flex-1 rounded-md bg-transparent px-1.5 py-1 text-[12.5px] text-white focus:bg-black/40 focus:outline-none focus:ring-1 focus:ring-neon/60" aria-label={`Subtítulo ${i + 1}`} />
                      <button onClick={() => removeCue(i)} className="mt-1 p-1 text-white/40 hover:text-red-300" aria-label={`Quitar subtítulo ${i + 1}`}>
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>
          )}
          {canSubs && (
            <div className="mt-3 space-y-3">
              <div>
                <span className="mb-1 block text-[11px] text-white/60">Estilo visual</span>
                <Segmented value={a.subStyle ?? 'glass'} onChange={(subStyle: SubStyle) => setAudio({ subStyle })} options={(Object.keys(SUB_STYLES) as SubStyle[]).map((k) => ({ value: k, label: SUB_STYLES[k] }))} />
              </div>
              <Slider label="Posición vertical (zona segura)" value={a.subY ?? 1} min={0} max={1} onStart={checkpoint} onChange={(subY) => setAudio({ subY }, { history: false })} format={(v) => (v < 0.2 ? 'Arriba' : v > 0.8 ? 'Abajo' : v > 0.4 && v < 0.6 ? 'Centro' : `${Math.round(v * 100)}%`)} />
              <p className="text-[10.5px] text-white/40">Mirá cómo quedan con ▶ en la barra de la pizarra.</p>
            </div>
          )}
        </Section>
      )}

      {/* 0 · audio original del video */}
      {isVideo && (
        <Section title="Pista 0 · Audio original del video">
          <VideoAudio />
        </Section>
      )}

      {/* 2 · voz en off */}
      <Section title="Pista 1 · Voz en off">
        {a.voice ? (
          <div className="mb-3 flex items-center gap-2 rounded-xl bg-white/[0.04] p-2.5 ring-1 ring-white/10">
            <button onClick={toggleVoicePreview} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/10 text-white" aria-label="Escuchar la voz">
              {playingVoice ? <Pause className="h-4 w-4" /> : <Play className="ml-0.5 h-4 w-4" />}
            </button>
            <div className="min-w-0 flex-1">
              <div className="truncate text-[12px] font-semibold text-white">{a.voice.name}</div>
              <div className="text-[10.5px] text-white/45">{fmt(a.voice.duration)} · empieza en el segundo {a.voiceOffset.toFixed(1)}</div>
            </div>
            <button onClick={() => setAudio({ voice: undefined })} className="p-2 text-red-300/80" aria-label="Quitar la voz">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <p className="mb-3 text-[11.5px] text-white/45">Sin voz todavía: generala con IA arriba, subí un audio o grabala ahora.</p>
        )}
        <div className="grid grid-cols-2 gap-2">
          <button onClick={() => voiceInput.current?.click()} disabled={!!busy} className="flex items-center justify-center gap-1.5 rounded-xl bg-white/[0.06] py-3 text-[12px] font-semibold text-white ring-1 ring-white/10">
            {busy === 'upload' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />} Subir audio
          </button>
          <button
            onClick={toggleRec}
            disabled={!!busy && busy !== 'rec'}
            className={`flex items-center justify-center gap-1.5 rounded-xl py-3 text-[12px] font-semibold ring-1 ${busy === 'rec' ? 'bg-red-500/80 text-white ring-red-400' : 'bg-white/[0.06] text-white ring-white/10'}`}
          >
            {busy === 'rec' ? <Square className="h-4 w-4 fill-white" /> : <Mic className="h-4 w-4" />}
            {busy === 'rec' ? `Detener · ${fmt(recSecs)}` : 'Grabar con el micro'}
          </button>
        </div>
        <input ref={voiceInput} type="file" accept="audio/*,.mp3,.m4a,.wav" hidden onChange={(e) => uploadVoice(e.target.files?.[0])} />
        <div className="mt-3 space-y-3">
          <Slider label="Volumen de la voz" value={a.voiceVolume} min={0} max={1.5} onStart={checkpoint} onChange={(voiceVolume) => setAudio({ voiceVolume }, { history: false })} format={(v) => `${Math.round(v * 100)}%`} />
          <Slider label="Empieza en (demora)" value={a.voiceOffset} min={0} max={5} step={0.1} onStart={checkpoint} onChange={(voiceOffset) => setAudio({ voiceOffset }, { history: false })} format={(v) => `${v.toFixed(1)} s`} />
        </div>
      </Section>

      {/* 3 · música */}
      <Section title="Pista 2 · Música de fondo">
        <div className="grid grid-cols-2 gap-2">
          {(['none', 'night', 'lounge', 'beat'] as MusicKey[]).map((m) => (
            <div key={m} className={`flex items-center rounded-xl ring-1 transition ${a.music === m ? 'bg-neon/15 ring-neon' : 'bg-white/[0.04] ring-white/10'}`}>
              <button
                onClick={() => {
                  exitPreview();
                  setAudio({ music: m });
                }}
                className={`flex min-w-0 flex-1 items-center gap-1.5 px-3 py-2.5 text-left text-[12px] font-semibold ${a.music === m ? 'text-white' : 'text-white/75'}`}
              >
                <Music2 className="h-3.5 w-3.5 shrink-0" /> <span className="truncate">{MUSIC[m]}</span>
              </button>
              {m !== 'none' && (
                <button
                  onClick={() => toggleSample(m as Exclude<MusicKey, 'none' | 'file'>)}
                  className={`mr-1.5 grid h-8 w-8 shrink-0 place-items-center rounded-full ${sample === m ? 'bg-neon text-white' : 'bg-white/10 text-white/80 hover:bg-white/20'}`}
                  aria-label={sample === m ? `Detener muestra de ${MUSIC[m]}` : `Escuchar muestra de ${MUSIC[m]}`}
                  title="Muestra de 3 segundos"
                >
                  {sample === m ? <Square className="h-3 w-3 fill-white" /> : <Play className="ml-0.5 h-3.5 w-3.5" />}
                </button>
              )}
            </div>
          ))}
        </div>
        <button
          onClick={() => musicInput.current?.click()}
          className={`mt-2 flex w-full items-center justify-center gap-1.5 rounded-xl py-2.5 text-[12px] font-semibold ring-1 ${a.music === 'file' ? 'bg-neon/15 text-white ring-neon' : 'bg-white/[0.04] text-white/75 ring-white/10'}`}
        >
          <Upload className="h-3.5 w-3.5" /> {a.music === 'file' && a.musicFile ? `Propia: ${a.musicFile.name}` : 'Subir música propia (.mp3)'}
        </button>
        <input ref={musicInput} type="file" accept="audio/*,.mp3,.m4a,.wav" hidden onChange={(e) => uploadMusic(e.target.files?.[0])} />
        {a.music !== 'none' && (
          <div className="mt-3 space-y-3">
            <Slider label="Volumen de la música" value={a.musicVolume} min={0} max={1} onStart={checkpoint} onChange={(musicVolume) => setAudio({ musicVolume }, { history: false })} format={(v) => `${Math.round(v * 100)}%`} />
            <label className="flex items-start gap-2.5 rounded-xl bg-white/[0.04] p-3 ring-1 ring-white/10">
              <input type="checkbox" checked={a.ducking} onChange={(e) => setAudio({ ducking: e.target.checked })} className="mt-0.5 h-5 w-5 accent-[#FF2E88]" />
              <span className="text-[12px] leading-snug text-white/80">
                <b>Auto-ducking</b>: la música baja al 25 % mientras habla Ceci y vuelve a subir suave en las pausas y al final.
              </span>
            </label>
          </div>
        )}
        <p className="mt-2 text-[10.5px] text-white/40">Las músicas se generan en el navegador (sin derechos de autor). Escuchá la mezcla con ▶ en la barra de la pizarra.</p>
      </Section>

      {/* 5 · movimiento */}
      <Section title="Movimiento y duración">
        <div className="space-y-3">
          <div>
            <span className="mb-1 block text-[11px] text-white/60">Movimiento de cámara</span>
            <Segmented value={page.background.camera ?? 'none'} onChange={(camera: CameraKey) => setBackground({ camera })} options={(Object.keys(CAMERAS) as CameraKey[]).map((k) => ({ value: k, label: CAMERAS[k] }))} />
          </div>
          {isVideo && (
            <div className="rounded-xl bg-white/[0.02] p-3 ring-1 ring-white/10">
              <span className="mb-2 block text-[10.5px] font-semibold uppercase tracking-wider text-white/45">Recorte y velocidad del video</span>
              <VideoTrim />
            </div>
          )}
          {a.voice || isVideo ? (
            <p className="text-[11px] text-white/50">Duración del Reel: {fmt(duration)} (la marca {a.voice ? 'la voz + 1,5 s de cierre' : 'el clip recortado'}).</p>
          ) : (
            <Slider label="Duración del Reel" value={a.duration} min={3} max={90} step={1} onStart={checkpoint} onChange={(d) => setAudio({ duration: d }, { history: false })} format={(v) => `${Math.round(v)} s`} />
          )}
          <div className="grid grid-cols-2 gap-2">
            <button onClick={animateAll} className="flex items-center justify-center gap-1.5 rounded-xl bg-white/[0.06] py-2.5 text-[12px] font-semibold text-white ring-1 ring-white/10">
              <Clapperboard className="h-4 w-4" /> Animar stickers
            </button>
            <button
              onClick={() => mutatePage((pg) => pg.layers.forEach((l) => (l.anim = 'none')))}
              className="rounded-xl bg-white/[0.04] py-2.5 text-[12px] font-semibold text-white/70 ring-1 ring-white/10"
            >
              Sin animaciones
            </button>
          </div>
          <p className="text-[10.5px] leading-snug text-white/40">
            Cada sticker tiene su animación de entrada ({Object.values(ANIMS).slice(1).join(', ')}) en el Inspector. Probala con ▶ y exportala con “Exportar video”.
          </p>
        </div>
      </Section>
    </div>
  );
}
