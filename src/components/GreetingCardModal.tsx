import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Code2, Copy, Download, Gift, Image as ImageIcon, Link2, Sparkles, X } from 'lucide-react';
import {
  buildShareableCardUrl,
  CARD_LANGUAGES,
  CARD_OCCASIONS,
  CARD_THEMES,
  generateCodeArtText,
  getOccasionHeadline,
  MESSAGE_PRESETS,
  type CardLanguage,
  type CardOccasion,
  type CardThemeId,
  type HolidayCardConfig,
} from '../utils/greetingCard';
import { canvasToPngBlob, renderGreetingCardCanvas } from '../utils/greetingCardCanvas';

interface GreetingCardModalProps {
  open: boolean;
  config: HolidayCardConfig;
  isSharedView: boolean;
  onChangeConfig: (next: HolidayCardConfig) => void;
  onExitSharedView: () => void;
  onClose: () => void;
}

type CopyFeedback = 'code' | 'link' | 'image' | 'download' | null;

async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export const GreetingCardModal: React.FC<GreetingCardModalProps> = ({
  open,
  config,
  isSharedView,
  onChangeConfig,
  onExitSharedView,
  onClose,
}) => {
  const [previewTab, setPreviewTab] = useState<'visual' | 'code'>('visual');
  const [feedback, setFeedback] = useState<CopyFeedback>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const feedbackTimerRef = useRef<number | null>(null);

  const codeArtText = useMemo(() => generateCodeArtText(config), [config]);

  const showFeedback = (kind: CopyFeedback) => {
    setFeedback(kind);
    if (feedbackTimerRef.current !== null) {
      window.clearTimeout(feedbackTimerRef.current);
    }
    feedbackTimerRef.current = window.setTimeout(() => {
      setFeedback(null);
    }, 2200);
  };

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current !== null) {
        window.clearTimeout(feedbackTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!open || previewTab !== 'visual' || !canvasRef.current) return;
    let cancelled = false;
    const canvas = canvasRef.current;
    void renderGreetingCardCanvas(canvas, config).then(() => {
      if (cancelled) return;
    });
    return () => {
      cancelled = true;
    };
  }, [open, previewTab, config]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const updateField = <K extends keyof HolidayCardConfig>(
    key: K,
    value: HolidayCardConfig[K]
  ) => {
    onChangeConfig({ ...config, [key]: value });
  };

  const handleCopyCodeArt = async () => {
    const ok = await copyTextToClipboard(codeArtText);
    if (ok) showFeedback('code');
  };

  const handleCopyShareLink = async () => {
    const base = `${window.location.origin}${window.location.pathname}`;
    const shareUrl = buildShareableCardUrl(base, config);
    const ok = await copyTextToClipboard(shareUrl);
    if (ok) showFeedback('link');
  };

  const getRenderedCanvas = async (): Promise<HTMLCanvasElement> => {
    if (canvasRef.current) {
      await renderGreetingCardCanvas(canvasRef.current, config);
      return canvasRef.current;
    }
    const offscreen = document.createElement('canvas');
    await renderGreetingCardCanvas(offscreen, config);
    return offscreen;
  };

  const handleDownloadPng = async () => {
    const canvas = await getRenderedCanvas();
    const blob = await canvasToPngBlob(canvas);
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const safeName = (config.recipient.trim() || 'holiday')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    a.href = url;
    a.download = `code-holiday-card-${safeName || 'greeting'}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showFeedback('download');
  };

  const handleCopyImage = async () => {
    const canvas = await getRenderedCanvas();
    const blob = await canvasToPngBlob(canvas);
    if (!blob) return;
    const ClipboardItemCtor = (window as unknown as { ClipboardItem?: typeof ClipboardItem })
      .ClipboardItem;
    if (navigator.clipboard?.write && ClipboardItemCtor) {
      try {
        await navigator.clipboard.write([new ClipboardItemCtor({ 'image/png': blob })]);
        showFeedback('image');
        return;
      } catch {
        // Fall back to downloading the PNG if browser blocks image clipboard write
      }
    }
    await handleDownloadPng();
  };

  const headline = getOccasionHeadline(config.occasion);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Holiday Code Greeting Card Studio"
      data-testid="greeting-card-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-md sm:p-5"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-neutral-950/95 text-white shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/30">
              {isSharedView ? <Sparkles className="h-4 w-4" /> : <Gift className="h-4 w-4" />}
            </span>
            <div className="min-w-0">
              <h2 className="truncate text-sm font-semibold tracking-tight text-white sm:text-base">
                {isSharedView
                  ? `Holiday Code Card for ${config.recipient || 'You'}`
                  : 'Holiday Code-Art Card Studio'}
              </h2>
              <p className="truncate text-[11px] text-white/55">
                {isSharedView
                  ? `${headline} — From ${config.sender || 'Santa.dev'}`
                  : 'Customize & share as code art, link, or PNG image'}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {/* Preview Switcher */}
            <div
              role="tablist"
              aria-label="Card preview format"
              className="flex rounded-lg border border-white/12 bg-white/5 p-0.5 text-[11px]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={previewTab === 'visual'}
                onClick={() => setPreviewTab('visual')}
                className={`flex items-center gap-1 rounded-md px-2 py-1 font-medium transition-colors ${
                  previewTab === 'visual'
                    ? 'bg-white/15 text-white'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                <ImageIcon className="h-3 w-3" />
                <span className="hidden sm:inline">Visual Card</span>
                <span className="sm:hidden">Card</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={previewTab === 'code'}
                onClick={() => setPreviewTab('code')}
                className={`flex items-center gap-1 rounded-md px-2 py-1 font-medium transition-colors ${
                  previewTab === 'code'
                    ? 'bg-white/15 text-white'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                <Code2 className="h-3 w-3" />
                <span className="hidden sm:inline">Code Art</span>
                <span className="sm:hidden">Code</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close greeting card studio"
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/6 text-white/70 transition-colors hover:bg-white/14 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div
          className={`grid flex-1 gap-4 overflow-y-auto p-4 sm:p-5 ${
            isSharedView ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-[1.25fr_1fr]'
          }`}
        >
          {/* Preview + Share Actions */}
          <div className="flex min-w-0 flex-col gap-3">
            <div className="relative overflow-hidden rounded-xl border border-white/12 bg-black">
              {previewTab === 'visual' ? (
                <canvas
                  ref={canvasRef}
                  data-testid="greeting-card-canvas"
                  aria-label={`Visual holiday code-art greeting card for ${config.recipient}`}
                  className="block aspect-video w-full"
                />
              ) : (
                <pre
                  data-testid="greeting-card-code-preview"
                  className="max-h-[340px] overflow-auto p-4 font-mono text-[11px] leading-relaxed text-emerald-200/95 sm:text-xs"
                >
                  {codeArtText}
                </pre>
              )}
            </div>

            {/* Share & Copy Action Strip */}
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              <button
                type="button"
                onClick={handleCopyCodeArt}
                data-testid="copy-code-art-btn"
                className={`flex h-9 items-center justify-center gap-1.5 rounded-lg px-2.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  feedback === 'code'
                    ? 'bg-emerald-500/25 text-emerald-200 ring-1 ring-emerald-400/50'
                    : 'bg-emerald-500/18 text-emerald-200 ring-1 ring-emerald-400/35 hover:bg-emerald-500/28'
                }`}
              >
                {feedback === 'code' ? (
                  <>
                    <Check className="h-3.5 w-3.5 shrink-0" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 shrink-0" />
                    <span>Copy Code</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleCopyShareLink}
                data-testid="copy-share-link-btn"
                className={`flex h-9 items-center justify-center gap-1.5 rounded-lg px-2.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  feedback === 'link'
                    ? 'bg-amber-400/25 text-amber-200 ring-1 ring-amber-300/50'
                    : 'bg-white/8 text-white/90 ring-1 ring-white/12 hover:bg-white/14'
                }`}
              >
                {feedback === 'link' ? (
                  <>
                    <Check className="h-3.5 w-3.5 shrink-0" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Link2 className="h-3.5 w-3.5 shrink-0" />
                    <span>Copy Link</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleCopyImage}
                data-testid="copy-image-btn"
                className={`flex h-9 items-center justify-center gap-1.5 rounded-lg px-2.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  feedback === 'image'
                    ? 'bg-sky-400/25 text-sky-200 ring-1 ring-sky-300/50'
                    : 'bg-white/8 text-white/90 ring-1 ring-white/12 hover:bg-white/14'
                }`}
              >
                {feedback === 'image' ? (
                  <>
                    <Check className="h-3.5 w-3.5 shrink-0" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <ImageIcon className="h-3.5 w-3.5 shrink-0" />
                    <span>Copy PNG</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleDownloadPng}
                data-testid="download-png-btn"
                className={`flex h-9 items-center justify-center gap-1.5 rounded-lg px-2.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  feedback === 'download'
                    ? 'bg-sky-400/25 text-sky-200 ring-1 ring-sky-300/50'
                    : 'bg-white/8 text-white/90 ring-1 ring-white/12 hover:bg-white/14'
                }`}
              >
                {feedback === 'download' ? (
                  <>
                    <Check className="h-3.5 w-3.5 shrink-0" />
                    <span>Saved!</span>
                  </>
                ) : (
                  <>
                    <Download className="h-3.5 w-3.5 shrink-0" />
                    <span>Save PNG</span>
                  </>
                )}
              </button>
            </div>

            {isSharedView && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/4 px-3.5 py-2.5">
                <span className="text-xs text-white/70">
                  Want to send a personalized code card back?
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onExitSharedView}
                    className="rounded-lg bg-emerald-500/20 px-3 py-1.5 text-xs font-medium text-emerald-200 ring-1 ring-emerald-400/40 transition-colors hover:bg-emerald-500/30"
                  >
                    Customize Your Own
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-lg bg-white/8 px-3 py-1.5 text-xs font-medium text-white/85 transition-colors hover:bg-white/15"
                  >
                    View Tree
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Customization Form (Studio Mode) */}
          {!isSharedView && (
            <div className="flex flex-col gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
              <div className="grid grid-cols-2 gap-2.5">
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] font-medium text-white/60">To (Recipient)</span>
                  <input
                    type="text"
                    maxLength={40}
                    value={config.recipient}
                    onChange={(e) => updateField('recipient', e.target.value)}
                    placeholder="World"
                    className="h-9 rounded-lg border border-white/12 bg-black/70 px-2.5 text-xs text-white placeholder:text-white/30 focus:border-emerald-400/60 focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-[11px] font-medium text-white/60">From (Sender)</span>
                  <input
                    type="text"
                    maxLength={40}
                    value={config.sender}
                    onChange={(e) => updateField('sender', e.target.value)}
                    placeholder="Santa.dev"
                    className="h-9 rounded-lg border border-white/12 bg-black/70 px-2.5 text-xs text-white placeholder:text-white/30 focus:border-emerald-400/60 focus:outline-none"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] font-medium text-white/60">Occasion</span>
                  <select
                    value={config.occasion}
                    onChange={(e) => updateField('occasion', e.target.value as CardOccasion)}
                    className="h-9 cursor-pointer rounded-lg border border-white/12 bg-black/70 px-2 text-xs text-white focus:border-emerald-400/60 focus:outline-none"
                  >
                    {CARD_OCCASIONS.map((occ) => (
                      <option key={occ.id} value={occ.id} className="bg-neutral-950 text-white">
                        {occ.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-[11px] font-medium text-white/60">Code Language</span>
                  <select
                    value={config.language}
                    onChange={(e) => updateField('language', e.target.value as CardLanguage)}
                    className="h-9 cursor-pointer rounded-lg border border-white/12 bg-black/70 px-2 text-xs text-white focus:border-emerald-400/60 focus:outline-none"
                  >
                    {CARD_LANGUAGES.map((lang) => (
                      <option key={lang.id} value={lang.id} className="bg-neutral-950 text-white">
                        {lang.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {/* Theme Selector */}
              <div className="flex flex-col gap-1.5">
                <span className="text-[11px] font-medium text-white/60">Card Theme</span>
                <div className="grid grid-cols-3 gap-1.5">
                  {CARD_THEMES.map((t) => {
                    const active = config.theme === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => updateField('theme', t.id as CardThemeId)}
                        className={`flex items-center justify-center gap-1.5 rounded-lg border px-2 py-1.5 text-[11px] font-medium transition-colors ${
                          active
                            ? 'border-white/40 bg-white/14 text-white'
                            : 'border-white/10 bg-black/50 text-white/65 hover:border-white/25 hover:text-white'
                        }`}
                      >
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: t.accent }}
                          aria-hidden="true"
                        />
                        <span className="truncate">{t.label.split(' ')[0]}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Holiday Message */}
              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-medium text-white/60">Custom Holiday Message</span>
                <textarea
                  rows={2}
                  maxLength={140}
                  value={config.message}
                  onChange={(e) => updateField('message', e.target.value)}
                  placeholder="Write your holiday code wish..."
                  className="resize-none rounded-lg border border-white/12 bg-black/70 px-2.5 py-2 text-xs leading-relaxed text-white placeholder:text-white/30 focus:border-emerald-400/60 focus:outline-none"
                />
              </label>

              {/* Quick Dev Wish Presets */}
              <div className="flex flex-col gap-1.5">
                <span className="text-[11px] font-medium text-white/50">Quick Dev Wishes</span>
                <div className="flex flex-wrap gap-1.5">
                  {MESSAGE_PRESETS.map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => updateField('message', preset)}
                      className="rounded-md border border-white/10 bg-white/5 px-2 py-1 text-left text-[11px] text-white/75 transition-colors hover:border-white/25 hover:bg-white/10 hover:text-white"
                    >
                      {idx === 0
                        ? 'Green builds'
                        : idx === 1
                          ? 'O(1) joy'
                          : idx === 2
                            ? 'Smooth deploys'
                            : 'Clean code'}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
