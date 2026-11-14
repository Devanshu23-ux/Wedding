import React, { useState, useEffect, useRef } from 'react';
const VIDEO_ID = 'I1pTqx8u9PY';
const START_SECONDS = 5;

let ytApiPromise;
function loadYouTubeApi() {
  if (ytApiPromise) return ytApiPromise;
  ytApiPromise = new Promise((resolve) => {
    if (window.YT && window.YT.Player) return resolve(window.YT);
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (prev) prev();
      resolve(window.YT);
    };
    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    document.head.appendChild(tag);
  });
  return ytApiPromise;
}

export function AudioPlayer() {
  const [isPlaying, setIsPlaying] = useState(false);
  const playerRef = useRef(null);
  const hostRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    loadYouTubeApi().then((YT) => {
      if (cancelled || !hostRef.current) return;
      playerRef.current = new YT.Player(hostRef.current, {
        videoId: VIDEO_ID,
        playerVars: { start: START_SECONDS, playsinline: 1, controls: 0, disablekb: 1, rel: 0 },
        events: {
          onReady: (e) => e.target.setVolume(50),
          onStateChange: (e) => {
            if (e.data === YT.PlayerState.PLAYING) setIsPlaying(true);
            else if (e.data === YT.PlayerState.PAUSED) setIsPlaying(false);
            else if (e.data === YT.PlayerState.ENDED) {
              e.target.seekTo(START_SECONDS, true);
              e.target.playVideo();
            }
          },
        },
      });
    });

    // VideoIntro dispatches this on the user's tap so playback is allowed
    const handlePlayRequest = () => {
      const p = playerRef.current;
      if (p && p.playVideo) p.playVideo();
    };
    window.addEventListener('bg-music-play', handlePlayRequest);

    return () => {
      cancelled = true;
      window.removeEventListener('bg-music-play', handlePlayRequest);
      if (playerRef.current && playerRef.current.destroy) playerRef.current.destroy();
      playerRef.current = null;
    };
  }, []);

  const toggleAudio = () => {
    const p = playerRef.current;
    if (!p || !p.playVideo) return;
    if (isPlaying) p.pauseVideo();
    else p.playVideo();
  };

  return (
    <>
      <div style={{ position: 'fixed', width: 1, height: 1, opacity: 0, pointerEvents: 'none', overflow: 'hidden', left: 0, bottom: 0 }}>
        <div ref={hostRef} />
      </div>
      <button
        className="btn-micro"
        onClick={toggleAudio}
        aria-label="Toggle background music"
        style={{
          position: 'fixed',
          bottom: '2rem',
          right: '2rem',
          zIndex: 100,
          width: '50px',
          height: '50px',
          borderRadius: '50%',
          background: 'var(--cream)',
          border: '1px solid #dcd1c4',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          boxShadow: '0 4px 15px rgba(0,0,0,0.1)',
          color: '#8a4f4c',
          transition: 'all 0.3s ease'
        }}
      >
        {isPlaying ? (
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
            <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
            <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
          </svg>
        ) : (
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
            <line x1="23" y1="9" x2="17" y2="15" />
            <line x1="17" y1="9" x2="23" y2="15" />
          </svg>
        )}
      </button>
    </>
  );
}
