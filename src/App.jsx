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
 * ============================================================================
 * INLINE STUDIO VECTOR ICONS (Zero external module failure risk)
 * ============================================================================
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
const ArrowLeft = ({ className }) => (
  <Icon className={className}>
    <line x1="19" y1="12" x2="5" y2="12" />
    <polyline points="12 19 5 12 12 5" />
  </Icon>
);
const ArrowRight = ({ className }) => (
  <Icon className={className}>
    <line x1="5" y1="12" x2="19" y2="12" />
    <polyline points="12 5 19 12 12 19" />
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
const Sliders = ({ className }) => (
  <Icon className={className}>
    <line x1="4" y1="21" x2="4" y2="14" />
    <line x1="4" y1="10" x2="4" y2="3" />
    <line x1="12" y1="21" x2="12" y2="12" />
    <line x1="12" y1="8" x2="12" y2="3" />
    <line x1="20" y1="21" x2="20" y2="16" />
    <line x1="20" y1="12" x2="20" y2="3" />
    <line x1="1" y1="14" x2="7" y2="14" />
    <line x1="9" y1="8" x2="15" y2="8" />
    <line x1="17" y1="16" x2="23" y2="16" />
  </Icon>
);
const Plus = ({ className }) => (
  <Icon className={className}>
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </Icon>
);
const X = ({ className }) => (
  <Icon className={className}>
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </Icon>
);
const Send = ({ className }) => (
  <Icon className={className}>
    <line x1="22" y1="2" x2="11" y2="13" />
    <polygon points="22 2 15 22 11 13 2 9 22 2" />
  </Icon>
);
const Pencil = ({ className }) => (
  <Icon className={className}>
    <path d="M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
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
 * ============================================================================
 * CENTRALIZED CONTENT & MEDIA CONFIGURATION (PORTFOLIO_CONFIG)
 * ============================================================================
 * Edit this single object to update your personal details, showreel, projects,
 * capabilities, software, and social links across the entire website.
 * No fake clients, awards, or metrics are included—all entries use clear,
 * editorial placeholders ready for your final cut media.
 */
const PORTFOLIO_CONFIG = {
  brandName: 'ABID FRMZ',
  fullName: 'Abid Khan',
  title: 'Creative Video Editor & Visual Storyteller',
  location: 'AVAILABLE WORLDWIDE / REMOTE',
  email: 'abid@abidfrmz.com', // Replace with your actual email address
  socials: [
    { label: 'INSTAGRAM', handle: '@abidfrmz', url: 'https://instagram.com' },
    { label: 'FACEBOOK', handle: 'Abid Khan', url: 'https://facebook.com' },
    { label: 'TWITTER', handle: '@abidfrmz', url: 'https://twitter.com' }
  ],
  profileImage: './Image 01.jpg', // Your uploaded studio portrait (Image 01.jpg)
  biography:
    '[BIOGRAPHY PLACEHOLDER — Replace with 2–3 concise sentences introducing Abid Khan, your background in visual storytelling, and the types of films, commercials, or visual narratives you shape in the edit suite.]',
  creativePhilosophy:
    'Every cut is an emotional decision. Rhythm is not merely pacing—it is tension, breath, and release. I approach every timeline as an architectural space where sound, movement, and silence converge to make each frame earn its place.',
  showreel: {
    title: 'EDITOR SHOWREEL — SELECTED CUTS',
    year: '2025 / 2026',
    durationLabel: '01:24:00',
    posterUrl:
      'https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=2000&q=85',
    // Royalty-free cinematic HD stream (replace with your hosted MP4/Vimeo direct stream)
    videoUrl:
      'https://assets.mixkit.co/videos/preview/mixkit-stars-in-space-1610-large.mp4'
  },
  capabilities: [
    {
      index: '01',
      name: 'VIDEO EDITING',
      subtitle: 'OFFLINE & ONLINE ASSEMBLY',
      note: 'Precision structural assembly, multi-cam synchronization, and frame-accurate editorial finishing.'
    },
    {
      index: '02',
      name: 'VISUAL STORYTELLING',
      subtitle: 'NARRATIVE ARCHITECTURE',
      note: 'Shaping raw footage into cohesive emotional arcs with clarity, subtext, and directorial intent.'
    },
    {
      index: '03',
      name: 'NARRATIVE PACING',
      subtitle: 'RHYTHM & TEMPORAL CONTROL',
      note: 'Manipulating momentum, stillness, and cut density to sustain viewer immersion.'
    },
    {
      index: '04',
      name: 'SOUND DESIGN',
      subtitle: 'SONIC TEXTURE & MIXING',
      note: 'Foley layering, atmospheric risers, J/L-cut transitions, and dynamic stems balancing.'
    },
    {
      index: '05',
      name: 'COLOR GRADING',
      subtitle: 'LOOK DEVELOPMENT & FINISHING',
      note: 'Log-to-Rec.709 color management, shot matching, halation, and filmic contrast curves.'
    },
    {
      index: '06',
      name: 'MOTION GRAPHICS',
      subtitle: 'KINETIC TYPOGRAPHY & COMPOSITING',
      note: 'Minimalist title sequences, clean screen replacements, and bespoke editorial graphic overlays.'
    },
    {
      index: '07',
      name: 'SHORT-FORM CONTENT EDITING',
      subtitle: 'HIGH-RETENTION VERTICAL & SOCIAL',
      note: 'Tactile, fast-paced visual hooks engineered for modern vertical cinema without sacrificing craft.'
    }
  ],
  software: [
    { name: 'ADOBE PREMIERE PRO', role: 'Primary Editorial & Assembly' },
    { name: 'DAVINCI RESOLVE STUDIO', role: 'Color Grading & Finishing' },
    { name: 'ADOBE AFTER EFFECTS', role: 'Motion Design & Compositing' },
    { name: 'ADOBE AUDITION', role: 'Audio Cleanup & Stem Mastering' }
  ],
  technicalSkills: [
    'Multi-Camera Sync & Proxy Workflows',
    'RAW / LOG Color Pipeline Management',
    'Rhythmic Montage & Match-Cut Design',
    'Bespoke Soundscape & Foley Layering',
    '16:9, 2.39:1 Anamorphic & 9:16 Deliverables',
    'Frame.io & Studio Review Workflows'
  ],
  projects: [
    {
      id: 'project-01',
      number: '01',
      format: 'LONG-FORM',
      title: '[LONG-FORM 01 — MONOLITH]',
      clientPlaceholder: '[CLIENT / PRODUCTION HOUSE]',
      category: 'LONG-FORM',
      year: '2026',
      role: 'Lead Editor & Sound Designer',
      aspectRatio: '16:9',
      techniques: ['Narrative Pacing', 'Sound Design', 'Rhythmic Montage', 'Color Grading'],
      thumbnailUrl:
        'https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=1600&q=85',
      previewVideoUrl:
        'https://assets.mixkit.co/videos/preview/mixkit-set-of-plateaus-seen-from-the-heights-in-a-sunset-26070-large.mp4',
      fullVideoUrl:
        'https://assets.mixkit.co/videos/preview/mixkit-set-of-plateaus-seen-from-the-heights-in-a-sunset-26070-large.mp4',
      shortDescription:
        '[Placeholder description: A widescreen long-form visual piece built around deliberate narrative pacing, architectural framing, and immersive sound design.]',
      introduction:
        '[Project Introduction Placeholder: Outline the core story, atmosphere, and how long-form editorial restraint shaped the viewer journey.]',
      objective:
        '[Project Objective Placeholder: Distill extensive raw footage into a cohesive widescreen centerpiece with sustained emotional momentum.]',
      creativeDirection:
        '[Creative Direction Placeholder: Emphasized stark tonal contrast, negative space, and layered ambient audio transitions.]',
      editingProcess:
        '[Editing Process Placeholder: Structured the timeline around dramatic story beats using J/L-cuts and controlled pacing shifts.]',
      beforeAfter: {
        beforeLabel: 'RAW LOG FOOTAGE / ROUGH ASSEMBLY',
        afterLabel: 'FINAL GRADE & FINISHED CUT',
        beforeImage:
          'https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=1400&q=80&sat=-85&con=-20',
        afterImage:
          'https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=1400&q=85'
      },
      finalResult:
        '[Final Result Placeholder: Mastered in 4K widescreen with full stereo mix and theatrical contrast grade.]'
    },
    {
      id: 'project-02',
      number: '02',
      format: 'LONG-FORM',
      title: '[LONG-FORM 02 — STILLNESS IN MOTION]',
      clientPlaceholder: '[DIRECTOR / STUDIO]',
      category: 'LONG-FORM',
      year: '2026',
      role: 'Offline & Online Editor',
      aspectRatio: '16:9',
      techniques: ['Story Architecture', 'L-Cuts & J-Cuts', 'Film Grain Grade', 'Stem Mixing'],
      thumbnailUrl:
        'https://images.unsplash.com/photo-1478720568477-152d9b164e26?auto=format&fit=crop&w=1600&q=85',
      previewVideoUrl:
        'https://assets.mixkit.co/videos/preview/mixkit-waves-in-the-water-1164-large.mp4',
      fullVideoUrl:
        'https://assets.mixkit.co/videos/preview/mixkit-waves-in-the-water-1164-large.mp4',
      shortDescription:
        '[Placeholder description: A character-driven widescreen documentary & narrative cut crafted with subtle tension and naturalistic pacing.]',
      introduction:
        '[Project Introduction Placeholder: An intimate long-form visual narrative where reaction shots and room tone carry the emotional weight.]',
      objective:
        '[Project Objective Placeholder: Shape multi-angle footage into an engaging, seamless long-form film.]',
      creativeDirection:
        '[Creative Direction Placeholder: Deep shadow preservation, organic film texture, and unhurried visual transitions.]',
      editingProcess:
        '[Editing Process Placeholder: Refined across multiple editorial passes to tighten pacing while letting key emotional moments breathe.]',
      beforeAfter: {
        beforeLabel: 'UNGRADED CAMERA ORIGINAL',
        afterLabel: 'FINAL EDITORIAL GRADE',
        beforeImage:
          'https://images.unsplash.com/photo-1478720568477-152d9b164e26?auto=format&fit=crop&w=1400&q=80&sat=-75&con=-25',
        afterImage:
          'https://images.unsplash.com/photo-1478720568477-152d9b164e26?auto=format&fit=crop&w=1400&q=85'
      },
      finalResult:
        '[Final Result Placeholder: Delivered 4K master alongside social cutdowns.]'
    },
    {
      id: 'project-03',
      number: '03',
      format: 'REEL',
      title: '[REEL 01 — KINETIC PULSE]',
      clientPlaceholder: '[CREATIVE REEL]',
      category: 'REELS',
      year: '2026',
      role: 'Editor & Sound Designer',
      aspectRatio: '9:16',
      techniques: ['Speed Ramping', 'Whip Transitions', 'SFX Layering'],
      thumbnailUrl:
        'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1000&q=85',
      previewVideoUrl:
        'https://assets.mixkit.co/videos/preview/mixkit-man-dancing-under-changing-lights-1240-large.mp4',
      fullVideoUrl:
        'https://assets.mixkit.co/videos/preview/mixkit-man-dancing-under-changing-lights-1240-large.mp4',
      shortDescription:
        '[Vertical Reel 01: High-retention 9:16 edit engineered with percussive cuts and tactile sound risers.]',
      introduction:
        '[Reel 01 Introduction: Built for vertical cinema with an immediate opening visual hook and tight rhythmic momentum.]',
      objective:
        '[Reel 01 Objective: Maximize viewer retention from frame one without sacrificing editorial taste.]',
      creativeDirection:
        '[Reel 01 Direction: High-contrast nocturnal color palette paired with beat-locked optical transitions.]',
      editingProcess:
        '[Reel 01 Process: Synced transient audio hits to frame-accurate speed ramps and match cuts.]',
      beforeAfter: {
        beforeLabel: 'RAW VERTICAL CLIP',
        afterLabel: 'GRADED & FINISHED REEL',
        beforeImage:
          'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1000&q=80&sat=-90',
        afterImage:
          'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1000&q=85'
      },
      finalResult:
        '[Reel 01 Result: Exported in crisp 1080x1920 high-bitrate vertical master.]'
    },
    {
      id: 'project-04',
      number: '04',
      format: 'REEL',
      title: '[REEL 02 — NOCTURNE CUT]',
      clientPlaceholder: '[VISUAL REEL]',
      category: 'REELS',
      year: '2026',
      role: 'Editor & Colorist',
      aspectRatio: '9:16',
      techniques: ['Kinetic Typography', 'Match Cuts', 'Halation Grade'],
      thumbnailUrl:
        'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=1000&q=85',
      previewVideoUrl:
        'https://assets.mixkit.co/videos/preview/mixkit-aerial-view-of-city-traffic-at-night-11-large.mp4',
      fullVideoUrl:
        'https://assets.mixkit.co/videos/preview/mixkit-aerial-view-of-city-traffic-at-night-11-large.mp4',
      shortDescription:
        '[Vertical Reel 02: Fast-paced 9:16 visual storytelling blending minimal kinetic titles with fluid camera movement.]',
      introduction:
        '[Reel 02 Introduction: A concise vertical study in urban motion, typography, and rhythmic flow.]',
      objective:
        '[Reel 02 Objective: Craft a punchy, memorable 30-second vertical edit with clean editorial typography.]',
      creativeDirection:
        '[Reel 02 Direction: Swiss-inspired title overlays locked to motion-tracked camera moves.]',
      editingProcess:
        '[Reel 02 Process: Combined dynamic time-remapping with custom foley hits and analog grain.]',
      beforeAfter: {
        beforeLabel: 'UNGRADED TIMELINE',
        afterLabel: 'FINAL REEL MASTER',
        beforeImage:
          'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=1000&q=80&sat=-80',
        afterImage:
          'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=1000&q=85'
      },
      finalResult:
        '[Reel 02 Result: Delivered for Instagram Reels & YouTube Shorts in 9:16.]'
    },
    {
      id: 'project-05',
      number: '05',
      format: 'REEL',
      title: '[REEL 03 — FRAME STUDY]',
      clientPlaceholder: '[EDITORIAL REEL]',
      category: 'REELS',
      year: '2026',
      role: 'Editor & Motion Designer',
      aspectRatio: '9:16',
      techniques: ['Rhythmic Montage', 'Sound Risers', 'Film Contrast'],
      thumbnailUrl:
        'https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=1000&q=85',
      previewVideoUrl:
        'https://assets.mixkit.co/videos/preview/mixkit-stars-in-space-1610-large.mp4',
      fullVideoUrl:
        'https://assets.mixkit.co/videos/preview/mixkit-stars-in-space-1610-large.mp4',
      shortDescription:
        '[Vertical Reel 03: Atmospheric 9:16 montage showcasing sharp cut timing, texture, and dynamic audio.]',
      introduction:
        '[Reel 03 Introduction: Designed to showcase micro-pacing and seamless visual continuity in a vertical frame.]',
      objective:
        '[Reel 03 Objective: Turn raw B-roll sequences into a tight, cohesive vertical showcase.]',
      creativeDirection:
        '[Reel 03 Direction: Minimalist framing, tactile shutter sound cues, and high-contrast monochrome accents.]',
      editingProcess:
        '[Reel 03 Process: Built an audio-first rhythm track before cutting visual accents on every beat.]',
      beforeAfter: {
        beforeLabel: 'RAW CAMERA FOOTAGE',
        afterLabel: 'FINISHED REEL CUT',
        beforeImage:
          'https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=1000&q=80&sat=-80',
        afterImage:
          'https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=1000&q=85'
      },
      finalResult:
        '[Reel 03 Result: Mastered in 9:16 vertical format with custom sound design.]'
    }
  ]
};

/**
 * ============================================================================
 * UTILITY: SMPTE TIMECODE FORMATTER (HH:MM:SS:FF @ 24fps)
 * ============================================================================
 */
function formatSMPTE(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00:00:00';
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  const frames = Math.floor((seconds % 1) * 24);
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(hrs)}:${pad(mins)}:${pad(secs)}:${pad(frames)}`;
}

/**
 * ============================================================================
 * INDEXEDDB LOCAL VIDEO STORAGE (Persists uploaded videos across reloads)
 * ============================================================================
 */
const VIDEO_DB_NAME = 'abidfrmz_media_store';
const VIDEO_STORE_NAME = 'videos';

function saveVideoBlobToDB(key, file) {
  return new Promise((resolve, reject) => {
    try {
      const req = indexedDB.open(VIDEO_DB_NAME, 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(VIDEO_STORE_NAME)) {
          req.result.createObjectStore(VIDEO_STORE_NAME);
        }
      };
      req.onsuccess = () => {
        const db = req.result;
        const tx = db.transaction(VIDEO_STORE_NAME, 'readwrite');
        tx.objectStore(VIDEO_STORE_NAME).put(file, key);
        tx.oncomplete = () => resolve(`idb://${key}`);
        tx.onerror = () => reject(tx.error);
      };
      req.onerror = () => reject(req.error);
    } catch (err) {
      reject(err);
    }
  });
}

