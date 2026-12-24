/**
 * ============================================================================
 * Continuous Alternating Playlist Audio Engine
 * ============================================================================
 * Plays all configured tracks in order (1 -> 2 -> 1 -> 2 -> ...) forever
 * across every chapter without stopping at transitions. Both audio elements
 * are preloaded so switching from track 1 to track 2 and back is seamless.
 * ============================================================================
 */
window.FairytaleAudioEngine = (function () {
  class Engine {
    constructor(audioSources, onStateChange) {
      const list = Array.isArray(audioSources)
        ? audioSources.filter(Boolean)
        : audioSources
        ? [audioSources]
        : [];
      this.tracks = list;
      this.trackIndex = 0;
      this.onStateChange = typeof onStateChange === 'function' ? onStateChange : null;
      this.isPlaying = false;
      this.userPaused = false;
      this.volume = 0.55;
      this.players = this.tracks.map((src, idx) => {
        const audio = new Audio(src);
        audio.loop = this.tracks.length === 1;
        audio.preload = 'auto';
        audio.playsInline = true;
        audio.setAttribute('playsinline', '');
        audio.setAttribute('webkit-playsinline', '');
        try {
          audio.volume = this.volume;
        } catch (err) {
          // iOS Safari ignores programmatic volume changes cleanly
        }

        audio.addEventListener('play', () => {
          if (idx === this.trackIndex) {
            this.isPlaying = true;
            this.notify();
          }
        });

        audio.addEventListener('pause', () => {
          if (idx === this.trackIndex && !audio.ended) {
            this.isPlaying = false;
            this.notify();
          }
        });

        audio.addEventListener('ended', () => {
          if (this.userPaused || this.tracks.length === 0) return;
          if (this.tracks.length === 1) {
            audio.currentTime = 0;
            audio.play().catch(() => {});
            return;
          }
          // Immediately advance to the next track (1 -> 2 -> 1 -> 2 ...)
          const nextIdx = (idx + 1) % this.tracks.length;
          this.switchAndPlay(nextIdx);
        });

        return audio;
      });
    }

    get activeAudio() {
      return this.players[this.trackIndex] || null;
    }

    notify() {
      if (this.onStateChange) {
        this.onStateChange(this.isPlaying, this.trackIndex);
      }
    }

    switchAndPlay(nextIdx) {
      if (this.players.length === 0) return Promise.resolve(false);
      const prev = this.activeAudio;
      this.trackIndex = nextIdx % this.players.length;
      if (prev && prev !== this.activeAudio) {
        prev.pause();
        prev.currentTime = 0;
      }
      const next = this.activeAudio;
      next.currentTime = 0;
      next.volume = this.volume;
      return next
        .play()
        .then(() => {
          this.isPlaying = true;
          this.notify();
          return true;
        })
        .catch(() => {
          this.isPlaying = false;
          this.notify();
          return false;
        });
    }

    play(fromAuto) {
      const audio = this.activeAudio;
      if (!audio) return Promise.resolve(false);
      if (!fromAuto) {
        this.userPaused = false;
      } else if (this.userPaused) {
        return Promise.resolve(false);
      }
      audio.volume = this.volume;
      return audio
        .play()
        .then(() => {
          this.isPlaying = true;
          this.notify();
          return true;
        })
        .catch(() => {
          this.isPlaying = false;
          this.notify();
          return false;
        });
    }

    pause() {
      this.userPaused = true;
      this.players.forEach((audio) => {
        audio.pause();
      });
      this.isPlaying = false;
      this.notify();
    }

    toggle() {
      if (this.isPlaying) {
        this.pause();
      } else {
        this.play(false);
      }
      return this.isPlaying;
    }

    setVolume(val) {
      const clamped = Math.max(0, Math.min(1, Number(val)));
      this.volume = clamped;
      this.players.forEach((audio) => {
        audio.volume = clamped;
      });
    }
  }

  return Engine;
})();
