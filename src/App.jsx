import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, doc, setDoc, onSnapshot } from 'firebase/firestore';

const firebaseConfig =
  typeof __firebase_config !== 'undefined' ? JSON.parse(__firebase_config) : null;
const firebaseApp = firebaseConfig ? initializeApp(firebaseConfig) : null;
const auth = firebaseApp ? getAuth(firebaseApp) : null;
const db = firebaseApp ? getFirestore(firebaseApp) : null;
const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';

/**
 * INLINE STUDIO VECTOR ICONS
 */
const Icon = ({ children, className = 'h-4 w-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="square"
    strokeLinejoin="miter"
    className={className}
    aria-hidden="true"
  >
    {children}
  </svg>
);

const Play = ({ className }) => (
  <Icon className={className}>
    <polygon points="6 4 20 12 6 20 6 4" fill="currentColor" />
  </Icon>
);
const Pause = ({ className }) => (
  <Icon className={className}>
    <rect x="6" y="4" width="4" height="16" fill="currentColor" />
    <rect x="14" y="4" width="4" height="16" fill="currentColor" />
  </Icon>
);
const Volume2 = ({ className }) => (
  <Icon className={className}>
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
    <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
    <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
  </Icon>
);
const VolumeX = ({ className }) => (
  <Icon className={className}>
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
    <line x1="23" y1="9" x2="17" y2="15" />
    <line x1="17" y1="9" x2="23" y2="15" />
  </Icon>
);
const Maximize = ({ className }) => (
  <Icon className={className}>
    <polyline points="15 3 21 3 21 9" />
    <polyline points="9 21 3 21 3 15" />
    <line x1="21" y1="3" x2="14" y2="10" />
    <line x1="3" y1="21" x2="10" y2="14" />
  </Icon>
);
const Minimize = ({ className }) => (
  <Icon className={className}>
    <polyline points="4 14 10 14 10 20" />
    <polyline points="20 10 14 10 14 4" />
    <line x1="14" y1="10" x2="21" y2="3" />
    <line x1="3" y1="21" x2="10" y2="14" />
  </Icon>
);
const ArrowUpRight = ({ className }) => (
  <Icon className={className}>
    <line x1="7" y1="17" x2="17" y2="7" />
    <polyline points="7 7 17 7 17 17" />
  </Icon>
);
const Check = ({ className }) => (
  <Icon className={className}>
    <polyline points="20 6 9 17 4 12" />
  </Icon>
);
const Copy = ({ className }) => (
  <Icon className={className}>
    <rect x="9" y="9" width="13" height="13" />
    <path d="M5 15H4V4h11v1" />
  </Icon>
);
const X = ({ className }) => (
  <Icon className={className}>
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </Icon>
);
const Upload = ({ className }) => (
  <Icon className={className}>
    <path d="M21 15v4H3v-4" />
    <polyline points="17 8 12 3 7 8" />
    <line x1="12" y1="3" x2="12" y2="15" />
  </Icon>
);
const Link2 = ({ className }) => (
  <Icon className={className}>
    <path d="M9 17H7A5 5 0 0 1 7 7h2" />
    <path d="M15 7h2a5 5 0 1 1 0 10h-2" />
    <line x1="8" y1="12" x2="16" y2="12" />
  </Icon>
);

/**
 * CENTRALIZED CONTENT & MEDIA CONFIGURATION
 */
const PORTFOLIO_CONFIG = {
  brandName: 'ABID FRMZ',
  fullName: 'Abid Khan',
  title: 'Creative Video Editor & Visual Storyteller',
  location: 'AVAILABLE WORLDWIDE / REMOTE',
  email: 'abidfrmz@gmail.com',
  whatsappNumber: '8801346967386',
  socials: [
    { label: 'INSTAGRAM', url: 'https://www.instagram.com/abidfrmz' },
    { label: 'FACEBOOK', url: 'https://www.facebook.com/abid.frmz' },
    { label: 'TWITTER', url: 'https://x.com/abidfrmz' }
  ],
  profileImage: './Image 01.jpg',
  biography:
    "I see video editing as more than just putting clips together. It's about creating a mood, telling a story, and making every second count. I love experimenting with visuals, music, and pacing to create videos that people remember.",
  capabilities: [
    { index: '01', name: 'VIDEO EDITING', subtitle: 'OFFLINE & ONLINE ASSEMBLY' },
    { index: '02', name: 'VISUAL STORYTELLING', subtitle: 'NARRATIVE ARCHITECTURE' },
    { index: '03', name: 'NARRATIVE PACING', subtitle: 'RHYTHM & TEMPORAL CONTROL' },
    { index: '04', name: 'SOUND DESIGN', subtitle: 'SONIC TEXTURE & MIXING' },
    { index: '05', name: 'COLOR GRADING', subtitle: 'LOOK DEVELOPMENT & FINISHING' },
    { index: '06', name: 'MOTION GRAPHICS', subtitle: 'KINETIC TYPOGRAPHY & COMPOSITING' },
    { index: '07', name: 'SHORT-FORM CONTENT EDITING', subtitle: 'HIGH-RETENTION VERTICAL & SOCIAL' }
  ],
  software: [
    { name: 'ADOBE PREMIERE PRO' },
    { name: 'ADOBE AFTER EFFECTS' },
    { name: 'WONDERSHARE FILMORA' },
    { name: 'ADOBE PHOTOSHOP' },
    { name: 'ADOBE ILLUSTRATOR' }
  ],
  projects: [
    {
      id: 'project-01',
      number: '01',
      format: 'LONG-FORM',
      title: '[LONG-FORM 01 — MONOLITH]',
      category: 'LONG-FORM',
      year: '2026',
      aspectRatio: '16:9',
      videoUrl:
        'https://res.cloudinary.com/qtgbzmdc/video/upload/f_mp4,vc_h264,q_auto,c_limit,w_1280/v1798469830/Long_01.mp4'
    },
    {
      id: 'project-02',
      number: '02',
      format: 'LONG-FORM',
      title: '[LONG-FORM 02 — STILLNESS IN MOTION]',
      category: 'LONG-FORM',
      year: '2026',
      aspectRatio: '16:9',
      videoUrl:
        'https://res.cloudinary.com/qtgbzmdc/video/upload/f_mp4,vc_h264,q_auto,c_limit,w_1280/v1798469913/Long_02.mp4'
    },
    {
      id: 'project-03',
      number: '03',
      format: 'REEL',
      title: '[REEL 01 — KINETIC PULSE]',
      category: 'REELS',
      year: '2026',
      aspectRatio: '9:16',
      videoUrl:
        'https://res.cloudinary.com/qtgbzmdc/video/upload/f_mp4,vc_h264,q_auto,c_limit,w_720/v1798469946/Reel_01.mp4'
    },
    {
      id: 'project-04',
      number: '04',
      format: 'REEL',
      title: '[REEL 02 — NOCTURNE CUT]',
      category: 'REELS',
      year: '2026',
      aspectRatio: '9:16',
      videoUrl:
        'https://res.cloudinary.com/qtgbzmdc/video/upload/f_mp4,vc_h264,q_auto,c_limit,w_720/v1798469955/Reel_02.mp4'
    },
    {
      id: 'project-05',
      number: '05',
      format: 'REEL',
      title: '[REEL 03 — FRAME STUDY]',
      category: 'REELS',
      year: '2026',
      aspectRatio: '9:16',
      videoUrl:
        'https://res.cloudinary.com/qtgbzmdc/video/upload/f_mp4,vc_h264,q_auto,c_limit,w_720/v1798469946/Reel_03.mp4'
    }
  ]
};

/**
 * UTILITY: TIMECODE FORMATTER (MM:SS)
 */
function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * PROFILE PHOTO REPLACEMENT MODAL
 */
function MediaReplaceModal({ isOpen, onClose, title, currentUrl = '', onApply }) {
  const [urlDraft, setUrlDraft] = useState(currentUrl);
  const fileRef = useRef(null);

  useEffect(() => {
    setUrlDraft(currentUrl || '');
  }, [currentUrl, isOpen]);

  if (!isOpen) return null;

  const handleFileChange = (file) => {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxDim = 900;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        canvas.width = width;
        canvas.height = height;
        canvas.getContext('2d').drawImage(img, 0, 0, width, height);
        onApply(canvas.toDataURL('image/jpeg', 0.8));
        onClose();
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-[#080808]/90 p-0 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg border-t sm:border border-[#F3F1ED]/25 bg-[#111111] p-6 sm:p-8 text-[#F3F1ED]"
      >
        <div className="flex items-center justify-between border-b border-[#F3F1ED]/12 pb-3">
          <span className="font-mono text-[11px] tracking-[0.22em] text-[#999999] uppercase">
            {title}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="border border-[#F3F1ED]/20 p-2 text-[#F3F1ED] hover:bg-[#F3F1ED] hover:text-[#080808] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-6 space-y-5">
          <div>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={(e) => handleFileChange(e.target.files?.[0])}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="flex w-full items-center justify-center gap-3 border border-[#F3F1ED] bg-[#F3F1ED] py-4 font-mono text-xs tracking-[0.2em] text-[#080808] hover:bg-transparent hover:text-[#F3F1ED] transition-colors cursor-pointer"
            >
              <Upload className="h-4 w-4" />
              <span>CHOOSE FROM DEVICE / GALLERY</span>
            </button>
          </div>

          <div className="relative flex items-center justify-center">
            <span className="bg-[#111111] px-3 font-mono text-[10px] tracking-[0.2em] text-[#999999]">
              OR PASTE DIRECT LINK
            </span>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-2 border border-[#F3F1ED]/20 bg-[#080808] px-3">
              <Link2 className="h-4 w-4 text-[#999999] shrink-0" />
              <input
                type="url"
                value={urlDraft}
                onChange={(e) => setUrlDraft(e.target.value)}
                placeholder="https://..."
                className="w-full bg-transparent py-3 text-sm text-[#F3F1ED] focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={() => {
                if (urlDraft.trim()) {
                  onApply(urlDraft.trim());
                  onClose();
                }
              }}
              className="w-full border border-[#F3F1ED]/30 py-3 font-mono text-xs tracking-[0.2em] text-[#F3F1ED] hover:bg-[#F3F1ED] hover:text-[#080808] transition-colors cursor-pointer"
            >
              APPLY LINK
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * INLINE VIDEO PROJECT CARD (Click video to play/pause directly — mobile-optimized)
 */
function ProjectVideoCard({ project, isActive, onActivate }) {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const progressRef = useRef(null);
  const progressFillRef = useRef(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [displaySecond, setDisplaySecond] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(false);

  const isReel = project.format === 'REEL' || project.aspectRatio === '9:16';

  // Auto-pause this video when another video starts playing
  useEffect(() => {
    if (!isActive && videoRef.current && !videoRef.current.paused) {
      videoRef.current.pause();
    }
  }, [isActive]);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(document.fullscreenElement === containerRef.current);
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused) {
      onActivate(project.id);
      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          // If browser blocks unmuted autoplay, retry muted
          video.muted = true;
          setIsMuted(true);
          video.play().catch(() => {});
        });
      }
    } else {
      video.pause();
    }
  }, [onActivate, project.id]);

  const toggleMute = useCallback((e) => {
    e.stopPropagation();
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !video.muted;
    video.muted = nextMuted;
    setIsMuted(nextMuted);
  }, []);

  const handleTimeUpdate = useCallback((e) => {
    const video = e.currentTarget;
    const ct = video.currentTime;
    const dur = video.duration;
    // Direct DOM update for silky-smooth progress bar (zero React re-render lag)
    if (progressFillRef.current && dur > 0) {
      progressFillRef.current.style.width = `${(ct / dur) * 100}%`;
    }
    // Only re-render React timer when the whole second changes
    const sec = Math.floor(ct);
    setDisplaySecond((prev) => (prev === sec ? prev : sec));
  }, []);

  const handleScrub = useCallback((e) => {
    e.stopPropagation();
    const bar = progressRef.current;
    const video = videoRef.current;
    if (!bar || !video || !video.duration) return;
    const rect = bar.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    video.currentTime = ratio * video.duration;
    if (progressFillRef.current) {
      progressFillRef.current.style.width = `${ratio * 100}%`;
    }
    setDisplaySecond(Math.floor(video.currentTime));
  }, []);

  const toggleFullscreen = useCallback((e) => {
    e.stopPropagation();
    const el = containerRef.current;
    const video = videoRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      if (el.requestFullscreen) {
        el.requestFullscreen().catch(() => {});
      } else if (video?.webkitEnterFullscreen) {
        // iOS Safari fallback
        video.webkitEnterFullscreen();
      }
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  return (
    <article className="flex flex-col">
      {/* Top Index & Category Metadata */}
      <div className="flex items-baseline justify-between border-b border-[#F3F1ED]/15 pb-3 mb-4">
        <span className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F3F1ED]">
          {project.number}
        </span>
        <div className="flex items-center gap-3 font-mono text-[11px] tracking-[0.2em] text-[#999999] uppercase">
          <span>{project.category}</span>
          <span className="text-[#F3F1ED]/25">/</span>
          <span>{project.year}</span>
        </div>
      </div>

      {/* Inline Video Player (No cover image, click to play/pause) */}
      <div
        ref={containerRef}
        onClick={togglePlay}
        onMouseEnter={() => setShowControls(true)}
        onMouseLeave={() => setShowControls(false)}
        className={`group relative ${
          isReel ? 'aspect-[9/16]' : 'aspect-video'
        } w-full overflow-hidden border border-[#F3F1ED]/15 bg-[#111111] select-none cursor-pointer`}
      >
        <video
          ref={videoRef}
          src={project.videoUrl}
          playsInline
          preload="metadata"
          muted={isMuted}
          onPlay={() => {
            setIsPlaying(true);
            setHasStarted(true);
          }}
          onPause={() => setIsPlaying(false)}
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
          onEnded={() => setIsPlaying(false)}
          className="h-full w-full object-cover"
        />

        {/* Corner Framing Badge */}
        <div
          className={`pointer-events-none absolute top-3 left-3 font-mono text-[10px] tracking-[0.2em] text-[#F3F1ED]/85 bg-[#080808]/80 border border-[#F3F1ED]/15 px-2.5 py-0.5 uppercase transition-opacity duration-200 ${
            isPlaying && !showControls ? 'opacity-0' : 'opacity-100'
          }`}
        >
          {isReel ? 'REEL // 9:16' : 'LONG-FORM // 16:9'}
        </div>

        {/* Center Play Button (shown when paused) */}
        {!isPlaying && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#080808]/25 transition-colors duration-200 group-hover:bg-[#080808]/10">
            <div className="flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center border border-[#F3F1ED] bg-[#080808]/80 text-[#F3F1ED] transition-colors duration-200 group-hover:bg-[#F3F1ED] group-hover:text-[#080808]">
              <Play className="h-5 w-5 sm:h-6 sm:w-6 ml-0.5" />
            </div>
          </div>
        )}

        {/* Controls Bar */}
        {hasStarted && (
          <div
            onClick={(e) => e.stopPropagation()}
            className={`absolute bottom-0 inset-x-0 flex flex-col gap-2 bg-[#080808]/90 border-t border-[#F3F1ED]/15 px-3 py-2.5 transition-opacity duration-200 ${
              isPlaying && !showControls ? 'opacity-0' : 'opacity-100'
            }`}
          >
            {/* Scrubber */}
            <div
              ref={progressRef}
              onClick={handleScrub}
              role="slider"
              aria-label="Video timeline scrubber"
              aria-valuemin={0}
              aria-valuemax={Math.round(duration)}
              aria-valuenow={displaySecond}
              tabIndex={0}
              className="relative h-3 w-full flex items-center cursor-pointer"
            >
              <div className="h-[2px] w-full bg-[#F3F1ED]/25">
                <div
                  ref={progressFillRef}
                  className="h-full bg-[#F3F1ED]"
                  style={{ width: '0%' }}
                />
              </div>
            </div>

            {/* Buttons Row */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={isPlaying ? 'Pause' : 'Play'}
                  className="text-[#F3F1ED] hover:text-[#C7C7C7] cursor-pointer"
                >
                  {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={isMuted ? 'Unmute' : 'Mute'}
                  className="text-[#F3F1ED] hover:text-[#C7C7C7] cursor-pointer"
                >
                  {isMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                </button>
                <span className="font-mono text-[10px] tracking-[0.12em] text-[#999999]">
                  {formatTime(displaySecond)} / {formatTime(duration)}
                </span>
              </div>

              <button
                type="button"
                onClick={toggleFullscreen}
                aria-label="Toggle fullscreen"
                className="text-[#F3F1ED] hover:text-[#C7C7C7] cursor-pointer"
              >
                {isFullscreen ? (
                  <Minimize className="h-3.5 w-3.5" />
                ) : (
                  <Maximize className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Project Title */}
      <h3 className="mt-4 font-display text-lg sm:text-xl font-bold tracking-tight text-[#F3F1ED]">
        {project.title}
      </h3>
    </article>
  );
}

/**
 * MAIN APPLICATION: ABID FRMZ PORTFOLIO
 */
function App() {
  const [user, setUser] = useState(null);
  const [config, setConfig] = useState(PORTFOLIO_CONFIG);
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [activeVideoId, setActiveVideoId] = useState(null);
  const scrollBarRef = useRef(null);

  const [heroHeadline, setHeroHeadline] = useState('I make every frame matter.');
  const [heroSubtext, setHeroSubtext] = useState(
    'Creative Video Editor crafting visual stories through rhythm, emotion and precision.'
  );

  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [profileLoadError, setProfileLoadError] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [inquiryBrief, setInquiryBrief] = useState('');

  // Optional Firebase Auth & Firestore sync
  useEffect(() => {
    if (!auth) return;
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.error('Auth initialization error:', err);
      }
    };
    initAuth();
    return onAuthStateChanged(auth, setUser);
  }, []);

  useEffect(() => {
    if (!user || !db) return;
    const docRef = doc(db, 'artifacts', appId, 'public', 'data', 'portfolio_settings', 'main');
    return onSnapshot(
      docRef,
      (snapshot) => {
        if (!snapshot.exists()) return;
        const data = snapshot.data();
        if (typeof data.heroHeadline === 'string') setHeroHeadline(data.heroHeadline);
        if (typeof data.heroSubtext === 'string') setHeroSubtext(data.heroSubtext);
        if (data.configJson) {
          try {
            const parsed = JSON.parse(data.configJson);
            if (parsed.profileImage) {
              setConfig((prev) => ({ ...prev, profileImage: parsed.profileImage }));
            }
          } catch (e) {
            console.error('Failed to parse saved config:', e);
          }
        }
      },
      (error) => console.error('Firestore read error:', error)
    );
  }, [user]);

  const updateProfileImage = useCallback(
    async (newUrl) => {
      setProfileLoadError(false);
      setConfig((prev) => ({ ...prev, profileImage: newUrl }));
      if (!user || !db) return;
      try {
        const docRef = doc(db, 'artifacts', appId, 'public', 'data', 'portfolio_settings', 'main');
        await setDoc(
          docRef,
          { configJson: JSON.stringify({ ...config, profileImage: newUrl }), updatedAt: Date.now() },
          { merge: true }
        );
      } catch (err) {
        console.error('Failed to save profile image:', err);
      }
    },
    [user, config]
  );

  // Smooth rAF-throttled scroll progress bar (no React re-render on scroll)
  useEffect(() => {
    let ticking = false;
    const updateScroll = () => {
      if (scrollBarRef.current) {
        const docHeight =
          document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const pct =
          docHeight <= 0 ? 0 : Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100));
        scrollBarRef.current.style.width = `${pct}%`;
      }
      ticking = false;
    };
    const onScroll = () => {
      if (!ticking) {
        requestAnimationFrame(updateScroll);
        ticking = true;
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const categories = ['ALL', 'LONG-FORM', 'REELS'];

  const longFormProjects = useMemo(
    () => config.projects.filter((p) => p.format === 'LONG-FORM'),
    [config.projects]
  );

  const reelProjects = useMemo(
    () => config.projects.filter((p) => p.format === 'REEL'),
    [config.projects]
  );

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText(config.email).catch(() => {});
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2200);
  };

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#080808] text-[#F3F1ED] selection:bg-[#F3F1ED] selection:text-[#080808] overflow-x-hidden">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500&family=Syne:wght@600;700;800&display=swap');
        .font-display { font-family: 'Syne', sans-serif; }
        .font-sans { font-family: 'Inter', sans-serif; }
        .font-mono { font-family: 'JetBrains Mono', monospace; }
      `}</style>

      {/* Sticky Editorial Top Navigation */}
      <header className="sticky top-0 z-50 border-b border-[#F3F1ED]/12 bg-[#080808]">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-5 sm:px-10 py-4">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="font-display text-lg sm:text-xl font-extrabold tracking-[-0.03em] text-[#F3F1ED] uppercase cursor-pointer"
          >
            {config.brandName}
          </button>

          <nav aria-label="Primary Navigation" className="flex items-center gap-4 sm:gap-8">
            <button
              type="button"
              onClick={() => scrollToSection('work')}
              className="hidden sm:inline font-mono text-xs tracking-[0.2em] text-[#999999] hover:text-[#F3F1ED] transition-colors uppercase cursor-pointer"
            >
              WORK
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('capabilities')}
              className="hidden md:inline font-mono text-xs tracking-[0.2em] text-[#999999] hover:text-[#F3F1ED] transition-colors uppercase cursor-pointer"
            >
              SERVICES
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('about')}
              className="hidden sm:inline font-mono text-xs tracking-[0.2em] text-[#999999] hover:text-[#F3F1ED] transition-colors uppercase cursor-pointer"
            >
              ABOUT
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('contact')}
              className="font-mono text-xs tracking-[0.2em] text-[#F3F1ED] hover:text-[#C7C7C7] transition-colors uppercase cursor-pointer"
            >
              CONTACT
            </button>
          </nav>
        </div>

        {/* Scroll Progress Line */}
        <div className="h-[1px] w-full bg-transparent">
          <div ref={scrollBarRef} className="h-full bg-[#F3F1ED]/70" style={{ width: '0%' }} />
        </div>
      </header>

      <main className="font-sans">
        {/* HERO */}
        <section className="mx-auto max-w-[1440px] px-5 sm:px-10 pt-14 sm:pt-24 pb-16 sm:pb-24">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-10">
            <div className="max-w-4xl">
              <p className="mb-5 font-mono text-xs tracking-[0.24em] text-[#999999] uppercase">
                {config.title}
              </p>
              <h1 className="font-display text-5xl sm:text-7xl lg:text-[6rem] font-extrabold tracking-[-0.04em] leading-[0.94] text-[#F3F1ED]">
                {heroHeadline}
              </h1>
            </div>

            <div className="flex flex-col gap-6 lg:items-end">
              <p className="max-w-sm text-base leading-relaxed text-[#999999] lg:text-right">
                {heroSubtext}
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => scrollToSection('work')}
                  className="flex items-center gap-2 border border-[#F3F1ED] bg-[#F3F1ED] px-6 py-3.5 font-mono text-xs tracking-[0.2em] text-[#080808] hover:bg-transparent hover:text-[#F3F1ED] transition-colors uppercase cursor-pointer"
                >
                  <span>WATCH WORK</span>
                  <ArrowUpRight className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => scrollToSection('contact')}
                  className="border border-[#F3F1ED]/25 px-6 py-3.5 font-mono text-xs tracking-[0.2em] text-[#F3F1ED] hover:border-[#F3F1ED] transition-colors uppercase cursor-pointer"
                >
                  CONTACT
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* SELECTED WORK (Click videos to play directly — no separate page) */}
        <section
          id="work"
          className="border-t border-[#F3F1ED]/12 bg-[#080808] py-16 sm:py-24"
        >
          <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#F3F1ED]/12">
              <h2 className="font-display text-4xl sm:text-5xl font-extrabold tracking-[-0.03em] text-[#F3F1ED]">
                Selected Work
              </h2>

              <div className="flex flex-wrap items-center gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3.5 py-2 font-mono text-[11px] tracking-[0.2em] uppercase transition-colors cursor-pointer ${
                      selectedCategory === cat
                        ? 'border border-[#F3F1ED] bg-[#F3F1ED] text-[#080808]'
                        : 'border border-[#F3F1ED]/15 bg-[#111111] text-[#999999] hover:text-[#F3F1ED]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* 2 LONG-FORM WIDESCREEN VIDEOS (16:9) */}
            {(selectedCategory === 'ALL' || selectedCategory === 'LONG-FORM') &&
              longFormProjects.length > 0 && (
                <div className="mt-12 sm:mt-14">
                  <div className="mb-6 flex items-center justify-between">
                    <span className="font-mono text-xs tracking-[0.24em] text-[#C7C7C7] uppercase">
                      LONG-FORM ({String(longFormProjects.length).padStart(2, '0')})
                    </span>
                    <span className="font-mono text-[11px] tracking-[0.2em] text-[#999999]">
                      16:9
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-12">
                    {longFormProjects.map((project) => (
                      <ProjectVideoCard
                        key={project.id}
                        project={project}
                        isActive={activeVideoId === project.id}
                        onActivate={setActiveVideoId}
                      />
                    ))}
                  </div>
                </div>
              )}

            {/* 3 SHORT-FORM VERTICAL REELS (9:16) */}
            {(selectedCategory === 'ALL' || selectedCategory === 'REELS') &&
              reelProjects.length > 0 && (
                <div
                  className={
                    selectedCategory === 'ALL'
                      ? 'mt-16 sm:mt-24 border-t border-[#F3F1ED]/12 pt-12 sm:pt-16'
                      : 'mt-12 sm:mt-14'
                  }
                >
                  <div className="mb-6 flex items-center justify-between">
                    <span className="font-mono text-xs tracking-[0.24em] text-[#C7C7C7] uppercase">
                      SHORT-FORM ({String(reelProjects.length).padStart(2, '0')})
                    </span>
                    <span className="font-mono text-[11px] tracking-[0.2em] text-[#999999]">
                      9:16
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-10">
                    {reelProjects.map((project) => (
                      <ProjectVideoCard
                        key={project.id}
                        project={project}
                        isActive={activeVideoId === project.id}
                        onActivate={setActiveVideoId}
                      />
                    ))}
                  </div>
                </div>
              )}
          </div>
        </section>

        {/* SERVICES */}
        <section
          id="capabilities"
          className="border-t border-[#F3F1ED]/12 bg-[#111111] py-16 sm:py-24"
        >
          <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
            <div className="pb-8 border-b border-[#F3F1ED]/12">
              <h2 className="font-display text-4xl sm:text-5xl font-extrabold tracking-[-0.03em] text-[#F3F1ED]">
                Services
              </h2>
            </div>

            <div className="divide-y divide-[#F3F1ED]/12">
              {config.capabilities.map((cap) => (
                <div
                  key={cap.index}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 py-5 sm:py-6"
                >
                  <div className="flex items-baseline gap-5">
                    <span className="font-mono text-xs tracking-[0.2em] text-[#999999]">
                      {cap.index}
                    </span>
                    <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F3F1ED]">
                      {cap.name}
                    </h3>
                  </div>
                  <div className="font-mono text-[11px] tracking-[0.2em] text-[#999999] uppercase sm:text-right">
                    {cap.subtitle}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ABOUT */}
        <section
          id="about"
          className="border-t border-[#F3F1ED]/12 bg-[#080808] py-16 sm:py-24"
        >
          <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
              <div className="lg:col-span-5">
                <div className="relative aspect-[4/5] w-full overflow-hidden border border-[#F3F1ED]/15 bg-[#111111]">
                  {!profileLoadError && config.profileImage ? (
                    <img
                      src={config.profileImage}
                      alt={config.fullName}
                      onError={() => setProfileLoadError(true)}
                      className="h-full w-full object-cover contrast-105"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center">
                      <span className="font-mono text-xs tracking-[0.22em] text-[#999999] uppercase">
                        PORTRAIT
                      </span>
                      <button
                        type="button"
                        onClick={() => setProfileModalOpen(true)}
                        className="mt-5 flex items-center gap-2 border border-[#F3F1ED] bg-[#F3F1ED] px-5 py-3 font-mono text-xs tracking-[0.2em] text-[#080808] uppercase cursor-pointer"
                      >
                        <Upload className="h-4 w-4" />
                        <span>LOAD PHOTO</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="lg:col-span-7">
                <h2 className="font-display text-4xl sm:text-6xl font-extrabold tracking-[-0.03em] text-[#F3F1ED]">
                  {config.fullName}
                </h2>

                <p className="mt-6 max-w-2xl text-lg sm:text-xl leading-relaxed text-[#C7C7C7]">
                  {config.biography}
                </p>

                <div className="mt-10 border-t border-[#F3F1ED]/12 pt-8">
                  <span className="font-mono text-[11px] tracking-[0.22em] text-[#999999] uppercase">
                    SOFTWARE
                  </span>
                  <div className="mt-4 flex flex-wrap gap-3">
                    {config.software.map((sw) => (
                      <span
                        key={sw.name}
                        className="border border-[#F3F1ED]/15 bg-[#111111] px-4 py-2 font-mono text-xs tracking-[0.15em] text-[#F3F1ED]"
                      >
                        {sw.name}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CONTACT & FOOTER */}
        <section
          id="contact"
          className="border-t border-[#F3F1ED]/15 bg-[#111111] pt-16 sm:pt-24 pb-12"
        >
          <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pb-20">
              <div className="lg:col-span-7">
                <span className="font-mono text-xs tracking-[0.25em] text-[#999999] uppercase">
                  04 // CONTACT
                </span>
                <h2 className="mt-4 font-display text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-[-0.03em] leading-[0.98] text-[#F3F1ED]">
                  HAVE A VIDEO PROJECT?
                </h2>
                <p className="mt-6 max-w-xl text-lg sm:text-xl text-[#999999]">
                  Send me a message and let's bring your idea to life.
                </p>

                <div className="mt-10 flex flex-wrap items-center gap-4">
                  <a
                    href={`mailto:${config.email}`}
                    className="font-display text-2xl sm:text-3xl font-bold underline decoration-[#F3F1ED]/30 underline-offset-8 hover:decoration-[#F3F1ED] transition-colors"
                  >
                    {config.email}
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="flex items-center gap-2 border border-[#F3F1ED]/25 px-4 py-2 font-mono text-xs tracking-[0.18em] text-[#F3F1ED] hover:border-[#F3F1ED] transition-colors cursor-pointer"
                  >
                    {copiedEmail ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        <span>COPIED</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>COPY EMAIL</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="mt-12 flex flex-wrap gap-4 border-t border-[#F3F1ED]/12 pt-8">
                  {config.socials.map((soc) => (
                    <a
                      key={soc.label}
                      href={soc.url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-4 border border-[#F3F1ED]/25 bg-[#080808] px-6 py-4 font-display text-lg font-bold text-[#F3F1ED] uppercase transition-colors duration-200 hover:border-[#F3F1ED] hover:bg-[#F3F1ED] hover:text-[#080808]"
                    >
                      <span>{soc.label}</span>
                      <ArrowUpRight className="h-5 w-5" />
                    </a>
                  ))}
                </div>
              </div>

              {/* Quick WhatsApp Message Box (No shadow) */}
              <div className="lg:col-span-5 relative flex flex-col justify-between border border-[#F3F1ED]/20 bg-[#080808] p-7 sm:p-10">
                <span className="pointer-events-none absolute top-0 left-0 h-3 w-3 border-t border-l border-[#F3F1ED]/60" />
                <span className="pointer-events-none absolute top-0 right-0 h-3 w-3 border-t border-r border-[#F3F1ED]/60" />
                <span className="pointer-events-none absolute bottom-0 left-0 h-3 w-3 border-b border-l border-[#F3F1ED]/60" />
                <span className="pointer-events-none absolute bottom-0 right-0 h-3 w-3 border-b border-r border-[#F3F1ED]/60" />

                <div>
                  <div className="flex items-center justify-between border-b border-[#F3F1ED]/12 pb-4">
                    <span className="font-mono text-[10px] tracking-[0.24em] text-[#999999] uppercase">
                      DIRECT MESSAGE // WHATSAPP
                    </span>
                    <span className="flex items-center gap-2 font-mono text-[10px] tracking-[0.18em] text-[#F3F1ED] uppercase">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                      ONLINE
                    </span>
                  </div>

                  <h3 className="mt-6 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F3F1ED]">
                    Brief your edit.
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#999999]">
                    Drop your idea below and hit send—it opens straight in WhatsApp.
                  </p>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const text = encodeURIComponent(`Hi Abid,\n\n${inquiryBrief}`);
                    window.open(`https://wa.me/${config.whatsappNumber}?text=${text}`, '_blank');
                  }}
                  className="mt-7 flex flex-col gap-5"
                >
                  <textarea
                    rows={5}
                    required
                    value={inquiryBrief}
                    onChange={(e) => setInquiryBrief(e.target.value)}
                    placeholder="Short-form reels, long-form video, timeline, or links..."
                    className="w-full resize-none border border-[#F3F1ED]/15 bg-[#111111]/80 p-4 text-sm leading-relaxed text-[#F3F1ED] placeholder:text-[#999999]/60 focus:border-[#F3F1ED] focus:bg-[#111111] focus:outline-none transition-colors"
                  />

                  <button
                    type="submit"
                    className="flex w-full items-center justify-between border border-[#F3F1ED] bg-[#F3F1ED] px-6 py-4 font-mono text-xs font-medium tracking-[0.2em] text-[#080808] uppercase transition-colors duration-200 hover:bg-transparent hover:text-[#F3F1ED] cursor-pointer"
                  >
                    <span>START WHATSAPP CHAT</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </button>
                </form>
              </div>
            </div>

            <footer className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-[#F3F1ED]/12 pt-8 font-mono text-[11px] tracking-[0.2em] text-[#999999] uppercase">
              <span>
                © {new Date().getFullYear()} {config.brandName} — {config.fullName}
              </span>
              <span>ALL FRAMES RESERVED // EDITORIAL PORTFOLIO</span>
            </footer>
          </div>
        </section>
      </main>

      <MediaReplaceModal
        isOpen={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        title="Replace Portrait Photo (Image 01.jpg)"
        currentUrl={config.profileImage}
        onApply={updateProfileImage}
      />
    </div>
  );
}

export default App;