function loadVideoBlobFromDB(key) {
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(VIDEO_DB_NAME, 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(VIDEO_STORE_NAME)) {
          req.result.createObjectStore(VIDEO_STORE_NAME);
        }
      };
      req.onsuccess = () => {
        const db = req.result;
        const tx = db.transaction(VIDEO_STORE_NAME, 'readonly');
        const getReq = tx.objectStore(VIDEO_STORE_NAME).get(key);
        getReq.onsuccess = () => {
          if (getReq.result instanceof Blob) {
            resolve(URL.createObjectURL(getReq.result));
          } else {
            resolve('');
          }
        };
        getReq.onerror = () => resolve('');
      };
      req.onerror = () => resolve('');
    } catch {
      resolve('');
    }
  });
}

/**
 * ============================================================================
 * TOUCH-FRIENDLY VISUAL EDITOR COMPONENTS (NO CODING REQUIRED)
 * ============================================================================
 */
function EditableText({
  value,
  onSave,
  label = 'Text',
  multiline = false,
  isEditMode,
  children,
  className = ''
}) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(value);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  if (!isEditMode) {
    return children || <span className={className}>{value}</span>;
  }

  return (
    <>
      <span
        role="button"
        tabIndex={0}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setDraft(value);
          setOpen(true);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            e.stopPropagation();
            setDraft(value);
            setOpen(true);
          }
        }}
        className={`group/edit relative inline-block cursor-pointer border border-dashed border-[#F3F1ED]/45 bg-[#F3F1ED]/[0.04] px-1.5 py-0.5 transition-all hover:border-[#F3F1ED] hover:bg-[#F3F1ED]/10 ${className}`}
        title={`Tap to edit ${label}`}
      >
        {children || value}
        <span className="ml-2 inline-flex items-center gap-1 bg-[#F3F1ED] px-1.5 py-0.5 align-middle font-mono text-[9px] tracking-[0.15em] text-[#080808] uppercase">
          <Pencil className="h-2.5 w-2.5" />
          <span>EDIT</span>
        </span>
      </span>

      {open && (
        <div
          onClick={(e) => {
            e.stopPropagation();
            setOpen(false);
          }}
          className="fixed inset-0 z-[120] flex items-end sm:items-center justify-center bg-[#080808]/85 backdrop-blur-md p-0 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg border-t sm:border border-[#F3F1ED]/25 bg-[#111111] p-6 sm:p-8 text-[#F3F1ED] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#F3F1ED]/12 pb-3">
              <span className="font-mono text-[11px] tracking-[0.22em] text-[#999999] uppercase">
                EDITING // {label}
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="border border-[#F3F1ED]/20 p-2 text-[#F3F1ED] hover:bg-[#F3F1ED] hover:text-[#080808] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5">
              {multiline ? (
                <textarea
                  rows={5}
                  autoFocus
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  className="w-full border border-[#F3F1ED]/25 bg-[#080808] p-4 text-base leading-relaxed text-[#F3F1ED] focus:border-[#F3F1ED] focus:outline-none"
                />
              ) : (
                <input
                  type="text"
                  autoFocus
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  className="w-full border border-[#F3F1ED]/25 bg-[#080808] p-4 text-base text-[#F3F1ED] focus:border-[#F3F1ED] focus:outline-none"
                />
              )}
            </div>

            <div className="mt-5 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="border border-[#F3F1ED]/20 px-5 py-3 font-mono text-xs tracking-[0.2em] text-[#999999] hover:text-[#F3F1ED] cursor-pointer"
              >
                CANCEL
              </button>
              <button
                type="button"
                onClick={() => {
                  onSave(draft);
                  setOpen(false);
                }}
                className="flex items-center gap-2 border border-[#F3F1ED] bg-[#F3F1ED] px-6 py-3 font-mono text-xs tracking-[0.2em] text-[#080808] hover:bg-transparent hover:text-[#F3F1ED] cursor-pointer"
              >
                <Check className="h-4 w-4" />
                <span>SAVE CHANGE</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function MediaReplaceModal({
  isOpen,
  onClose,
  title = 'Replace Media',
  accept = 'image/*,video/*',
  currentUrl = '',
  onApply
}) {
  const [urlDraft, setUrlDraft] = useState(currentUrl);
  const fileRef = useRef(null);

  useEffect(() => {
    setUrlDraft(currentUrl || '');
  }, [currentUrl, isOpen]);

  if (!isOpen) return null;

  const handleFileChange = (file) => {
    if (!file) return;
    if (file.type.startsWith('image/')) {
      // Compress/encode image to DataURL so it stays saved across reloads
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
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.75);
          onApply(dataUrl);
          onClose();
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    } else {
      const blobUrl = URL.createObjectURL(file);
      const storageKey = `vid_${Date.now()}`;
      saveVideoBlobToDB(storageKey, file)
        .then((idbRef) => {
          onApply(blobUrl, idbRef);
          onClose();
        })
        .catch(() => {
          onApply(blobUrl, '');
          onClose();
        });
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[125] flex items-end sm:items-center justify-center bg-[#080808]/85 backdrop-blur-md p-0 sm:p-4"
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
              accept={accept === 'video/*' ? 'video/mp4,video/quicktime,video/webm,video/*' : accept}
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
 * ============================================================================
 * COMPONENT: MAGNETIC WRAPPER (Desktop Physics with Reduced-Motion Support)
 * ============================================================================
 */
function Magnetic({ children, strength = 0.28, className = '', onClick, as = 'div', ...props }) {
  const ref = useRef(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    if (!ref.current) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const rect = ref.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const deltaX = (e.clientX - centerX) * strength;
    const deltaY = (e.clientY - centerY) * strength;
    setOffset({ x: deltaX, y: deltaY });
  };

  const handleMouseLeave = () => {
    setOffset({ x: 0, y: 0 });
  };

  const Component = as;
  return (
    <Component
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      className={`inline-block transition-transform duration-300 ease-out will-change-transform ${className}`}
      style={{
        transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`
      }}
      {...props}
    >
      {children}
    </Component>
  );
}

/**
 * ============================================================================
 * COMPONENT: REVEAL ON SCROLL (IntersectionObserver Editorial Mask Reveal)
 * ============================================================================
 */
function RevealBlock({ children, delay = 0, className = '' }) {
  const ref = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`transition-all duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
      } ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

/**
 * ============================================================================
 * COMPONENT: CUSTOM CONTEXTUAL DESKTOP CURSOR
 * ============================================================================
 */
function CustomCursor({ cursorLabel }) {
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const pos = useRef({ x: -100, y: -100 });
  const target = useRef({ x: -100, y: -100 });
  const [visible, setVisible] = useState(false);
  const [isTouch, setIsTouch] = useState(true);

  useEffect(() => {
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (coarse || reduced) {
      setIsTouch(true);
      return;
    }
    setIsTouch(false);

    const onMove = (e) => {
      target.current = { x: e.clientX, y: e.clientY };
      if (!visible) setVisible(true);
    };

    const onLeave = () => setVisible(false);
    const onEnter = () => setVisible(true);

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    document.addEventListener('mouseenter', onEnter);

    let rafId;
    const render = () => {
      pos.current.x += (target.current.x - pos.current.x) * 0.18;
      pos.current.y += (target.current.y - pos.current.y) * 0.18;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${target.current.x}px, ${target.current.y}px, 0)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${pos.current.x}px, ${pos.current.y}px, 0)`;
      }
      rafId = requestAnimationFrame(render);
    };
    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      document.removeEventListener('mouseenter', onEnter);
    };
  }, [visible]);

  if (isTouch) return null;

  const hasLabel = Boolean(cursorLabel);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-[90] transition-opacity duration-300 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {/* Precision Center Point */}
      <div
        ref={dotRef}
        className={`fixed top-0 left-0 -ml-1 -mt-1 h-2 w-2 rounded-full bg-[#F3F1ED] transition-opacity duration-200 ${
          hasLabel ? 'opacity-0' : 'opacity-90'
        }`}
      />
      {/* Trailing Ring / Contextual Studio Pill */}
      <div
        ref={ringRef}
        className={`fixed top-0 left-0 flex items-center justify-center transition-all duration-300 ease-out ${
          hasLabel
            ? '-ml-14 -mt-5 h-10 w-28 border border-[#F3F1ED]/70 bg-[#080808]/90 backdrop-blur-md'
            : '-ml-5 -mt-5 h-10 w-10 rounded-full border border-[#F3F1ED]/30'
        }`}
      >
        {hasLabel && (
          <span className="font-mono text-[10px] tracking-[0.2em] text-[#F3F1ED] uppercase">
            {cursorLabel}
          </span>
        )}
      </div>
    </div>
  );
}

/**
 * ============================================================================
 * COMPONENT: SECTION A — IMMERSIVE INTRO / OPENING SEQUENCE
 * ============================================================================
 */
function IntroSequence({ brandName, onComplete }) {
  const [phase, setPhase] = useState('enter'); // enter | reveal | exit
  const [frameCount, setFrameCount] = useState(0);

  const triggerExit = useCallback(() => {
    setPhase('exit');
    const timer = setTimeout(() => {
      onComplete();
    }, 650);
    return () => clearTimeout(timer);
  }, [onComplete]);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      onComplete();
      return;
    }

    const revealTimer = setTimeout(() => setPhase('reveal'), 180);
    const exitTimer = setTimeout(() => {
      triggerExit();
    }, 2200);

    const interval = setInterval(() => {
      setFrameCount((prev) => (prev + 1) % 24);
    }, 42);

    const handleKeyDown = (e) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        triggerExit();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      clearTimeout(revealTimer);
      clearTimeout(exitTimer);
      clearInterval(interval);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onComplete, triggerExit]);

  return (
    <div
      role="dialog"
      aria-label="Opening Sequence"
      className={`fixed inset-0 z-[100] flex flex-col justify-between bg-[#080808] p-6 sm:p-10 transition-all duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] ${
        phase === 'exit'
          ? 'opacity-0 -translate-y-full pointer-events-none'
          : 'opacity-100 translate-y-0'
      }`}
    >
      {/* Top Slate Registration Metadata */}
      <div className="flex items-center justify-between border-b border-[#F3F1ED]/12 pb-4 font-mono text-[11px] tracking-[0.22em] text-[#999999]">
        <div className="flex items-center gap-3">
          <span className="inline-block h-2 w-2 bg-[#F3F1ED] animate-pulse" />
          <span>REEL 01 // MASTER CUT</span>
        </div>
        <div className="hidden sm:block">24.00 FPS — 2.39:1 ANAMORPHIC</div>
        <button
          type="button"
          onClick={triggerExit}
          className="border border-[#F3F1ED]/25 px-3 py-1.5 text-[#F3F1ED] hover:bg-[#F3F1ED] hover:text-[#080808] transition-colors cursor-pointer"
        >
          SKIP INTRO [ESC]
        </button>
      </div>

      {/* Center Kinetic Wordmark Mask */}
      <div className="relative my-auto flex flex-col items-center justify-center overflow-hidden py-12">
        {/* Subtle Anamorphic Registration Crosshairs */}
        <div className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 flex justify-between px-2 sm:px-12 opacity-25">
          <span className="font-mono text-xs text-[#F3F1ED]">+</span>
          <span className="font-mono text-xs text-[#F3F1ED]">+</span>
        </div>

        <div className="overflow-hidden">
          <h1
            className={`font-display text-5xl sm:text-7xl md:text-8xl lg:text-9xl font-extrabold tracking-[-0.04em] text-[#F3F1ED] uppercase transition-transform duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              phase === 'enter' ? 'translate-y-full skew-y-3' : 'translate-y-0 skew-y-0'
            }`}
          >
            {brandName}
          </h1>
        </div>

        <div className="mt-4 overflow-hidden">
          <p
            className={`font-mono text-xs sm:text-sm tracking-[0.32em] text-[#999999] uppercase transition-all duration-1000 delay-200 ${
              phase === 'enter' ? 'opacity-0 translate-y-4' : 'opacity-100 translate-y-0'
            }`}
          >
            CREATIVE VIDEO EDITOR & VISUAL STORYTELLER
          </p>
        </div>

        {/* Razor-thin Horizontal Wipe Line */}
        <div className="mt-8 h-[1px] w-full max-w-md bg-[#F3F1ED]/15 overflow-hidden">
          <div
            className={`h-full bg-[#F3F1ED] transition-all duration-[1800ms] ease-out ${
              phase === 'enter' ? 'w-0' : 'w-full'
            }`}
          />
        </div>
      </div>

      {/* Bottom Timecode Bar */}
      <div className="flex items-center justify-between border-t border-[#F3F1ED]/12 pt-4 font-mono text-[11px] tracking-[0.2em] text-[#999999]">
        <span>TC 00:00:01:{String(frameCount).padStart(2, '0')}</span>
        <span>ABID KHAN — EDITORIAL ARCHIVE</span>
      </div>
    </div>
  );
}

/**
 * ============================================================================
 * COMPONENT: CUSTOM CINEMATIC VIDEO PLAYER (Showreel & Case Studies)
 * ============================================================================
 */
function CinemaVideoPlayer({
  videoUrl,
  posterUrl,
  title,
  aspectClass = 'aspect-video',
  setCursorLabel
}) {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const progressRef = useRef(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [resolvedSrc, setResolvedSrc] = useState(videoUrl);

  // Resolve IndexedDB stored video references and reset error/player state when videoUrl changes
  useEffect(() => {
    let active = true;
    setHasError(false);
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);

    if (typeof videoUrl === 'string' && videoUrl.startsWith('idb://')) {
      const dbKey = videoUrl.replace('idb://', '');
      loadVideoBlobFromDB(dbKey).then((url) => {
        if (!active) return;
        if (url) {
          setResolvedSrc(url);
        } else {
          setHasError(true);
        }
      });
    } else if (typeof videoUrl === 'string' && videoUrl.startsWith('blob:')) {
      // Check if blob URL is still alive in current session
      setResolvedSrc(videoUrl);
    } else {
      setResolvedSrc(videoUrl);
    }

    return () => {
      active = false;
    };
  }, [videoUrl]);

  useEffect(() => {
    if (videoRef.current && resolvedSrc) {
      videoRef.current.load();
    }
  }, [resolvedSrc]);

  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video || hasError) return;

    if (video.paused) {
      video
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {
          // Fallback if browser blocks unmuted playback on first interaction
          video.muted = true;
          setIsMuted(true);
          video
            .play()
            .then(() => setIsPlaying(true))
            .catch(() => setHasError(true));
        });
    } else {
      video.pause();
      setIsPlaying(false);
    }
  }, [hasError]);

  const toggleMute = useCallback((e) => {
    e.stopPropagation();
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setIsMuted(video.muted);
  }, []);

  const handleScrub = useCallback(
    (e) => {
      e.stopPropagation();
      const bar = progressRef.current;
      const video = videoRef.current;
      if (!bar || !video || !duration) return;
      const rect = bar.getBoundingClientRect();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      video.currentTime = ratio * duration;
      setCurrentTime(video.currentTime);
    },
    [duration]
  );

  const toggleFullscreen = useCallback((e) => {
    e.stopPropagation();
    const el = containerRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => {
        setIsHovered(true);
        setCursorLabel?.(isPlaying ? 'PAUSE' : 'PLAY REEL');
      }}
      onMouseLeave={() => {
        setIsHovered(false);
        setCursorLabel?.('');
      }}
      onClick={togglePlay}
      className={`group relative w-full ${aspectClass} overflow-hidden border border-[#F3F1ED]/15 bg-[#111111] select-none cursor-pointer`}
    >
      {/* Video Element (Never autoplays audio) */}
      {!hasError ? (
        <video
          key={resolvedSrc}
          ref={videoRef}
          src={resolvedSrc}
          poster={posterUrl}
          playsInline
          preload="auto"
          onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
          onLoadedMetadata={(e) => {
            setHasError(false);
            setDuration(e.currentTarget.duration);
          }}
          onCanPlay={() => setHasError(false)}
          onEnded={() => setIsPlaying(false)}
          onError={() => setHasError(true)}
          className="h-full w-full object-cover transition-transform duration-700 ease-out"
        />
      ) : (
        <div className="relative h-full w-full">
          <img
            src={posterUrl}
            alt={title}
            className="h-full w-full object-cover opacity-70"
          />
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#080808]/75 p-6 text-center">
            <span className="font-mono text-xs tracking-[0.25em] text-[#C7C7C7] uppercase">
              VIDEO FORMAT OR LINK COULD NOT BE PLAYED
            </span>
            <p className="mt-2 max-w-md text-xs text-[#999999]">
              Tap <strong className="text-[#F3F1ED]">EDIT SITE → CHANGE SHOWREEL VIDEO</strong> and
              upload an <code className="text-[#F3F1ED]">.mp4</code> or{' '}
              <code className="text-[#F3F1ED]">.mov</code> video file from your device.
            </p>
          </div>
        </div>
      )}

      {/* Subtle Editorial Vignette Overlay */}
      <div
        className={`pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080808]/90 via-transparent to-[#080808]/35 transition-opacity duration-500 ${
          isPlaying && !isHovered ? 'opacity-30' : 'opacity-100'
        }`}
      />

      {/* Top Frame Registration Metadata */}
      <div
        className={`pointer-events-none absolute top-0 inset-x-0 flex items-center justify-between p-4 sm:p-6 font-mono text-[10px] sm:text-xs tracking-[0.2em] text-[#F3F1ED]/80 transition-opacity duration-300 ${
          isPlaying && !isHovered ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <span className="uppercase">{title}</span>
        <span className="hidden sm:inline">CLICK TO PLAY</span>
      </div>

      {/* Center Play Trigger when Paused */}
      {!isPlaying && !hasError && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center border border-[#F3F1ED]/50 bg-[#080808]/75 backdrop-blur-sm transition-transform duration-500 group-hover:scale-110">
            <Play className="h-6 w-6 sm:h-7 sm:w-7 text-[#F3F1ED] fill-[#F3F1ED] ml-1" />
          </div>
        </div>
      )}

      {/* Bottom Custom Controls Bar */}
      <div
        onClick={(e) => e.stopPropagation()}
        onMouseEnter={() => setCursorLabel?.('')}
        onMouseLeave={() => setCursorLabel?.(isPlaying ? 'PAUSE' : 'PLAY REEL')}
        className={`absolute bottom-0 inset-x-0 flex flex-col gap-3 bg-[#080808]/90 backdrop-blur-md border-t border-[#F3F1ED]/15 px-4 py-3 sm:px-6 sm:py-4 transition-opacity duration-300 ${
          isPlaying && !isHovered ? 'opacity-0 sm:opacity-0' : 'opacity-100'
        }`}
      >
        {/* Scrubbable Timeline Track */}
        <div
          ref={progressRef}
          onClick={handleScrub}
          role="slider"
          aria-label="Video timeline scrubber"
          aria-valuemin={0}
          aria-valuemax={Math.round(duration)}
          aria-valuenow={Math.round(currentTime)}
          tabIndex={0}
          className="group/bar relative h-3 w-full flex items-center cursor-pointer"
        >
          <div className="h-[2px] w-full bg-[#F3F1ED]/20 group-hover/bar:h-[4px] transition-all">
            <div
              className="h-full bg-[#F3F1ED] relative"
              style={{ width: `${progressPercent}%` }}
            >
              <span className="absolute right-0 top-1/2 -translate-y-1/2 h-2.5 w-2.5 bg-[#F3F1ED] opacity-0 group-hover/bar:opacity-100 transition-opacity" />
            </div>
          </div>
        </div>

        {/* Controls Row */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 sm:gap-6">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? 'Pause video' : 'Play video'}
              className="flex items-center gap-2 font-mono text-xs tracking-[0.18em] text-[#F3F1ED] hover:text-[#C7C7C7] transition-colors cursor-pointer"
            >
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              <span className="hidden sm:inline">{isPlaying ? 'PAUSE' : 'PLAY'}</span>
            </button>

            <button
              type="button"
              onClick={toggleMute}
              aria-label={isMuted ? 'Unmute video' : 'Mute video'}
              className="flex items-center gap-2 font-mono text-xs tracking-[0.18em] text-[#F3F1ED] hover:text-[#C7C7C7] transition-colors cursor-pointer"
            >
              {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              <span className="hidden sm:inline">{isMuted ? 'MUTED' : 'SOUND ON'}</span>
            </button>

            <span className="font-mono text-[11px] sm:text-xs tracking-[0.15em] text-[#999999]">
              {formatSMPTE(currentTime)}{' '}
              <span className="text-[#F3F1ED]/30">/</span>{' '}
              {formatSMPTE(duration)}
            </span>
          </div>

          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label="Toggle fullscreen"
            className="flex items-center gap-2 font-mono text-xs tracking-[0.18em] text-[#F3F1ED] hover:text-[#C7C7C7] transition-colors cursor-pointer"
          >
            <span className="hidden md:inline">
              {isFullscreen ? 'EXIT FULLSCREEN' : 'FULLSCREEN'}
            </span>
            {isFullscreen ? (
              <Minimize className="h-4 w-4" />
            ) : (
              <Maximize className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * ============================================================================
 * COMPONENT: INTERACTIVE BEFORE / AFTER COLOR GRADE COMPARISON SLIDER
 * ============================================================================
 */
function BeforeAfterComparison({ beforeImage, afterImage, beforeLabel, afterLabel, setCursorLabel }) {
  const [sliderPos, setSliderPos] = useState(50);
  const containerRef = useRef(null);
  const isDragging = useRef(false);

  const updatePosition = useCallback((clientX) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
    setSliderPos((x / rect.width) * 100);
  }, []);

  useEffect(() => {
    const onMove = (e) => {
      if (!isDragging.current) return;
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      updatePosition(clientX);
    };
    const onUp = () => {
      isDragging.current = false;
    };

    window.addEventListener('mousemove', onMove);
    window.addEventListener('touchmove', onMove, { passive: true });
    window.addEventListener('mouseup', onUp);
    window.addEventListener('touchend', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('touchmove', onMove);
      window.removeEventListener('mouseup', onUp);
      window.removeEventListener('touchend', onUp);
    };
  }, [updatePosition]);

  return (
    <div
      ref={containerRef}
      onMouseDown={(e) => {
        isDragging.current = true;
        updatePosition(e.clientX);
      }}
      onTouchStart={(e) => {
        isDragging.current = true;
        updatePosition(e.touches[0].clientX);
      }}
      onMouseEnter={() => setCursorLabel?.('DRAG')}
      onMouseLeave={() => setCursorLabel?.('')}
      className="relative aspect-video w-full overflow-hidden border border-[#F3F1ED]/15 bg-[#111111] select-none cursor-ew-resize"
    >
      {/* After Image (Full Background) */}
      <img
        src={afterImage}
        alt={afterLabel}
        draggable={false}
        className="absolute inset-0 h-full w-full object-cover"
      />

      {/* Before Image (Clipped by Slider Position) */}
      <div
        className="absolute inset-0 overflow-hidden"
        style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
      >
        <img
          src={beforeImage}
          alt={beforeLabel}
          draggable={false}
          className="h-full w-full object-cover"
        />
      </div>

      {/* Labels */}
      <div className="pointer-events-none absolute top-4 left-4 bg-[#080808]/85 border border-[#F3F1ED]/15 px-3 py-1 font-mono text-[10px] tracking-[0.2em] text-[#999999] uppercase">
        {beforeLabel}
      </div>
      <div className="pointer-events-none absolute top-4 right-4 bg-[#080808]/85 border border-[#F3F1ED]/15 px-3 py-1 font-mono text-[10px] tracking-[0.2em] text-[#F3F1ED] uppercase">
        {afterLabel}
      </div>

      {/* Divider Handle */}
      <div
        className="pointer-events-none absolute top-0 bottom-0 w-[1px] bg-[#F3F1ED]"
        style={{ left: `${sliderPos}%` }}
      >
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center border border-[#F3F1ED] bg-[#080808] text-[#F3F1ED]">
          <Sliders className="h-4 w-4" />
        </div>
      </div>
    </div>
  );
}

/**
 * ============================================================================
 * COMPONENT: PROJECT GALLERY CARD (Asymmetrical Grid + Hover Video Preview)
 * ============================================================================
 */
function ProjectCard({
  project,
  layoutClass = '',
  onSelect,
  setCursorLabel,
  isEditMode,
  onUpdateProject,
  onDeleteProject
}) {
  const videoRef = useRef(null);
  const [isHovering, setIsHovering] = useState(false);
  const [mediaModalTarget, setMediaModalTarget] = useState(null); // 'thumb' | 'video' | null
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [resolvedPreviewSrc, setResolvedPreviewSrc] = useState(project.previewVideoUrl);

  const isReel = project.format === 'REEL' || project.aspectRatio === '9:16';

  useEffect(() => {
    let active = true;
    const src = project.previewVideoUrl;
    if (typeof src === 'string' && src.startsWith('idb://')) {
      loadVideoBlobFromDB(src.replace('idb://', '')).then((url) => {
        if (active && url) setResolvedPreviewSrc(url);
      });
    } else {
      setResolvedPreviewSrc(src);
    }
    return () => {
      active = false;
    };
  }, [project.previewVideoUrl]);

  const handleMouseEnter = () => {
    setIsHovering(true);
    setCursorLabel?.(isReel ? 'VIEW REEL' : 'VIEW FILM');
    if (videoRef.current && !window.matchMedia('(pointer: coarse)').matches) {
      videoRef.current.currentTime = 0;
      videoRef.current.play().catch(() => {});
    }
  };

  const handleMouseLeave = () => {
    setIsHovering(false);
    setCursorLabel?.('');
    if (videoRef.current) {
      videoRef.current.pause();
    }
  };

  return (
    <article
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={() => {
        if (!isEditMode) onSelect(project);
      }}
      className={`group cursor-pointer flex flex-col ${layoutClass}`}
    >
      {/* Top Index & Category Metadata */}
      <div className="flex items-baseline justify-between border-b border-[#F3F1ED]/15 pb-3 mb-4">
        <span className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F3F1ED]">
          {project.number}
        </span>
        <div className="flex items-center gap-3 font-mono text-[11px] tracking-[0.2em] text-[#999999] uppercase">
          <EditableText
            isEditMode={isEditMode}
            label="Category"
            value={project.category}
            onSave={(val) => onUpdateProject?.({ ...project, category: val.toUpperCase() })}
          >
            <span>{project.category}</span>
          </EditableText>
          <span className="text-[#F3F1ED]/25">/</span>
          <EditableText
            isEditMode={isEditMode}
            label="Year"
            value={project.year}
            onSave={(val) => onUpdateProject?.({ ...project, year: val })}
          >
            <span>{project.year}</span>
          </EditableText>
        </div>
      </div>

      {/* Video Block Frame: 16:9 for Long-Form, 9:16 Vertical for Reels */}
      <div
        className={`relative ${
          isReel ? 'aspect-[9/16]' : 'aspect-video'
        } w-full overflow-hidden border border-[#F3F1ED]/15 bg-[#111111]`}
      >
        <img
          src={project.thumbnailUrl}
          alt={project.title}
          loading="lazy"
          className={`h-full w-full object-cover transition-all duration-700 ease-out ${
            isHovering && !isEditMode ? 'scale-105 opacity-20' : 'scale-100 opacity-95'
          }`}
        />

        {/* Silent Lazy Hover Video Preview (Desktop) */}
        {resolvedPreviewSrc && (
          <video
            key={resolvedPreviewSrc}
            ref={videoRef}
            src={resolvedPreviewSrc}
            muted
            loop
            playsInline
            preload="none"
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
              isHovering && !isEditMode ? 'opacity-100' : 'opacity-0'
            }`}
          />
        )}

        {/* Corner Framing Badge */}
        <div className="pointer-events-none absolute top-3 left-3 font-mono text-[10px] tracking-[0.2em] text-[#F3F1ED]/85 bg-[#080808]/80 border border-[#F3F1ED]/15 px-2.5 py-0.5 uppercase">
          {isReel ? 'REEL // 9:16' : 'LONG-FORM // 16:9'}
        </div>

        {isEditMode ? (
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#080808]/75 p-4"
          >
            <button
              type="button"
              onClick={() => setMediaModalTarget('video')}
              className="w-full max-w-[210px] border border-[#F3F1ED] bg-[#F3F1ED] px-3 py-2.5 font-mono text-[10px] tracking-[0.18em] text-[#080808] cursor-pointer"
            >
              UPLOAD / CHANGE VIDEO
            </button>
            <button
              type="button"
              onClick={() => setMediaModalTarget('thumb')}
              className="w-full max-w-[210px] border border-[#F3F1ED] bg-[#080808] px-3 py-2 font-mono text-[10px] tracking-[0.18em] text-[#F3F1ED] hover:bg-[#F3F1ED] hover:text-[#080808] cursor-pointer"
            >
              CHANGE COVER PHOTO
            </button>
            <button
              type="button"
              onClick={() =>
                onUpdateProject?.({
                  ...project,
                  format: isReel ? 'LONG-FORM' : 'REEL',
                  aspectRatio: isReel ? '16:9' : '9:16',
                  category: isReel ? 'LONG-FORM' : 'REELS'
                })
              }
              className="w-full max-w-[210px] border border-[#F3F1ED]/40 bg-[#080808] px-3 py-2 font-mono text-[10px] tracking-[0.18em] text-[#C7C7C7] hover:text-[#F3F1ED] cursor-pointer"
            >
              SWITCH TO {isReel ? '16:9 LONG-FORM' : '9:16 REEL'}
            </button>
            <button
              type="button"
              onClick={() => onSelect(project)}
              className="w-full max-w-[210px] border border-[#F3F1ED]/40 bg-[#080808] px-3 py-2 font-mono text-[10px] tracking-[0.18em] text-[#F3F1ED] cursor-pointer"
            >
              EDIT CASE DETAILS
            </button>
            {!confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="w-full max-w-[210px] border border-red-400/60 bg-[#080808] px-3 py-2 font-mono text-[10px] tracking-[0.18em] text-red-300 hover:bg-red-500 hover:text-white cursor-pointer"
              >
                DELETE
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onDeleteProject?.(project.id)}
                className="w-full max-w-[210px] border border-red-500 bg-red-600 px-3 py-2 font-mono text-[10px] tracking-[0.18em] text-white cursor-pointer"
              >
                CONFIRM DELETE
              </button>
            )}
          </div>
        ) : (
          <div className="pointer-events-none absolute bottom-3 right-3 flex items-center gap-1.5 bg-[#080808]/85 border border-[#F3F1ED]/20 px-3 py-1 font-mono text-[10px] tracking-[0.2em] text-[#F3F1ED] uppercase">
            <span>{isReel ? 'WATCH REEL' : 'WATCH VIDEO'}</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </div>
        )}
      </div>

      {/* Project Title, Role & Techniques */}
      <div className="mt-4 flex flex-col gap-1.5">
        <EditableText
          isEditMode={isEditMode}
          label="Project Title"
          value={project.title}
          onSave={(val) => onUpdateProject?.({ ...project, title: val })}
        >
          <h3
            onClick={() => onSelect(project)}
            className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#F3F1ED] group-hover:text-[#C7C7C7] transition-colors"
          >
            {project.title}
          </h3>
        </EditableText>
      </div>

      <MediaReplaceModal
        isOpen={Boolean(mediaModalTarget)}
        onClose={() => setMediaModalTarget(null)}
        title={
          mediaModalTarget === 'video'
            ? `Replace Video — ${project.title}`
            : `Replace Cover Photo — ${project.title}`
        }
        accept={mediaModalTarget === 'video' ? 'video/*' : 'image/*'}
        currentUrl={
          mediaModalTarget === 'video' ? project.fullVideoUrl : project.thumbnailUrl
        }
        onApply={(newUrl, idbRef) => {
          const finalUrl = idbRef || newUrl;
          if (mediaModalTarget === 'video') {
            onUpdateProject?.({
              ...project,
              previewVideoUrl: finalUrl,
              fullVideoUrl: finalUrl
            });
          } else {
            onUpdateProject?.({ ...project, thumbnailUrl: newUrl });
          }
        }}
      />
    </article>
  );
}

/**
 * ============================================================================
 * COMPONENT: SECTION D — FULL-SCREEN EDITORIAL CASE STUDY VIEW
 * ============================================================================
 */
function CaseStudyView({
  project,
  allProjects,
  onClose,
  onSelectProject,
  setCursorLabel,
  isEditMode,
  onUpdateProject
}) {
  const [mediaTarget, setMediaTarget] = useState(null); // 'video' | 'before' | 'after' | null

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, onClose]);

  const currentIndex = allProjects.findIndex((p) => p.id === project.id);
  const prevProject =
    allProjects[(currentIndex - 1 + allProjects.length) % allProjects.length];
  const nextProject = allProjects[(currentIndex + 1) % allProjects.length];

  return (
    <div className="min-h-screen bg-[#080808] text-[#F3F1ED] pb-24">
      {/* Sticky Case Study Navigation Bar */}
      <div className="sticky top-0 z-40 border-b border-[#F3F1ED]/12 bg-[#080808]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-5 sm:px-10 py-4">
          <button
            type="button"
            onClick={onClose}
            className="flex items-center gap-2.5 font-mono text-xs tracking-[0.2em] text-[#F3F1ED] hover:text-[#C7C7C7] transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>BACK TO SELECTED WORKS</span>
          </button>

          <span className="hidden md:inline font-mono text-xs tracking-[0.22em] text-[#999999]">
            CASE STUDY {project.number} / {String(allProjects.length).padStart(2, '0')}
          </span>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => onSelectProject(prevProject)}
              aria-label="Previous project"
              className="border border-[#F3F1ED]/15 p-2 text-[#F3F1ED] hover:bg-[#F3F1ED] hover:text-[#080808] transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onSelectProject(nextProject)}
              aria-label="Next project"
              className="border border-[#F3F1ED]/15 p-2 text-[#F3F1ED] hover:bg-[#F3F1ED] hover:text-[#080808] transition-colors cursor-pointer"
            >
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Case Study Editorial Header */}
      <header className="mx-auto max-w-[1440px] px-5 sm:px-10 pt-12 sm:pt-20 pb-10">
        <div className="flex flex-wrap items-center gap-4 font-mono text-xs tracking-[0.22em] text-[#999999] uppercase">
          <span className="text-[#F3F1ED]">PROJECT {project.number}</span>
          <span>—</span>
          <EditableText
            isEditMode={isEditMode}
            label="Category"
            value={project.category}
            onSave={(val) => onUpdateProject?.({ ...project, category: val.toUpperCase() })}
          >
            <span>{project.category}</span>
          </EditableText>
          <span>—</span>
          <EditableText
            isEditMode={isEditMode}
            label="Client / Studio"
            value={project.clientPlaceholder}
            onSave={(val) => onUpdateProject?.({ ...project, clientPlaceholder: val })}
          >
            <span>{project.clientPlaceholder}</span>
          </EditableText>
          <span>—</span>
          <EditableText
            isEditMode={isEditMode}
            label="Year"
            value={project.year}
            onSave={(val) => onUpdateProject?.({ ...project, year: val })}
          >
            <span>{project.year}</span>
          </EditableText>
        </div>

        <div className="mt-6">
          <EditableText
            isEditMode={isEditMode}
            label="Project Title"
            value={project.title}
            onSave={(val) => onUpdateProject?.({ ...project, title: val })}
          >
            <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-[-0.03em] leading-[0.98] text-[#F3F1ED]">
              {project.title}
            </h1>
          </EditableText>
        </div>

        {/* Metadata Strip */}
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-6 border-y border-[#F3F1ED]/12 py-6">
          <div>
            <span className="block font-mono text-[10px] tracking-[0.22em] text-[#999999] uppercase">
              ROLE
            </span>
            <EditableText
              isEditMode={isEditMode}
              label="Role"
              value={project.role}
              onSave={(val) => onUpdateProject?.({ ...project, role: val })}
            >
              <span className="mt-1.5 block text-sm sm:text-base text-[#F3F1ED]">
                {project.role}
              </span>
            </EditableText>
          </div>
          <div>
            <span className="block font-mono text-[10px] tracking-[0.22em] text-[#999999] uppercase">
              FORMAT & ASPECT
            </span>
            <EditableText
              isEditMode={isEditMode}
              label="Aspect Ratio"
              value={project.aspectRatio || '16:9'}
              onSave={(val) => onUpdateProject?.({ ...project, aspectRatio: val })}
            >
              <span className="mt-1.5 block text-sm sm:text-base text-[#F3F1ED]">
                {project.aspectRatio || '16:9'} // MASTER CUT
              </span>
            </EditableText>
          </div>
          <div>
            <span className="block font-mono text-[10px] tracking-[0.22em] text-[#999999] uppercase">
              TECHNIQUES APPLIED
            </span>
            <EditableText
              isEditMode={isEditMode}
              label="Techniques (comma separated)"
              value={project.techniques.join(', ')}
              onSave={(val) =>
                onUpdateProject?.({
                  ...project,
                  techniques: val
                    .split(',')
                    .map((s) => s.trim())
                    .filter(Boolean)
                })
              }
            >
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {project.techniques.map((t) => (
                  <span
                    key={t}
                    className="font-mono text-xs text-[#C7C7C7] after:content-[','] last:after:content-none mr-1"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </EditableText>
          </div>
        </div>
      </header>

      {/* Full-Width Master Video Player */}
      <section className="mx-auto max-w-[1440px] px-5 sm:px-10">
        {isEditMode && (
          <div className="mb-3 flex justify-end">
            <button
              type="button"
              onClick={() => setMediaTarget('video')}
              className="flex items-center gap-2 border border-[#F3F1ED] bg-[#F3F1ED] px-4 py-2 font-mono text-xs tracking-[0.18em] text-[#080808] cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>REPLACE CASE STUDY VIDEO</span>
            </button>
          </div>
        )}
        <CinemaVideoPlayer
          videoUrl={project.fullVideoUrl || project.previewVideoUrl}
          posterUrl={project.thumbnailUrl}
          title={`${project.number} — ${project.title}`}
          setCursorLabel={setCursorLabel}
        />
      </section>

      {/* Project Introduction & Editorial Breakdown */}
      <section className="mx-auto max-w-[1440px] px-5 sm:px-10 mt-16 sm:mt-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">
          <div className="lg:col-span-4">
            <span className="font-mono text-xs tracking-[0.24em] text-[#999999] uppercase">
              01 // PROJECT INTRODUCTION
            </span>
          </div>
          <div className="lg:col-span-8">
            <EditableText
              isEditMode={isEditMode}
              multiline
              label="Project Introduction"
              value={project.introduction}
              onSave={(val) => onUpdateProject?.({ ...project, introduction: val })}
            >
              <p className="text-xl sm:text-2xl lg:text-3xl font-light leading-relaxed text-[#F3F1ED]">
                {project.introduction}
              </p>
            </EditableText>
          </div>
        </div>

        {/* 3-Part Editorial Breakdown: Objective, Creative Direction, Editing Process */}
        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8 border-t border-[#F3F1ED]/12 pt-12">
          <div className="border-l border-[#F3F1ED]/15 pl-6">
            <span className="font-mono text-[11px] tracking-[0.22em] text-[#999999] uppercase">
              02 // PROJECT OBJECTIVE
            </span>
            <EditableText
              isEditMode={isEditMode}
              multiline
              label="Project Objective"
              value={project.objective}
              onSave={(val) => onUpdateProject?.({ ...project, objective: val })}
            >
              <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#C7C7C7]">
                {project.objective}
              </p>
            </EditableText>
          </div>

          <div className="border-l border-[#F3F1ED]/15 pl-6">
            <span className="font-mono text-[11px] tracking-[0.22em] text-[#999999] uppercase">
              03 // CREATIVE DIRECTION
            </span>
            <EditableText
              isEditMode={isEditMode}
              multiline
              label="Creative Direction"
              value={project.creativeDirection}
              onSave={(val) => onUpdateProject?.({ ...project, creativeDirection: val })}
            >
              <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#C7C7C7]">
                {project.creativeDirection}
              </p>
            </EditableText>
          </div>

          <div className="border-l border-[#F3F1ED]/15 pl-6">
            <span className="font-mono text-[11px] tracking-[0.22em] text-[#999999] uppercase">
              04 // EDITING PROCESS
            </span>
            <EditableText
              isEditMode={isEditMode}
              multiline
              label="Editing Process"
              value={project.editingProcess}
              onSave={(val) => onUpdateProject?.({ ...project, editingProcess: val })}
            >
              <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#C7C7C7]">
                {project.editingProcess}
              </p>
            </EditableText>
          </div>
        </div>

        {/* Before / After Color Grade & Cut Comparison */}
        {project.beforeAfter && (
          <div className="mt-20 border-t border-[#F3F1ED]/12 pt-12">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
              <div>
                <span className="font-mono text-[11px] tracking-[0.22em] text-[#999999] uppercase">
                  05 // TIMELINE & COLOR COMPARISON
                </span>
                <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#F3F1ED]">
                  Raw Assembly vs. Finished Grade
                </h2>
              </div>
              {isEditMode ? (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setMediaTarget('before')}
                    className="border border-[#F3F1ED] px-3 py-1.5 font-mono text-[10px] tracking-[0.18em] text-[#F3F1ED] cursor-pointer"
                  >
                    CHANGE BEFORE IMAGE
                  </button>
                  <button
                    type="button"
                    onClick={() => setMediaTarget('after')}
                    className="border border-[#F3F1ED] bg-[#F3F1ED] px-3 py-1.5 font-mono text-[10px] tracking-[0.18em] text-[#080808] cursor-pointer"
                  >
                    CHANGE AFTER IMAGE
                  </button>
                </div>
              ) : (
                <span className="font-mono text-xs tracking-[0.18em] text-[#999999]">
                  DRAG SLIDER TO COMPARE
                </span>
              )}
            </div>

            <BeforeAfterComparison
              beforeImage={project.beforeAfter.beforeImage}
              afterImage={project.beforeAfter.afterImage}
              beforeLabel={project.beforeAfter.beforeLabel}
              afterLabel={project.beforeAfter.afterLabel}
              setCursorLabel={setCursorLabel}
            />
          </div>
        )}

        {/* Final Result */}
        <div className="mt-20 grid grid-cols-1 lg:grid-cols-12 gap-8 border-t border-[#F3F1ED]/12 pt-12">
          <div className="lg:col-span-4">
            <span className="font-mono text-[11px] tracking-[0.22em] text-[#999999] uppercase">
              06 // FINAL RESULT
            </span>
          </div>
          <div className="lg:col-span-8">
            <EditableText
              isEditMode={isEditMode}
              multiline
              label="Final Result"
              value={project.finalResult}
              onSave={(val) => onUpdateProject?.({ ...project, finalResult: val })}
            >
              <p className="text-lg sm:text-xl leading-relaxed text-[#F3F1ED]">
                {project.finalResult}
              </p>
            </EditableText>
          </div>
        </div>
      </section>

      <MediaReplaceModal
        isOpen={Boolean(mediaTarget)}
        onClose={() => setMediaTarget(null)}
        title={
          mediaTarget === 'video'
            ? 'Replace Case Study Video'
            : mediaTarget === 'before'
            ? 'Replace Before Image'
            : 'Replace After Image'
        }
        accept={mediaTarget === 'video' ? 'video/*' : 'image/*'}
        currentUrl={
          mediaTarget === 'video'
            ? project.fullVideoUrl
            : mediaTarget === 'before'
            ? project.beforeAfter?.beforeImage
            : project.beforeAfter?.afterImage
        }
        onApply={(newUrl, idbRef) => {
          const finalUrl = idbRef || newUrl;
          if (mediaTarget === 'video') {
            onUpdateProject?.({
              ...project,
              previewVideoUrl: finalUrl,
              fullVideoUrl: finalUrl
            });
          } else if (mediaTarget === 'before' && project.beforeAfter) {
            onUpdateProject?.({
              ...project,
              beforeAfter: { ...project.beforeAfter, beforeImage: newUrl }
            });
          } else if (mediaTarget === 'after' && project.beforeAfter) {
            onUpdateProject?.({
              ...project,
              beforeAfter: { ...project.beforeAfter, afterImage: newUrl }
            });
          }
        }}
      />
    </div>
  );
}

/**
 * ============================================================================
 * MAIN APPLICATION: ABID FRMZ PORTFOLIO + TOUCH VISUAL EDITOR
 * ============================================================================
 */
function App() {
  const [user, setUser] = useState(null);
  const [saveStatus, setSaveStatus] = useState('SAVED'); // 'SAVED' | 'SAVING' | 'ERROR'
  const [config, setConfig] = useState(PORTFOLIO_CONFIG);

  const [isEditMode, setIsEditMode] = useState(false);
  const [showIntro, setShowIntro] = useState(true);
  const [activeProjectId, setActiveProjectId] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [cursorLabel, setCursorLabel] = useState('');
  const [scrollProgress, setScrollProgress] = useState(0);

  // Hero editable headlines
  const [heroHeadline, setHeroHeadline] = useState('I make every frame matter.');
  const [heroSubtext, setHeroSubtext] = useState(
    'Creative Video Editor crafting visual stories through rhythm, emotion and precision.'
  );

  // Media modals for Showreel & Profile Image
  // Media modals for Profile Image
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [profileLoadError, setProfileLoadError] = useState(false);
  const [editingSocialIndex, setEditingSocialIndex] = useState(null);
  const [socialDraft, setSocialDraft] = useState({ handle: '', url: '' });

  // Contact & Copy Feedback
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [inquirySent, setInquirySent] = useState(false);
  const [inquiryForm, setInquiryForm] = useState({ name: '', email: '', brief: '' });
  const [resetConfirm, setResetConfirm] = useState(false);

  // 1. Initialize Auth first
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
    const unsubscribe = onAuthStateChanged(auth, setUser);
    return () => unsubscribe();
  }, []);

  // 2. Load & subscribe to saved portfolio content from Firestore
  useEffect(() => {
    if (!user || !db) return;
    const docRef = doc(db, 'artifacts', appId, 'public', 'data', 'portfolio_settings', 'main');
    const unsubscribe = onSnapshot(
      docRef,
      (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.data();
          if (data.configJson) {
            try {
              const parsed = JSON.parse(data.configJson);
              const allowedLabels = ['INSTAGRAM', 'FACEBOOK', 'TWITTER'];
              const existingMap = new Map(
                (Array.isArray(parsed.socials) ? parsed.socials : []).map((s) => [
                  String(s.label || '').toUpperCase(),
                  s
                ])
              );
              const normalizedSocials = PORTFOLIO_CONFIG.socials.map((def) => {
                const saved = existingMap.get(def.label);
                return saved && allowedLabels.includes(def.label)
                  ? { ...def, handle: saved.handle || def.handle, url: saved.url || def.url }
                  : def;
              });
              setConfig((prev) => ({
                ...prev,
                ...parsed,
                socials: normalizedSocials
              }));
            } catch (e) {
              console.error('Failed to parse saved config:', e);
            }
          }
          if (typeof data.heroHeadline === 'string') {
            setHeroHeadline(data.heroHeadline);
          }
          if (typeof data.heroSubtext === 'string') {
            setHeroSubtext(data.heroSubtext);
          }
        }
      },
      (error) => {
        console.error('Firestore read error:', error);
      }
    );
    return () => unsubscribe();
  }, [user]);

  // Helper to persist any edit immediately to Firestore
  const persistToCloud = useCallback(
    async (nextConfig, nextHeadline, nextSubtext) => {
      if (!user || !db) return;
      setSaveStatus('SAVING');
      try {
        const docRef = doc(
          db,
          'artifacts',
          appId,
          'public',
          'data',
          'portfolio_settings',
          'main'
        );
        await setDoc(
          docRef,
          {
            configJson: JSON.stringify(nextConfig),
            heroHeadline: nextHeadline,
            heroSubtext: nextSubtext,
            updatedAt: Date.now()
          },
          { merge: true }
        );
        setSaveStatus('SAVED');
      } catch (err) {
        console.error('Failed to save changes:', err);
        setSaveStatus('ERROR');
      }
    },
    [user]
  );

  const updateConfigAndSave = useCallback(
    (updater) => {
      setConfig((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        persistToCloud(next, heroHeadline, heroSubtext);
        return next;
      });
    },
    [heroHeadline, heroSubtext, persistToCloud]
  );

  const updateHeroHeadlineAndSave = useCallback(
    (val) => {
      setHeroHeadline(val);
      persistToCloud(config, val, heroSubtext);
    },
    [config, heroSubtext, persistToCloud]
  );

  const updateHeroSubtextAndSave = useCallback(
    (val) => {
      setHeroSubtext(val);
      persistToCloud(config, heroHeadline, val);
    },
    [config, heroHeadline, persistToCloud]
  );

  useEffect(() => {
    setProfileLoadError(false);
  }, [config.profileImage]);

  // Scroll progress bar
  useEffect(() => {
    const onScroll = () => {
      const docHeight =
        document.documentElement.scrollHeight - document.documentElement.clientHeight;
      if (docHeight <= 0) {
        setScrollProgress(0);
        return;
      }
      setScrollProgress(Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const categories = useMemo(() => {
    return ['ALL', 'LONG-FORM', 'REELS'];
  }, []);

  const longFormProjects = useMemo(
    () =>
      config.projects.filter(
        (p) => p.format === 'LONG-FORM' || (p.format !== 'REEL' && p.aspectRatio !== '9:16')
      ),
    [config.projects]
  );

  const reelProjects = useMemo(
    () => config.projects.filter((p) => p.format === 'REEL' || p.aspectRatio === '9:16'),
    [config.projects]
  );

  const activeProject = useMemo(
    () => config.projects.find((p) => p.id === activeProjectId) || null,
    [config.projects, activeProjectId]
  );

  const handleUpdateProject = useCallback(
    (updated) => {
      updateConfigAndSave((prev) => ({
        ...prev,
        projects: prev.projects.map((p) => (p.id === updated.id ? updated : p))
      }));
    },
    [updateConfigAndSave]
  );

  const handleDeleteProject = useCallback(
    (projectId) => {
      updateConfigAndSave((prev) => {
        const remaining = prev.projects
          .filter((p) => p.id !== projectId)
          .map((p, idx) => ({ ...p, number: String(idx + 1).padStart(2, '0') }));
        return { ...prev, projects: remaining };
      });
    },
    [updateConfigAndSave]
  );

  const handleAddProject = useCallback(
    (formatType = 'LONG-FORM') => {
      const isReel = formatType === 'REEL';
      updateConfigAndSave((prev) => {
        const nextNum = String(prev.projects.length + 1).padStart(2, '0');
        const newProj = {
          id: `project-${Date.now()}`,
          number: nextNum,
          format: isReel ? 'REEL' : 'LONG-FORM',
          title: isReel ? `[REEL — ${nextNum}]` : `[LONG-FORM — ${nextNum}]`,
          clientPlaceholder: '[CLIENT / STUDIO]',
          category: isReel ? 'REELS' : 'LONG-FORM',
          year: '2026',
          role: 'Lead Editor',
          aspectRatio: isReel ? '9:16' : '16:9',
          techniques: isReel
            ? ['Speed Ramping', 'SFX Layering', 'Match Cuts']
            : ['Narrative Pacing', 'Sound Design', 'Color Grading'],
          thumbnailUrl:
            'https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=1600&q=85',
          previewVideoUrl:
            'https://assets.mixkit.co/videos/preview/mixkit-stars-in-space-1610-large.mp4',
          fullVideoUrl:
            'https://assets.mixkit.co/videos/preview/mixkit-stars-in-space-1610-large.mp4',
          shortDescription: 'Tap Edit Mode on any text or video block to customize this project.',
          introduction: 'Tap this text in Edit Mode to write your project introduction.',
          objective: 'Tap to describe the project objective.',
          creativeDirection: 'Tap to describe the creative direction.',
          editingProcess: 'Tap to describe your timeline and editing process.',
          beforeAfter: {
            beforeLabel: 'RAW LOG FOOTAGE',
            afterLabel: 'FINAL GRADE',
            beforeImage:
              'https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=1400&q=80&sat=-85',
            afterImage:
              'https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=1400&q=85'
          },
          finalResult: 'Tap to summarize the final cut and delivery.'
        };
        return { ...prev, projects: [...prev.projects, newProj] };
      });
    },
    [updateConfigAndSave]
  );

  const handleResetAll = () => {
    const defaultHeadline = 'I make every frame matter.';
    const defaultSubtext =
      'Creative Video Editor crafting visual stories through rhythm, emotion and precision.';
    setConfig(PORTFOLIO_CONFIG);
    setHeroHeadline(defaultHeadline);
    setHeroSubtext(defaultSubtext);
    persistToCloud(PORTFOLIO_CONFIG, defaultHeadline, defaultSubtext);
    setResetConfirm(false);
  };

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText(config.email).catch(() => {});
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2200);
  };

  const scrollToSection = (id) => {
    setActiveProjectId(null);
    setTimeout(() => {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 50);
  };

  return (
    <div className="min-h-screen bg-[#080808] text-[#F3F1ED] selection:bg-[#F3F1ED] selection:text-[#080808] overflow-x-hidden">
      {/* Typography & Subtle Film Grain Styles */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500&family=Syne:wght@600;700;800&display=swap');
        .font-display { font-family: 'Syne', sans-serif; }
        .font-sans { font-family: 'Inter', sans-serif; }
        .font-mono { font-family: 'JetBrains Mono', monospace; }
        .film-grain {
          background-image: radial-gradient(rgba(243, 241, 237, 0.06) 1px, transparent 0);
          background-size: 3px 3px;
        }
      `}</style>

      {/* Subtle Analog Grain Overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[70] film-grain opacity-35 mix-blend-overlay"
      />

      {/* Custom Desktop Cursor */}
      <CustomCursor cursorLabel={cursorLabel} />

      {/* Section A: Opening Sequence */}
      {showIntro && (
        <IntroSequence
          brandName={config.brandName}
          onComplete={() => setShowIntro(false)}
        />
      )}

      {/* Touch Edit Mode Banner */}
      {isEditMode && (
        <div className="sticky top-0 z-[60] flex flex-wrap items-center justify-between gap-3 border-b border-[#F3F1ED] bg-[#F3F1ED] px-4 py-2.5 text-[#080808]">
          <div className="flex items-center gap-2 font-mono text-[11px] font-medium tracking-[0.18em] uppercase">
            <Pencil className="h-3.5 w-3.5" />
            <span>
              TOUCH EDIT MODE —{' '}
              {saveStatus === 'SAVING'
                ? 'SAVING CHANGES...'
                : saveStatus === 'ERROR'
                ? 'SAVE FAILED (CHECK SIZE)'
                : 'ALL CHANGES SAVED'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {!resetConfirm ? (
              <button
                type="button"
                onClick={() => setResetConfirm(true)}
                className="border border-[#080808]/30 px-2.5 py-1 font-mono text-[10px] tracking-[0.15em] hover:bg-[#080808] hover:text-[#F3F1ED] cursor-pointer"
              >
                RESET DEFAULTS
              </button>
            ) : (
              <button
                type="button"
                onClick={handleResetAll}
                className="bg-red-600 px-2.5 py-1 font-mono text-[10px] tracking-[0.15em] text-white cursor-pointer"
              >
                CONFIRM RESET
              </button>
            )}
            <button
              type="button"
              onClick={() => setIsEditMode(false)}
              className="bg-[#080808] px-3 py-1 font-mono text-[10px] tracking-[0.18em] text-[#F3F1ED] cursor-pointer"
            >
              DONE EDITING
            </button>
          </div>
        </div>
      )}

      {/* Sticky Editorial Top Navigation */}
      <header className="sticky top-0 z-50 border-b border-[#F3F1ED]/12 bg-[#080808]/88 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-5 sm:px-10 py-4">
          {/* Top-Left Studio Wordmark Only (ABID FRMZ) */}
          <button
            type="button"
            onClick={() => {
              setActiveProjectId(null);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="font-display text-lg sm:text-xl font-extrabold tracking-[-0.03em] text-[#F3F1ED] uppercase cursor-pointer"
          >
            <EditableText
              isEditMode={isEditMode}
              label="Brand Name"
              value={config.brandName}
              onSave={(val) => updateConfigAndSave((prev) => ({ ...prev, brandName: val }))}
            >
              <span>{config.brandName}</span>
            </EditableText>
          </button>

          {/* Navigation Links + Touch Edit Toggle */}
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

            <button
              type="button"
              onClick={() => setIsEditMode((prev) => !prev)}
              className={`flex items-center gap-1.5 border px-3 py-1.5 font-mono text-[10px] sm:text-xs tracking-[0.18em] uppercase transition-colors cursor-pointer ${
                isEditMode
                  ? 'border-[#F3F1ED] bg-[#F3F1ED] text-[#080808]'
                  : 'border-[#F3F1ED]/30 bg-[#111111] text-[#F3F1ED] hover:border-[#F3F1ED]'
              }`}
            >
              <Pencil className="h-3 w-3" />
              <span>{isEditMode ? 'DONE' : 'EDIT SITE'}</span>
            </button>
          </nav>
        </div>

        {/* Scroll Progress Bar */}
        <div className="h-[1px] w-full bg-transparent">
          <div
            className="h-full bg-[#F3F1ED]/70 transition-all duration-150"
            style={{ width: `${scrollProgress}%` }}
          />
        </div>
      </header>

      {/* Conditional Case Study View vs. Main Portfolio */}
      {activeProject ? (
        <CaseStudyView
          project={activeProject}
          allProjects={config.projects}
          onClose={() => setActiveProjectId(null)}
          onSelectProject={(proj) => setActiveProjectId(proj.id)}
          setCursorLabel={setCursorLabel}
          isEditMode={isEditMode}
          onUpdateProject={handleUpdateProject}
        />
      ) : (
        <main className="font-sans">
          {/* ================================================================
              SECTION B: MINIMAL HERO (NO SHOWREEL)
          ================================================================ */}
          <section className="mx-auto max-w-[1440px] px-5 sm:px-10 pt-14 sm:pt-24 pb-16 sm:pb-24">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-10">
              <div className="max-w-4xl">
                <EditableText
                  isEditMode={isEditMode}
                  label="Professional Title"
                  value={config.title}
                  onSave={(val) => updateConfigAndSave((prev) => ({ ...prev, title: val }))}
                >
                  <p className="mb-5 font-mono text-xs tracking-[0.24em] text-[#999999] uppercase">
                    {config.title}
                  </p>
                </EditableText>

                <EditableText
                  isEditMode={isEditMode}
                  label="Hero Headline"
                  value={heroHeadline}
                  onSave={updateHeroHeadlineAndSave}
                >
                  <h1 className="font-display text-5xl sm:text-7xl lg:text-[6rem] font-extrabold tracking-[-0.04em] leading-[0.94] text-[#F3F1ED]">
                    {heroHeadline}
                  </h1>
                </EditableText>
              </div>

              <div className="flex flex-col gap-6 lg:items-end">
                <EditableText
                  isEditMode={isEditMode}
                  multiline
                  label="Hero Supporting Text"
                  value={heroSubtext}
                  onSave={updateHeroSubtextAndSave}
                >
                  <p className="max-w-sm text-base leading-relaxed text-[#999999] lg:text-right">
                    {heroSubtext}
                  </p>
                </EditableText>

                <div className="flex flex-wrap items-center gap-3">
                  <Magnetic>
                    <button
                      type="button"
                      onClick={() => scrollToSection('work')}
                      className="flex items-center gap-2 border border-[#F3F1ED] bg-[#F3F1ED] px-6 py-3.5 font-mono text-xs tracking-[0.2em] text-[#080808] hover:bg-transparent hover:text-[#F3F1ED] transition-colors uppercase cursor-pointer"
                    >
                      <span>WATCH WORK</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </button>
                  </Magnetic>

                  <Magnetic>
                    <button
                      type="button"
                      onClick={() => scrollToSection('contact')}
                      className="border border-[#F3F1ED]/25 px-6 py-3.5 font-mono text-xs tracking-[0.2em] text-[#F3F1ED] hover:border-[#F3F1ED] transition-colors uppercase cursor-pointer"
                    >
                      CONTACT
                    </button>
                  </Magnetic>
                </div>
              </div>
            </div>
          </section>

          {/* ================================================================
              SECTION C: SELECTED WORKS (2 LONG-FORM + 3 SHORT-FORM)
          ================================================================ */}
          <section
            id="work"
            className="border-t border-[#F3F1ED]/12 bg-[#080808] py-16 sm:py-24"
          >
            <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
              <RevealBlock>
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#F3F1ED]/12">
                  <h2 className="font-display text-4xl sm:text-5xl font-extrabold tracking-[-0.03em] text-[#F3F1ED]">
                    Selected Work
                  </h2>

                  {/* Format Filter + Add New Long-Form / Reel Buttons */}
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

                    {isEditMode && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleAddProject('LONG-FORM')}
                          className="flex items-center gap-1.5 border border-[#F3F1ED] bg-[#F3F1ED] px-3.5 py-2 font-mono text-[11px] tracking-[0.18em] text-[#080808] uppercase cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>+ LONG-FORM</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAddProject('REEL')}
                          className="flex items-center gap-1.5 border border-[#F3F1ED] bg-[#F3F1ED] px-3.5 py-2 font-mono text-[11px] tracking-[0.18em] text-[#080808] uppercase cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>+ SHORT-FORM</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </RevealBlock>

              {/* PART 1: 2 LONG-FORM WIDESCREEN VIDEO BLOCKS (16:9) */}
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
                        <ProjectCard
                          key={project.id}
                          project={project}
                          onSelect={(proj) => setActiveProjectId(proj.id)}
                          setCursorLabel={setCursorLabel}
                          isEditMode={isEditMode}
                          onUpdateProject={handleUpdateProject}
                          onDeleteProject={handleDeleteProject}
                        />
                      ))}
                    </div>
                  </div>
                )}

              {/* PART 2: 3 SHORT-FORM VERTICAL REEL VIDEO BLOCKS (9:16) */}
              {(selectedCategory === 'ALL' || selectedCategory === 'REELS') &&
                reelProjects.length > 0 && (
                  <div
                    className={`${
                      selectedCategory === 'ALL'
                        ? 'mt-16 sm:mt-24 border-t border-[#F3F1ED]/12 pt-12 sm:pt-16'
                        : 'mt-12 sm:mt-14'
                    }`}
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
                        <ProjectCard
                          key={project.id}
                          project={project}
                          onSelect={(proj) => setActiveProjectId(proj.id)}
                          setCursorLabel={setCursorLabel}
                          isEditMode={isEditMode}
                          onUpdateProject={handleUpdateProject}
                          onDeleteProject={handleDeleteProject}
                        />
                      ))}
                    </div>
                  </div>
                )}
            </div>
          </section>

          {/* ================================================================
              SECTION E: SERVICES (CLEAN & MINIMAL)
          ================================================================ */}
          <section
            id="capabilities"
            className="border-t border-[#F3F1ED]/12 bg-[#111111] py-16 sm:py-24"
          >
            <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
              <RevealBlock>
                <div className="pb-8 border-b border-[#F3F1ED]/12">
                  <h2 className="font-display text-4xl sm:text-5xl font-extrabold tracking-[-0.03em] text-[#F3F1ED]">
                    Services
                  </h2>
                </div>
              </RevealBlock>

              <div className="divide-y divide-[#F3F1ED]/12">
                {config.capabilities.map((cap, idx) => (
                  <div
                    key={cap.index}
                    className="group flex flex-col sm:flex-row sm:items-center justify-between gap-2 py-5 sm:py-6 transition-colors hover:bg-[#F3F1ED]/[0.02]"
                  >
                    <div className="flex items-baseline gap-5">
                      <span className="font-mono text-xs tracking-[0.2em] text-[#999999]">
                        {cap.index}
                      </span>
                      <EditableText
                        isEditMode={isEditMode}
                        label="Service Name"
                        value={cap.name}
                        onSave={(val) => {
                          const updated = [...config.capabilities];
                          updated[idx] = { ...cap, name: val.toUpperCase() };
                          updateConfigAndSave((prev) => ({ ...prev, capabilities: updated }));
                        }}
                      >
                        <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F3F1ED] group-hover:translate-x-2 transition-transform duration-300">
                          {cap.name}
                        </h3>
                      </EditableText>
                    </div>
                    <div className="font-mono text-[11px] tracking-[0.2em] text-[#999999] uppercase sm:text-right">
                      <EditableText
                        isEditMode={isEditMode}
                        label="Service Subtitle"
                        value={cap.subtitle}
                        onSave={(val) => {
                          const updated = [...config.capabilities];
                          updated[idx] = { ...cap, subtitle: val.toUpperCase() };
                          updateConfigAndSave((prev) => ({ ...prev, capabilities: updated }));
                        }}
                      >
                        <span>{cap.subtitle}</span>
                      </EditableText>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ================================================================
              SECTION F: ABOUT (MINIMAL)
          ================================================================ */}
          <section
            id="about"
            className="border-t border-[#F3F1ED]/12 bg-[#080808] py-16 sm:py-24"
          >
            <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
                {/* Portrait Column */}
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

                    <button
                      type="button"
                      onClick={() => setProfileModalOpen(true)}
                      className={`absolute bottom-4 right-4 flex items-center gap-2 border border-[#F3F1ED] bg-[#080808]/90 px-4 py-2.5 font-mono text-[11px] tracking-[0.18em] text-[#F3F1ED] hover:bg-[#F3F1ED] hover:text-[#080808] transition-all cursor-pointer ${
                        isEditMode ? 'opacity-100' : 'opacity-85 sm:opacity-0 sm:hover:opacity-100'
                      }`}
                    >
                      <Upload className="h-3.5 w-3.5" />
                      <span>REPLACE PHOTO</span>
                    </button>
                  </div>
                </div>

                {/* Name, Short Bio & Software */}
                <div className="lg:col-span-7">
                  <EditableText
                    isEditMode={isEditMode}
                    label="Full Name"
                    value={config.fullName}
                    onSave={(val) => updateConfigAndSave((prev) => ({ ...prev, fullName: val }))}
                  >
                    <h2 className="font-display text-4xl sm:text-6xl font-extrabold tracking-[-0.03em] text-[#F3F1ED]">
                      {config.fullName}
                    </h2>
                  </EditableText>

                  <div className="mt-6">
                    <EditableText
                      isEditMode={isEditMode}
                      multiline
                      label="Biography"
                      value={config.biography}
                      onSave={(val) =>
                        updateConfigAndSave((prev) => ({ ...prev, biography: val }))
                      }
                    >
                      <p className="max-w-2xl text-lg sm:text-xl leading-relaxed text-[#C7C7C7]">
                        {config.biography}
                      </p>
                    </EditableText>
                  </div>

                  {/* Software Strip */}
                  <div className="mt-10 border-t border-[#F3F1ED]/12 pt-8">
                    <span className="font-mono text-[11px] tracking-[0.22em] text-[#999999] uppercase">
                      SOFTWARE
                    </span>
                    <div className="mt-4 flex flex-wrap gap-3">
                      {config.software.map((sw, idx) => (
                        <EditableText
                          key={sw.name}
                          isEditMode={isEditMode}
                          label="Software Name"
                          value={sw.name}
                          onSave={(val) => {
                            const updated = [...config.software];
                            updated[idx] = { ...sw, name: val.toUpperCase() };
                            updateConfigAndSave((prev) => ({ ...prev, software: updated }));
                          }}
                        >
                          <span className="border border-[#F3F1ED]/15 bg-[#111111] px-4 py-2 font-mono text-xs tracking-[0.15em] text-[#F3F1ED]">
                            {sw.name}
                          </span>
                        </EditableText>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ================================================================
              SECTION G: CONTACT & EDITORIAL FOOTER
          ================================================================ */}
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
                    Send me a message and let&apos;s bring your idea to life.
                  </p>

                  {/* Direct Email + Copy Action */}
                  <div className="mt-10 flex flex-wrap items-center gap-4">
                    <EditableText
                      isEditMode={isEditMode}
                      label="Contact Email"
                      value={config.email}
                      onSave={(val) => updateConfigAndSave((prev) => ({ ...prev, email: val }))}
                    >
                      <a
                        href={`mailto:${config.email}`}
                        className="font-display text-2xl sm:text-3xl font-bold underline decoration-[#F3F1ED]/30 underline-offset-8 hover:decoration-[#F3F1ED] transition-colors"
                      >
                        {config.email}
                      </a>
                    </EditableText>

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

                  {/* Social Accounts (Instagram, Facebook & Twitter) */}
                  <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-6 border-t border-[#F3F1ED]/12 pt-8">
                    {config.socials.map((soc, idx) => (
                      <div
                        key={soc.label}
                        className={`group ${
                          isEditMode
                            ? 'border border-dashed border-[#F3F1ED]/35 bg-[#080808]/60 p-4'
                            : ''
                        }`}
                      >
                        <span className="block font-mono text-[10px] tracking-[0.22em] text-[#999999]">
                          {soc.label}
                        </span>
                        {isEditMode ? (
                          <div className="mt-2 flex flex-col gap-2.5">
                            <span className="font-mono text-xs text-[#F3F1ED] break-all">
                              {soc.handle}
                            </span>
                            <span className="font-mono text-[10px] text-[#999999] break-all">
                              {soc.url}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingSocialIndex(idx);
                                setSocialDraft({ handle: soc.handle, url: soc.url });
                              }}
                              className="mt-1 inline-flex items-center justify-center gap-1.5 border border-[#F3F1ED] bg-[#F3F1ED] px-3 py-2 font-mono text-[10px] tracking-[0.18em] text-[#080808] hover:bg-transparent hover:text-[#F3F1ED] transition-colors uppercase cursor-pointer"
                            >
                              <Pencil className="h-3 w-3" />
                              <span>EDIT HANDLE & LINK</span>
                            </button>
                          </div>
                        ) : (
                          <a
                            href={
                              soc.url && !/^https?:\/\//i.test(soc.url)
                                ? `https://${soc.url}`
                                : soc.url
                            }
                            target="_blank"
                            rel="noreferrer"
                            className="mt-1 inline-flex items-center gap-1 font-mono text-xs tracking-[0.12em] text-[#F3F1ED] hover:text-[#C7C7C7]"
                          >
                            <span>{soc.handle}</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Quick Project Brief Form */}
                <div className="lg:col-span-5 border border-[#F3F1ED]/15 bg-[#080808] p-6 sm:p-8">
                  <span className="font-mono text-xs tracking-[0.22em] text-[#999999] uppercase">
                    SEND A MESSAGE
                  </span>

                  {inquirySent ? (
                    <div className="mt-8 border border-[#F3F1ED]/25 p-6">
                      <p className="font-display text-xl font-bold text-[#F3F1ED]">
                        Message Ready for {config.fullName}
                      </p>
                      <p className="mt-2 text-sm text-[#999999]">
                        Your email app has been opened, or you can email{' '}
                        <span className="text-[#F3F1ED]">{config.email}</span> directly.
                      </p>
                      <button
                        type="button"
                        onClick={() => setInquirySent(false)}
                        className="mt-5 border border-[#F3F1ED]/30 px-4 py-2 font-mono text-xs tracking-[0.18em] text-[#F3F1ED] cursor-pointer"
                      >
                        SEND ANOTHER MESSAGE
                      </button>
                    </div>
                  ) : (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        const subject = encodeURIComponent(
                          `Editing Inquiry from ${inquiryForm.name || 'Client'}`
                        );
                        const body = encodeURIComponent(
                          `Name: ${inquiryForm.name}\nEmail: ${inquiryForm.email}\n\nProject Brief:\n${inquiryForm.brief}`
                        );
                        window.location.href = `mailto:${config.email}?subject=${subject}&body=${body}`;
                        setInquirySent(true);
                      }}
                      className="mt-6 space-y-4"
                    >
                      <div>
                        <label className="block font-mono text-[10px] tracking-[0.2em] text-[#999999] uppercase">
                          YOUR NAME / STUDIO
                        </label>
                        <input
                          type="text"
                          required
                          value={inquiryForm.name}
                          onChange={(e) =>
                            setInquiryForm((prev) => ({ ...prev, name: e.target.value }))
                          }
                          placeholder="Name or Production House"
                          className="mt-1.5 w-full border border-[#F3F1ED]/15 bg-[#111111] px-4 py-3 text-sm text-[#F3F1ED] focus:border-[#F3F1ED] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block font-mono text-[10px] tracking-[0.2em] text-[#999999] uppercase">
                          EMAIL ADDRESS
                        </label>
                        <input
                          type="email"
                          required
                          value={inquiryForm.email}
                          onChange={(e) =>
                            setInquiryForm((prev) => ({ ...prev, email: e.target.value }))
                          }
                          placeholder="you@domain.com"
                          className="mt-1.5 w-full border border-[#F3F1ED]/15 bg-[#111111] px-4 py-3 text-sm text-[#F3F1ED] focus:border-[#F3F1ED] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block font-mono text-[10px] tracking-[0.2em] text-[#999999] uppercase">
                          TELL ME ABOUT YOUR VIDEO
                        </label>
                        <textarea
                          rows={4}
                          required
                          value={inquiryForm.brief}
                          onChange={(e) =>
                            setInquiryForm((prev) => ({ ...prev, brief: e.target.value }))
                          }
                          placeholder="What kind of video do you need edited and when do you need it?"
                          className="mt-1.5 w-full border border-[#F3F1ED]/15 bg-[#111111] px-4 py-3 text-sm text-[#F3F1ED] focus:border-[#F3F1ED] focus:outline-none"
                        />
                      </div>

                      <button
                        type="submit"
                        className="flex w-full items-center justify-center gap-2 border border-[#F3F1ED] bg-[#F3F1ED] py-3.5 font-mono text-xs tracking-[0.2em] text-[#080808] hover:bg-transparent hover:text-[#F3F1ED] transition-colors uppercase cursor-pointer"
                      >
                        <Send className="h-3.5 w-3.5" />
                        <span>SEND MESSAGE</span>
                      </button>
                    </form>
                  )}
                </div>
              </div>

              {/* Footer Colophon */}
              <footer className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-[#F3F1ED]/12 pt-8 font-mono text-[11px] tracking-[0.2em] text-[#999999] uppercase">
                <span>
                  © {new Date().getFullYear()} {config.brandName} — {config.fullName}
                </span>
                <span>ALL FRAMES RESERVED // EDITORIAL PORTFOLIO</span>
              </footer>
            </div>
          </section>
        </main>
      )}

      {/* Profile Portrait Replacement Modal */}
      <MediaReplaceModal
        isOpen={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        title="Replace Portrait Photo (Image 01.jpg)"
        accept="image/*"
        currentUrl={config.profileImage}
        onApply={(newUrl) => {
          setProfileLoadError(false);
          updateConfigAndSave((prev) => ({ ...prev, profileImage: newUrl }));
        }}
      />

      {/* Social Media Handle & Profile URL Modal */}
      {editingSocialIndex !== null && config.socials[editingSocialIndex] && (
        <div
          onClick={() => setEditingSocialIndex(null)}
          className="fixed inset-0 z-[125] flex items-end sm:items-center justify-center bg-[#080808]/85 backdrop-blur-md p-0 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg border-t sm:border border-[#F3F1ED]/25 bg-[#111111] p-6 sm:p-8 text-[#F3F1ED] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#F3F1ED]/12 pb-3">
              <span className="font-mono text-[11px] tracking-[0.22em] text-[#999999] uppercase">
                EDIT {config.socials[editingSocialIndex].label} ACCOUNT
              </span>
              <button
                type="button"
                onClick={() => setEditingSocialIndex(null)}
                className="border border-[#F3F1ED]/20 p-2 text-[#F3F1ED] hover:bg-[#F3F1ED] hover:text-[#080808] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <label className="block font-mono text-[10px] tracking-[0.2em] text-[#999999] uppercase">
                  DISPLAY HANDLE OR NAME
                </label>
                <input
                  type="text"
                  value={socialDraft.handle}
                  onChange={(e) =>
                    setSocialDraft((prev) => ({ ...prev, handle: e.target.value }))
                  }
                  placeholder="@abidfrmz"
                  className="mt-1.5 w-full border border-[#F3F1ED]/25 bg-[#080808] p-3.5 text-base text-[#F3F1ED] focus:border-[#F3F1ED] focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] tracking-[0.2em] text-[#999999] uppercase">
                  ACCOUNT PROFILE LINK (URL)
                </label>
                <input
                  type="url"
                  value={socialDraft.url}
                  onChange={(e) =>
                    setSocialDraft((prev) => ({ ...prev, url: e.target.value }))
                  }
                  placeholder="https://instagram.com/yourhandle"
                  className="mt-1.5 w-full border border-[#F3F1ED]/25 bg-[#080808] p-3.5 text-base text-[#F3F1ED] focus:border-[#F3F1ED] focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setEditingSocialIndex(null)}
                className="border border-[#F3F1ED]/20 px-5 py-3 font-mono text-xs tracking-[0.2em] text-[#999999] hover:text-[#F3F1ED] cursor-pointer"
              >
                CANCEL
              </button>
              <button
                type="button"
                onClick={() => {
                  const trimmedUrl = socialDraft.url.trim();
                  const formattedUrl =
                    trimmedUrl && !/^https?:\/\//i.test(trimmedUrl)
                      ? `https://${trimmedUrl}`
                      : trimmedUrl;
                  updateConfigAndSave((prev) => {
                    const updated = [...prev.socials];
                    updated[editingSocialIndex] = {
                      ...updated[editingSocialIndex],
                      handle: socialDraft.handle.trim() || updated[editingSocialIndex].handle,
                      url: formattedUrl || updated[editingSocialIndex].url
                    };
                    return { ...prev, socials: updated };
                  });
                  setEditingSocialIndex(null);
                }}
                className="flex items-center gap-2 border border-[#F3F1ED] bg-[#F3F1ED] px-6 py-3 font-mono text-xs tracking-[0.2em] text-[#080808] hover:bg-transparent hover:text-[#F3F1ED] cursor-pointer"
              >
                <Check className="h-4 w-4" />
                <span>SAVE SOCIAL LINK</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
