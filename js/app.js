/**
 * ============================================================================
 * THE AMANA EXPERIENCE — Root Vue 3 Application
 * ============================================================================
 */
(function () {
  const { createApp, ref, computed, watch, onMounted, onBeforeUnmount } = Vue;
  const data = window.AMANA_DATA;
  const { SvgArtwork, LanternSkyBackdrop, TopNavBar } = window.AmanaComponents;

  const app = createApp({
    components: {
      SvgArtwork,
      LanternSkyBackdrop,
      TopNavBar
    },

    setup() {
      const currentStep = ref(0);
      const menuOpen = ref(false);

      // Entry Flow:
      // 1) 'intro-video' (video/2.mp4) -> before lock screen
      // 2) 'lock'        (271205 Laapataa/sunset lock screen)
      // 3) 'unlock-video'(video/1.mp4) -> after lock screen
      // 4) 'app'         (Chapter 01..12 + continuous 2-song playlist)
      const hasBeforeVideo = Boolean(
        data.introVideos && data.introVideos.beforeLock && data.introVideos.beforeLock.enabled && data.introVideos.beforeLock.src
      );
      const hasLockScreen = Boolean(data.lockScreen && data.lockScreen.enabled);
      const hasAfterVideo = Boolean(
        data.introVideos && data.introVideos.afterLock && data.introVideos.afterLock.enabled && data.introVideos.afterLock.src
      );

      const initialStage = hasBeforeVideo
        ? 'intro-video'
        : hasLockScreen
        ? 'lock'
        : hasAfterVideo
        ? 'unlock-video'
        : 'app';
      const entryStage = ref(initialStage);
      const isUnlocked = computed(() => entryStage.value === 'app');

      // Intro / Post-Unlock Video Player State
      const beforeVideoRef = ref(null);
      const afterVideoRef = ref(null);
      const videoMuted = ref(false);
      const videoPlaying = ref(false);
      const videoBlocked = ref(false);
      const pinInput = ref('');
      const pinError = ref('');
      const pinShaking = ref(false);
      const pinUnlocking = ref(false);
      const pinDigits = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

      // Calm Mode is permanently enabled site-wide (motion mode cancelled)
      document.body.classList.add('reduced-motion');

      // Audio state (plays the uploaded tracks in continuous alternating loop: 1 -> 2 -> 1 -> 2)
      const isPlaying = ref(false);
      const currentTrackIndex = ref(0);
      const volume = ref(0.55);
      const audioEngine = new window.FairytaleAudioEngine(
        data.music.tracks || data.music.audioSrc,
        (playing, trackIdx) => {
          isPlaying.value = playing;
          if (typeof trackIdx === 'number') {
            currentTrackIndex.value = trackIdx;
          }
        }
      );
      let unlockBound = false;

      function detachUnlockListeners() {
        if (!unlockBound) return;
        unlockBound = false;
        window.removeEventListener('pointerdown', handleFirstInteraction, true);
        window.removeEventListener('keydown', handleFirstInteraction, true);
      }

      function handleFirstInteraction(e) {
        const target = e.target;
        if (target && target.closest && target.closest('button[aria-label*="music"], .music-toggle-btn')) {
          detachUnlockListeners();
          return;
        }
        audioEngine.play(true).then((started) => {
          if (started || audioEngine.userPaused) {
            detachUnlockListeners();
          }
        });
      }

      // Wrap of 2025 & Irreplaceable page interactive quote highlight
      const selectedQuoteIndex = ref(null);
      const pickedCallIndex = ref(null);

      // Scrapbook Lightbox & Favourite Photo Preview
      const lightboxIndex = ref(null);
      const customPreview = ref(null);
      const brokenImages = ref({});

      // Chapter 11 — Fill-in-the-Blanks Friendship Quiz
      const quizIndex = ref(0);
      const quizAnswers = ref(Array(data.quiz.questions.length).fill(''));
      const quizCompleted = ref(false);
      const copyStatus = ref('');

      // Section 06 — Sealed Envelope Letter
      const letterOpened = ref(false);

      // Chapter 12 — Best Friend Certificate (University Rank Holder's Signature upload)
      const SIGN_STORAGE_KEY = 'amana_rankholder_sign';
      let initialSign = '';
      try {
        initialSign = window.localStorage.getItem(SIGN_STORAGE_KEY) || '';
      } catch (err) {
        initialSign = '';
      }
      const rankholderSign = ref(initialSign);
      const signUploadError = ref('');
      const signUploadStatus = ref('');
      const signInputRef = ref(null);

      function triggerSignUpload() {
        signUploadError.value = '';
        if (signInputRef.value) {
          signInputRef.value.click();
        }
      }

      function onSignFileChange(event) {
        const input = event.target;
        const file = input && input.files && input.files[0];
        if (!file) return;

        const nameLower = (file.name || '').toLowerCase();
        const typeLower = (file.type || '').toLowerCase();
        const validExt = /\.(jpe?g|png)$/.test(nameLower);
        const validMime = typeLower === 'image/jpeg' || typeLower === 'image/png';

        if (!validExt && !validMime) {
          signUploadError.value = 'Please upload a .jpg, .jpeg, or .png image file.';
          signUploadStatus.value = '';
          input.value = '';
          return;
        }

        if (file.size > 8 * 1024 * 1024) {
          signUploadError.value = 'Image is too large. Please choose a file under 8 MB.';
          signUploadStatus.value = '';
          input.value = '';
          return;
        }

        const reader = new FileReader();
        reader.onload = () => {
          const dataUrl = typeof reader.result === 'string' ? reader.result : '';
          if (!dataUrl) {
            signUploadError.value = 'Could not read that image. Please try another file.';
            return;
          }
          rankholderSign.value = dataUrl;
          signUploadError.value = '';
          signUploadStatus.value = 'Signature added to the certificate!';
          try {
            window.localStorage.setItem(SIGN_STORAGE_KEY, dataUrl);
          } catch (err) {
            // Still displays in memory for this session if storage quota is full
          }
        };
        reader.onerror = () => {
          signUploadError.value = 'Could not read that file. Please try again.';
        };
        reader.readAsDataURL(file);
        input.value = '';
      }

      function removeRankholderSign() {
        rankholderSign.value = '';
        signUploadError.value = '';
        signUploadStatus.value = '';
        try {
          window.localStorage.removeItem(SIGN_STORAGE_KEY);
        } catch (err) {
          // ignore
        }
      }

      function loadImage(src) {
        return new Promise((resolve, reject) => {
          const img = new Image();
          img.onload = () => resolve(img);
          img.onerror = () => reject(new Error('Failed to load image'));
          img.src = src;
        });
      }

      async function downloadSignedCertificate() {
        signUploadError.value = '';
        try {
          const certImg = await loadImage(data.certificate.imageSrc);
          const canvas = document.createElement('canvas');
          const cw = certImg.naturalWidth || 2000;
          const ch = certImg.naturalHeight || 1414;
          canvas.width = cw;
          canvas.height = ch;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(certImg, 0, 0, cw, ch);

          if (rankholderSign.value) {
            const sigImg = await loadImage(rankholderSign.value);
            // Aligns directly above the left signature line on certificate.png
            const boxX = cw * 0.302;
            const boxY = ch * 0.786;
            const boxW = cw * 0.166;
            const boxH = ch * 0.081;
            const scale = Math.min(boxW / sigImg.naturalWidth, boxH / sigImg.naturalHeight);
            const drawW = sigImg.naturalWidth * scale;
            const drawH = sigImg.naturalHeight * scale;
            const drawX = boxX + (boxW - drawW) / 2;
            const drawY = boxY + (boxH - drawH);
            ctx.drawImage(sigImg, drawX, drawY, drawW, drawH);
          }

          const triggerDownload = (href, revokeAfter) => {
            const link = document.createElement('a');
            link.download = 'Amana_Danvanth_Certificate.png';
            link.href = href;
            link.rel = 'noopener';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            if (revokeAfter) {
              window.setTimeout(() => URL.revokeObjectURL(href), 1500);
            }
            signUploadStatus.value = 'Certificate downloaded!';
          };

          if (canvas.toBlob) {
            canvas.toBlob((blob) => {
              if (blob) {
                triggerDownload(URL.createObjectURL(blob), true);
              } else {
                triggerDownload(canvas.toDataURL('image/png'), false);
              }
            }, 'image/png');
          } else {
            triggerDownload(canvas.toDataURL('image/png'), false);
          }
        } catch (err) {
          signUploadError.value = 'Could not export the certificate right now.';
        }
      }

      // Section 10 — Confetti pieces for final birthday reveal
      const confettiPieces = Array.from({ length: 28 }, (_, i) => {
        const colors = ['#D6A84F', '#F4CE7A', '#6B4E9B', '#EEE8FA', '#FFF9EF'];
        return {
          id: i,
          left: `${(i * 17 + 4) % 97}%`,
          color: colors[i % colors.length],
          dur: `${3.8 + (i % 4) * 0.7}s`,
          delay: `${(i % 7) * 0.45}s`
        };
      });

      const currentSection = computed(() => data.sections[currentStep.value]);

      const currentLightboxItem = computed(() => {
        if (customPreview.value) return customPreview.value;
        if (lightboxIndex.value === null) return null;
        return data.scrapbook[lightboxIndex.value] || null;
      });

      const currentQuizQuestion = computed(() => {
        return data.quiz.questions[quizIndex.value] || null;
      });

      const answeredQuizCount = computed(() => {
        return quizAnswers.value.filter((a) => a && a.trim().length > 0).length;
      });

      const quizResult = computed(() => {
        return (
          data.quiz.results.find((r) => answeredQuizCount.value >= r.minAnswered) ||
          data.quiz.results[data.quiz.results.length - 1]
        );
      });

      function goToStep(index) {
        const clamped = Math.max(0, Math.min(data.sections.length - 1, index));
        currentStep.value = clamped;
        menuOpen.value = false;
        try {
          window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
        } catch (err) {
          window.scrollTo(0, 0);
        }
      }

      function nextStep() {
        goToStep(currentStep.value + 1);
      }

      function prevStep() {
        goToStep(currentStep.value - 1);
      }

      function toggleMusic() {
        detachUnlockListeners();
        audioEngine.toggle();
      }

      function onVolumeChange(event) {
        const val = Number(event.target.value);
        volume.value = val;
        audioEngine.setVolume(val);
      }

      function openLightbox(idx) {
        customPreview.value = null;
        lightboxIndex.value = idx;
      }

      function openGalleryPreview(photo, groupTitle) {
        lightboxIndex.value = null;
        customPreview.value = {
          id: photo.src,
          src: photo.src,
          caption: photo.caption,
          dateLabel: groupTitle,
          alt: photo.caption
        };
      }

      function closeLightbox() {
        lightboxIndex.value = null;
        customPreview.value = null;
      }

      function stepLightbox(delta) {
        if (lightboxIndex.value === null) return;
        const len = data.scrapbook.length;
        lightboxIndex.value = (lightboxIndex.value + delta + len) % len;
      }

      function markImageBroken(id) {
        brokenImages.value[id] = true;
      }

      function hasValidPhoto(item) {
        return Boolean(item.src) && !brokenImages.value[item.id];
      }

      function prevQuizQuestion() {
        if (quizIndex.value > 0) {
          quizIndex.value -= 1;
        }
      }

      function nextQuizQuestion() {
        if (quizIndex.value + 1 < data.quiz.questions.length) {
          quizIndex.value += 1;
        } else {
          quizCompleted.value = true;
        }
      }

      function reviewQuizQuestions() {
        quizCompleted.value = false;
      }

      function copyQuizAnswers() {
        const lines = data.quiz.questions.map((q, idx) => {
          const ans = (quizAnswers.value[idx] || '').trim() || '(Skipped)';
          return `${q.question}\nAnswer: ${ans}`;
        });
        const fullText = `Amana’s Friendship Quiz Answers\n\n${lines.join('\n\n')}`;

        const fallbackCopy = () => {
          try {
            const ta = document.createElement('textarea');
            ta.value = fullText;
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            document.body.removeChild(ta);
            copyStatus.value = 'Copied! Paste & share with Danvanth.';
          } catch (err) {
            copyStatus.value = 'Copy unavailable in this browser.';
          }
        };

        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(fullText).then(
            () => {
              copyStatus.value = 'Copied! Paste & share with Danvanth.';
            },
            fallbackCopy
          );
        } else {
          fallbackCopy();
        }
      }

      function resetQuiz() {
        quizIndex.value = 0;
        quizAnswers.value = Array(data.quiz.questions.length).fill('');
        quizCompleted.value = false;
        copyStatus.value = '';
      }

      function replayJourney() {
        selectedQuoteIndex.value = null;
        pickedCallIndex.value = null;
        resetQuiz();
        letterOpened.value = false;
        lightboxIndex.value = null;
        customPreview.value = null;
        goToStep(0);
      }

      function clearPin() {
        if (pinUnlocking.value) return;
        pinInput.value = '';
        pinError.value = '';
      }

      function backspacePin() {
        if (pinUnlocking.value || !pinInput.value.length) return;
        pinInput.value = pinInput.value.slice(0, -1);
        pinError.value = '';
      }

      function startBackgroundMusic() {
        audioEngine.play(true).then((started) => {
          if (!started && !audioEngine.userPaused && !unlockBound) {
            unlockBound = true;
            window.addEventListener('pointerdown', handleFirstInteraction, true);
            window.addEventListener('keydown', handleFirstInteraction, true);
          }
        });
      }

      function getActiveVideoEl() {
        if (entryStage.value === 'intro-video') return beforeVideoRef.value;
        if (entryStage.value === 'unlock-video') return afterVideoRef.value;
        return null;
      }

      function attemptVideoPlay(el, preferSound) {
        if (!el) return;
        videoBlocked.value = false;
        el.playsInline = true;
        el.muted = !preferSound;
        videoMuted.value = el.muted;
        const p = el.play();
        if (p && typeof p.then === 'function') {
          p.then(() => {
            videoPlaying.value = true;
            videoBlocked.value = false;
          }).catch(() => {
            if (preferSound) {
              // Fallback to muted autoplay so the video starts cleanly on frame 1
              el.muted = true;
              videoMuted.value = true;
              el.play()
                .then(() => {
                  videoPlaying.value = true;
                  videoBlocked.value = false;
                })
                .catch(() => {
                  videoPlaying.value = false;
                  videoBlocked.value = true;
                });
            } else {
              videoPlaying.value = false;
              videoBlocked.value = true;
            }
          });
        }
      }

      function toggleVideoSound() {
        const el = getActiveVideoEl();
        if (!el) return;
        el.muted = !el.muted;
        videoMuted.value = el.muted;
        if (el.paused) {
          el.play()
            .then(() => {
              videoPlaying.value = true;
              videoBlocked.value = false;
            })
            .catch(() => {});
        }
      }

      function toggleVideoPlayback() {
        const el = getActiveVideoEl();
        if (!el) return;
        if (el.paused) {
          el.play()
            .then(() => {
              videoPlaying.value = true;
              videoBlocked.value = false;
            })
            .catch(() => {});
        } else {
          el.pause();
          videoPlaying.value = false;
        }
      }

      function finishBeforeVideo() {
        if (beforeVideoRef.value) {
          beforeVideoRef.value.pause();
        }
        videoPlaying.value = false;
        videoBlocked.value = false;
        if (hasLockScreen) {
          entryStage.value = 'lock';
        } else if (hasAfterVideo) {
          entryStage.value = 'unlock-video';
          window.setTimeout(() => attemptVideoPlay(afterVideoRef.value, true), 40);
        } else {
          entryStage.value = 'app';
          startBackgroundMusic();
        }
        window.scrollTo(0, 0);
      }

      function finishAfterVideo() {
        if (afterVideoRef.value) {
          afterVideoRef.value.pause();
        }
        videoPlaying.value = false;
        videoBlocked.value = false;
        entryStage.value = 'app';
        window.scrollTo(0, 0);
        detachUnlockListeners();
        audioEngine.play(false);
      }

      function pressPinDigit(digit) {
        if (entryStage.value !== 'lock' || pinUnlocking.value) return;
        const targetCode = (data.lockScreen && data.lockScreen.code) || '271205';
        if (pinInput.value.length >= targetCode.length) return;
        pinInput.value += String(digit);
        pinError.value = '';

        if (pinInput.value.length === targetCode.length) {
          if (pinInput.value === targetCode) {
            pinUnlocking.value = true;
            detachUnlockListeners();
            window.setTimeout(() => {
              pinUnlocking.value = false;
              pinInput.value = '';
              if (hasAfterVideo) {
                entryStage.value = 'unlock-video';
                window.setTimeout(() => attemptVideoPlay(afterVideoRef.value, true), 40);
              } else {
                entryStage.value = 'app';
                audioEngine.play(false);
              }
              window.scrollTo(0, 0);
            }, 340);
          } else {
            pinShaking.value = true;
            pinError.value =
              (data.lockScreen && data.lockScreen.wrongHint) || 'Wrong code — try again';
            window.setTimeout(() => {
              pinShaking.value = false;
              pinInput.value = '';
            }, 480);
          }
        }
      }

      function handleKeydown(e) {
        if (entryStage.value === 'lock') {
          if (e.key >= '0' && e.key <= '9') {
            pressPinDigit(e.key);
          } else if (e.key === 'Backspace') {
            e.preventDefault();
            backspacePin();
          } else if (e.key === 'Escape') {
            clearPin();
          }
          return;
        }
        if (entryStage.value === 'intro-video') {
          if (e.key === 'Escape') finishBeforeVideo();
          return;
        }
        if (entryStage.value === 'unlock-video') {
          if (e.key === 'Escape') finishAfterVideo();
          return;
        }
        if (e.key === 'Escape') {
          if (currentLightboxItem.value !== null) closeLightbox();
          if (menuOpen.value) menuOpen.value = false;
        } else if (lightboxIndex.value !== null && e.key === 'ArrowRight') {
          stepLightbox(1);
        } else if (lightboxIndex.value !== null && e.key === 'ArrowLeft') {
          stepLightbox(-1);
        }
      }

      onMounted(() => {
        window.addEventListener('keydown', handleKeydown);
        if (entryStage.value === 'intro-video') {
          window.setTimeout(() => attemptVideoPlay(beforeVideoRef.value, true), 60);
        } else if (entryStage.value === 'unlock-video') {
          window.setTimeout(() => attemptVideoPlay(afterVideoRef.value, true), 60);
        } else if (entryStage.value === 'app') {
          startBackgroundMusic();
        }
      });

      onBeforeUnmount(() => {
        window.removeEventListener('keydown', handleKeydown);
        detachUnlockListeners();
        audioEngine.pause();
      });

      return {
        data,
        entryStage,
        isUnlocked,
        beforeVideoRef,
        afterVideoRef,
        videoMuted,
        videoPlaying,
        videoBlocked,
        toggleVideoSound,
        toggleVideoPlayback,
        finishBeforeVideo,
        finishAfterVideo,
        pinInput,
        pinError,
        pinShaking,
        pinUnlocking,
        pinDigits,
        pressPinDigit,
        backspacePin,
        clearPin,
        currentStep,
        currentSection,
        menuOpen,
        selectedQuoteIndex,
        pickedCallIndex,
        isPlaying,
        currentTrackIndex,
        volume,
        lightboxIndex,
        customPreview,
        currentLightboxItem,
        quizIndex,
        quizAnswers,
        answeredQuizCount,
        quizCompleted,
        copyStatus,
        currentQuizQuestion,
        quizResult,
        letterOpened,
        rankholderSign,
        signUploadError,
        signUploadStatus,
        signInputRef,
        triggerSignUpload,
        onSignFileChange,
        removeRankholderSign,
        downloadSignedCertificate,
        confettiPieces,
        goToStep,
        nextStep,
        prevStep,
        toggleMusic,
        onVolumeChange,
        openLightbox,
        openGalleryPreview,
        closeLightbox,
        stepLightbox,
        markImageBroken,
        hasValidPhoto,
        prevQuizQuestion,
        nextQuizQuestion,
        reviewQuizQuestions,
        copyQuizAnswers,
        resetQuiz,
        replayJourney
      };
    },

    template: `
      <!-- Stage 1: Intro Video (video/2.mp4) — plays BEFORE the lock screen -->
      <div
        v-if="entryStage === 'intro-video'"
        class="video-stage-screen"
        role="dialog"
        aria-modal="true"
        aria-label="Intro birthday video"
      >
        <div class="video-stage-shell">
          <video
            ref="beforeVideoRef"
            class="video-stage-player"
            :src="data.introVideos.beforeLock.src"
            playsinline
            webkit-playsinline
            autoplay
            preload="auto"
            @play="videoPlaying = true; videoBlocked = false"
            @pause="videoPlaying = false"
            @ended="finishBeforeVideo"
            @click="toggleVideoPlayback"
          ></video>

          <button
            v-if="videoBlocked"
            type="button"
            class="video-play-overlay"
            @click="toggleVideoPlayback"
            aria-label="Play video"
          >
            ▶ Play Video
          </button>
        </div>

        <div class="video-stage-controls">
          <button
            type="button"
            class="video-ctrl-btn"
            @click="toggleVideoPlayback"
            :aria-label="videoPlaying ? 'Pause video' : 'Play video'"
          >
            {{ videoPlaying ? '⏸ Pause' : '▶ Play' }}
          </button>
          <button
            type="button"
            class="video-ctrl-btn"
            :class="{ 'is-highlight': videoMuted }"
            @click="toggleVideoSound"
            :aria-label="videoMuted ? 'Unmute video' : 'Mute video'"
          >
            {{ videoMuted ? '🔊 Tap for Sound' : '🔇 Mute' }}
          </button>
          <button
            type="button"
            class="btn-gold video-skip-btn"
            @click="finishBeforeVideo"
          >
            {{ data.introVideos.beforeLock.skipLabel }}
          </button>
        </div>
      </div>

      <!-- Stage 2: Secret Passcode Lock Screen -->
      <div v-else-if="entryStage === 'lock'" class="lock-screen" role="dialog" aria-modal="true" aria-labelledby="lock-title">
        <!-- Decorative Laapataa Ladies marigold garland corner accents -->
        <svg class="lock-garland lock-garland-tl" viewBox="0 0 220 140" fill="none" aria-hidden="true">
          <path d="M-10 24 Q70 96 190 -8" stroke="#F4B429" stroke-width="2.5" stroke-dasharray="4 4" opacity="0.7" />
          <circle cx="24" cy="48" r="18" fill="#F39C12" />
          <circle cx="24" cy="48" r="12" fill="#FFD166" />
          <circle cx="58" cy="54" r="15" fill="#E67E22" />
          <circle cx="58" cy="54" r="9" fill="#F9C74F" />
          <circle cx="94" cy="44" r="17" fill="#F5B731" />
          <circle cx="94" cy="44" r="10" fill="#FFE082" />
          <circle cx="128" cy="24" r="14" fill="#E67E22" />
          <circle cx="128" cy="24" r="8" fill="#F9C74F" />
          <circle cx="158" cy="6" r="12" fill="#F39C12" />
          <path d="M8 70 Q2 96 20 106 Q36 92 26 68 Z" fill="#1E7B6C" opacity="0.88" />
          <path d="M74 62 Q68 86 86 94 Q100 80 90 58 Z" fill="#1E7B6C" opacity="0.85" />
        </svg>

        <svg class="lock-garland lock-garland-tr" viewBox="0 0 220 140" fill="none" aria-hidden="true">
          <path d="M230 24 Q150 96 30 -8" stroke="#F4B429" stroke-width="2.5" stroke-dasharray="4 4" opacity="0.7" />
          <circle cx="196" cy="48" r="18" fill="#F39C12" />
          <circle cx="196" cy="48" r="12" fill="#FFD166" />
          <circle cx="162" cy="54" r="15" fill="#E67E22" />
          <circle cx="162" cy="54" r="9" fill="#F9C74F" />
          <circle cx="126" cy="44" r="17" fill="#F5B731" />
          <circle cx="126" cy="44" r="10" fill="#FFE082" />
          <circle cx="92" cy="24" r="14" fill="#E67E22" />
          <circle cx="92" cy="24" r="8" fill="#F9C74F" />
          <path d="M212 70 Q218 96 200 106 Q184 92 194 68 Z" fill="#1E7B6C" opacity="0.88" />
        </svg>

        <div class="lock-layout">
          <!-- Left: Tilted Polaroid inspired by Laapataa Ladies -->
          <div class="lock-polaroid-col">
            <div class="lock-polaroid">
              <!-- Top-right marigold silk bow sticker -->
              <svg class="lock-sticker lock-bow" viewBox="0 0 110 90" aria-hidden="true">
                <path d="M55 44 C32 10 8 18 14 44 C18 62 42 54 55 44 Z" fill="#FFD166" stroke="#8C3B0A" stroke-width="2.5" />
                <path d="M55 44 C78 10 102 18 96 44 C92 62 68 54 55 44 Z" fill="#F4B429" stroke="#8C3B0A" stroke-width="2.5" />
                <path d="M50 48 L34 82 L48 74 L54 84 L58 50 Z" fill="#E67E22" stroke="#8C3B0A" stroke-width="2.2" stroke-linejoin="round" />
                <path d="M60 48 L76 82 L62 74 L56 84 L52 50 Z" fill="#F5B731" stroke="#8C3B0A" stroke-width="2.2" stroke-linejoin="round" />
                <ellipse cx="55" cy="44" rx="11" ry="10" fill="#D93848" stroke="#8C3B0A" stroke-width="2.5" />
              </svg>

              <div class="lock-polaroid-photo">
                <img :src="data.lockScreen.polaroidSrc" :alt="data.lockScreen.polaroidAlt" />
              </div>

              <div class="lock-polaroid-caption">{{ data.lockScreen.polaroidCaption }}</div>

              <!-- Bottom-left marigold blossom charm sticker -->
              <svg class="lock-sticker lock-charm" viewBox="0 0 90 90" aria-hidden="true">
                <circle cx="45" cy="45" r="30" fill="#F39C12" stroke="#8C3B0A" stroke-width="2.5" />
                <circle cx="45" cy="24" r="10" fill="#FFD166" />
                <circle cx="64" cy="36" r="10" fill="#FFD166" />
                <circle cx="58" cy="60" r="10" fill="#FFD166" />
                <circle cx="32" cy="60" r="10" fill="#FFD166" />
                <circle cx="26" cy="36" r="10" fill="#FFD166" />
                <circle cx="45" cy="45" r="14" fill="#C92A3E" />
                <circle cx="45" cy="45" r="6" fill="#FFE082" />
              </svg>
            </div>
          </div>

          <!-- Right: 6-Digit Secret Passcode Keypad -->
          <div class="lock-pad-col">
            <div class="lock-badge" :class="{ 'is-open': pinUnlocking }" aria-hidden="true">
              <svg viewBox="0 0 48 48" width="30" height="30" fill="none">
                <path
                  v-if="pinUnlocking"
                  d="M16 21 V15 C16 9.5 21 6 26.5 7 C30 7.7 32.5 10.5 33 14"
                  stroke="#FFE082"
                  stroke-width="3.6"
                  stroke-linecap="round"
                />
                <path
                  v-else
                  d="M16 21 V15 C16 10.6 19.6 7 24 7 C28.4 7 32 10.6 32 15 V21"
                  stroke="#FFE082"
                  stroke-width="3.6"
                  stroke-linecap="round"
                />
                <rect x="11" y="20" width="26" height="21" rx="6" fill="#F4B429" stroke="#8C3B0A" stroke-width="2" />
                <circle cx="24" cy="30" r="3.2" fill="#8C1226" />
                <path d="M24 32 V36" stroke="#8C1226" stroke-width="2.6" stroke-linecap="round" />
              </svg>
            </div>

            <p class="lock-kicker">{{ data.lockScreen.kicker }}</p>
            <h1 id="lock-title" class="lock-title">{{ data.lockScreen.title }}</h1>

            <div class="lock-dots" :class="{ 'is-shake': pinShaking }" aria-live="polite" :aria-label="pinInput.length + ' of 6 digits entered'">
              <span
                v-for="n in 6"
                :key="n"
                class="lock-dot"
                :class="{ 'is-filled': n <= pinInput.length, 'is-unlocked': pinUnlocking }"
              ></span>
            </div>

            <p class="lock-hint" :class="{ 'is-error': !!pinError }">
              {{ pinError || data.lockScreen.hint }}
            </p>

            <div class="lock-keypad" role="group" aria-label="Passcode keypad">
              <button
                v-for="d in pinDigits"
                :key="d"
                type="button"
                class="lock-key"
                @click="pressPinDigit(d)"
              >
                {{ d }}
              </button>
              <button
                type="button"
                class="lock-key lock-key-ghost"
                @click="clearPin"
                aria-label="Clear passcode"
                title="Clear"
              >
                ✕
              </button>
              <button
                type="button"
                class="lock-key"
                @click="pressPinDigit('0')"
              >
                0
              </button>
              <button
                type="button"
                class="lock-key lock-key-ghost"
                @click="backspacePin"
                aria-label="Delete last digit"
                title="Backspace"
              >
                ⌫
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Stage 3: Post-Unlock Video (video/1.mp4) — plays AFTER unlocking the lock screen -->
      <div
        v-else-if="entryStage === 'unlock-video'"
        class="video-stage-screen"
        role="dialog"
        aria-modal="true"
        aria-label="Welcome birthday video"
      >
        <div class="video-stage-shell">
          <video
            ref="afterVideoRef"
            class="video-stage-player"
            :src="data.introVideos.afterLock.src"
            playsinline
            webkit-playsinline
            autoplay
            preload="auto"
            @play="videoPlaying = true; videoBlocked = false"
            @pause="videoPlaying = false"
            @ended="finishAfterVideo"
            @click="toggleVideoPlayback"
          ></video>

          <button
            v-if="videoBlocked"
            type="button"
            class="video-play-overlay"
            @click="toggleVideoPlayback"
            aria-label="Play video"
          >
            ▶ Play Video
          </button>
        </div>

        <div class="video-stage-controls">
          <button
            type="button"
            class="video-ctrl-btn"
            @click="toggleVideoPlayback"
            :aria-label="videoPlaying ? 'Pause video' : 'Play video'"
          >
            {{ videoPlaying ? '⏸ Pause' : '▶ Play' }}
          </button>
          <button
            type="button"
            class="video-ctrl-btn"
            :class="{ 'is-highlight': videoMuted }"
            @click="toggleVideoSound"
            :aria-label="videoMuted ? 'Unmute video' : 'Mute video'"
          >
            {{ videoMuted ? '🔊 Tap for Sound' : '🔇 Mute' }}
          </button>
          <button
            type="button"
            class="btn-gold video-skip-btn"
            @click="finishAfterVideo"
          >
            {{ data.introVideos.afterLock.skipLabel }}
          </button>
        </div>
      </div>

      <!-- Stage 4: Main Birthday Experience (Chapters 01–12) -->
      <div v-else class="app-shell">
        <LanternSkyBackdrop />

        <TopNavBar
          :current-step="currentStep"
          :total-steps="data.sections.length"
          :is-playing="isPlaying"
          @go-home="goToStep(0)"
          @toggle-menu="menuOpen = !menuOpen"
          @toggle-music="toggleMusic"
        />

        <!-- Chapters Quick-Jump Drawer -->
        <Transition name="pop-fade">
          <div
            v-if="menuOpen"
            class="drawer-backdrop"
            @click.self="menuOpen = false"
            role="dialog"
            aria-modal="true"
            aria-label="Journey chapters"
          >
            <nav class="drawer-panel">
              <div class="drawer-header">
                <h2 class="drawer-title">Lantern Chapters</h2>
                <button
                  type="button"
                  class="icon-pill"
                  @click="menuOpen = false"
                  aria-label="Close chapters menu"
                >
                  ✕
                </button>
              </div>
              <div class="drawer-list">
                <button
                  v-for="(sec, idx) in data.sections"
                  :key="sec.id"
                  type="button"
                  class="drawer-item"
                  :class="{ 'is-current': currentStep === idx }"
                  @click="goToStep(idx)"
                >
                  <span class="drawer-num">{{ sec.num }}</span>
                  <span>{{ sec.title }}</span>
                </button>
              </div>
            </nav>
          </div>
        </Transition>

        <!-- Main Guided Experience Stage -->
        <main class="main-stage">
          <Transition name="chapter-fade" mode="out-in">
            <!-- 01 — Welcome Under the Lantern Sky -->
            <section
              v-if="currentStep === 0"
              key="welcome"
              class="stage-panel welcome-stage"
              aria-labelledby="welcome-heading"
            >
              <h1 id="welcome-heading" class="welcome-title">
                Hey <span>{{ data.profile.recipientName }}</span>! A little world has been made just for you.
              </h1>

              <div class="welcome-poetic">
                <p v-for="(line, i) in data.welcome.copyParagraphs" :key="i">{{ line }}</p>
              </div>

              <button type="button" class="btn-gold" @click="nextStep">
                <span>{{ data.welcome.ctaLabel }}</span>
                <span aria-hidden="true">→</span>
              </button>
            </section>

            <!-- 02 — Amana Rewind / Wrap of 2025 (Part 1) -->
            <section
              v-else-if="currentStep === 1"
              key="wrap-1"
              class="stage-panel wrap-stage"
              aria-labelledby="wrap1-heading"
            >
              <span class="section-kicker">Chapter 02 • 2025 Rewind</span>
              <h2 id="wrap1-heading" class="section-heading">Amana 😂 Rewind / Wrap of 2025</h2>
              <p class="section-lead">{{ data.wrap2025Part1.subtitle }}</p>

              <!-- Wrap Items 01–16 in Exact Order -->
              <div class="wrap-grid">
                <template v-for="item in data.wrap2025Part1.items" :key="item.num">
                  <div v-if="item.type === 'uno'" class="uno-scoreboard wrap-span-full" :class="{ 'has-wrap-bg': !!item.bg }">
                    <div
                      v-if="item.bg"
                      class="wrap-bg-layer"
                      :style="{ backgroundImage: 'url(' + item.bg + ')' }"
                      aria-hidden="true"
                    ></div>
                    <div class="uno-header">
                      <strong>{{ item.title }}</strong>
                      <span class="uno-total">{{ item.total }}</span>
                    </div>
                    <div class="uno-bars">
                      <div class="uno-stat-row">
                        <span>Danvanth Wins</span>
                        <strong>{{ item.danvanthWins }}+</strong>
                      </div>
                      <div class="uno-bar-track">
                        <div class="uno-bar-fill is-danvanth" style="width: 65%;"></div>
                      </div>
                      <div class="uno-stat-row">
                        <span>Amana Wins</span>
                        <strong>{{ item.amanaWins }}+</strong>
                      </div>
                      <div class="uno-bar-track">
                        <div class="uno-bar-fill is-amana" style="width: 35%;"></div>
                      </div>
                    </div>
                    <p class="uno-note">{{ item.note }}</p>
                  </div>

                  <div v-else-if="item.type === 'dialogues'" class="dialogue-wall wrap-span-2" :class="{ 'has-wrap-bg': !!item.bg }">
                    <div
                      v-if="item.bg"
                      class="wrap-bg-layer"
                      :style="{ backgroundImage: 'url(' + item.bg + ')' }"
                      aria-hidden="true"
                    ></div>
                    <h3 class="dialogue-wall-title">{{ item.title }}</h3>
                    <div class="dialogue-chips">
                      <button
                        v-for="(quote, qIdx) in item.quotes"
                        :key="qIdx"
                        type="button"
                        class="dialogue-chip"
                        :class="{ 'is-picked': selectedQuoteIndex === qIdx }"
                        @click="selectedQuoteIndex = qIdx"
                      >
                        {{ quote }}
                      </button>
                    </div>
                    <p v-if="selectedQuoteIndex !== null" class="dialogue-echo">
                      Iconic Amana Dialogue #{{ selectedQuoteIndex + 1 }}: “{{ item.quotes[selectedQuoteIndex] }}” 😂
                    </p>
                  </div>

                  <article v-else class="wrap-card" :class="{ 'wrap-span-full': item.num === '16', 'has-wrap-bg': !!item.bg }">
                    <div
                      v-if="item.bg"
                      class="wrap-bg-layer"
                      :style="{ backgroundImage: 'url(' + item.bg + ')' }"
                      aria-hidden="true"
                    ></div>
                    <div class="wrap-card-top">
                      <span class="wrap-num">#{{ item.num }}</span>
                      <span class="wrap-tag">{{ item.tag }}</span>
                    </div>
                    <h3>{{ item.title }}</h3>
                    <p v-for="(line, lIdx) in item.lines" :key="lIdx">{{ line }}</p>
                  </article>
                </template>
              </div>

              <div class="step-footer">
                <button type="button" class="btn-purple" @click="prevStep">← Back</button>
                <button type="button" class="btn-gold" @click="nextStep">Next: Wrap of 2025 (Part 2) →</button>
              </div>
            </section>

            <!-- 03 — Amana Rewind / Wrap of 2025 (Part 2) -->
            <section
              v-else-if="currentStep === 2"
              key="wrap-2"
              class="stage-panel wrap-stage"
              aria-labelledby="wrap2-heading"
            >
              <span class="section-kicker">Chapter 03 • 2025 Rewind Finale</span>
              <h2 id="wrap2-heading" class="section-heading">Amana Rewind / Wrap of 2025 • Part 2</h2>
              <p class="section-lead">{{ data.wrap2025Part2.subtitle }}</p>

              <!-- Wrap Items 17–31 in Exact Order -->
              <div class="wrap-grid">
                <template v-for="item in data.wrap2025Part2.items" :key="item.num">
                  <article
                    v-if="item.type === 'highlight'"
                    class="wrap-highlight-card wrap-span-2"
                    :class="{ 'has-wrap-bg': !!item.bg }"
                  >
                    <div
                      v-if="item.bg"
                      class="wrap-bg-layer"
                      :style="{ backgroundImage: 'url(' + item.bg + ')' }"
                      aria-hidden="true"
                    ></div>
                    <div class="wrap-card-top">
                      <span class="wrap-num">#{{ item.num }}</span>
                      <span class="wrap-badge-gold">{{ item.badge }}</span>
                    </div>
                    <h3>{{ item.title }}</h3>
                    <p v-for="(line, lIdx) in item.lines" :key="lIdx">{{ line }}</p>
                  </article>

                  <article v-else class="wrap-card" :class="{ 'wrap-span-2': item.num === '31', 'has-wrap-bg': !!item.bg }">
                    <div
                      v-if="item.bg"
                      class="wrap-bg-layer"
                      :style="{ backgroundImage: 'url(' + item.bg + ')' }"
                      aria-hidden="true"
                    ></div>
                    <div class="wrap-card-top">
                      <span class="wrap-num">#{{ item.num }}</span>
                      <span class="wrap-tag">{{ item.tag }}</span>
                    </div>
                    <h3>{{ item.title }}</h3>
                    <p v-for="(line, lIdx) in item.lines" :key="lIdx">{{ line }}</p>
                  </article>
                </template>
              </div>

              <div class="wrap-closing-banner">
                {{ data.wrap2025Part2.closingLine }}
              </div>

              <div class="step-footer">
                <button type="button" class="btn-purple" @click="prevStep">← Back</button>
                <button type="button" class="btn-gold" @click="nextStep">Next: Never Forget This →</button>
              </div>
            </section>

            <!-- 04 — You Are Irreplaceable, Amana -->
            <section
              v-else-if="currentStep === 3"
              key="irreplaceable"
              class="stage-panel irreplaceable-stage"
              aria-labelledby="irreplaceable-heading"
            >
              <span class="section-kicker">Chapter 04 • From Danvanth to Amana</span>
              <h2 id="irreplaceable-heading" class="section-heading">{{ data.irreplaceablePage.title }}</h2>
              <p class="section-lead">{{ data.irreplaceablePage.lead }}</p>

              <div class="irreplaceable-board">
                <div class="irreplaceable-board-head">
                  <span>💬 Words Amana Calls Danvanth</span>
                  <span class="irreplaceable-count">{{ data.irreplaceablePage.calls.length }} Classics</span>
                </div>
                <div class="irreplaceable-chips">
                  <button
                    v-for="(word, wIdx) in data.irreplaceablePage.calls"
                    :key="wIdx"
                    type="button"
                    class="irreplaceable-chip"
                    :class="{ 'is-active': pickedCallIndex === wIdx }"
                    @click="pickedCallIndex = wIdx"
                  >
                    {{ word }}
                  </button>
                </div>
                <p v-if="pickedCallIndex !== null" class="irreplaceable-echo">
                  “{{ data.irreplaceablePage.calls[pickedCallIndex] }}” — heard it, laughed at it, still wouldn’t trade this friendship for anything 💛
                </p>
              </div>

              <div class="irreplaceable-promise">
                <p>{{ data.irreplaceablePage.footerNote }}</p>
              </div>

              <div class="step-footer">
                <button type="button" class="btn-purple" @click="prevStep">← Back</button>
                <button type="button" class="btn-gold" @click="nextStep">Next: Friendship Timeline →</button>
              </div>
            </section>

            <!-- 05 — Five-Year Friendship Timeline -->
            <section
              v-else-if="currentStep === 4"
              key="timeline"
              class="stage-panel"
              aria-labelledby="timeline-heading"
            >
              <span class="section-kicker">Chapter 05 • Five Years Strong</span>
              <h2 id="timeline-heading" class="section-heading">Five-Year Friendship Timeline</h2>
              <p class="section-lead">
                From that very first “Thoongalayaa sis?” in 12th standard to celebrating your birthday today — every moment mattered.
              </p>

              <div class="timeline-list">
                <article
                  v-for="(item, idx) in data.timeline"
                  :key="idx"
                  class="timeline-card"
                >
                  <span class="timeline-dot" aria-hidden="true"></span>
                  <span class="timeline-stage">{{ item.stage }}</span>
                  <h3>{{ item.title }}</h3>
                  <p>{{ item.description }}</p>
                </article>
              </div>

              <div class="step-footer">
                <button type="button" class="btn-purple" @click="prevStep">← Back</button>
                <button type="button" class="btn-gold" @click="nextStep">Next: Photo Scrapbook →</button>
              </div>
            </section>

            <!-- 06 — Photo Scrapbook -->
            <section
              v-else-if="currentStep === 5"
              key="scrapbook"
              class="stage-panel"
              aria-labelledby="scrapbook-heading"
            >
              <span class="section-kicker">Chapter 06 • Keepsake Polaroids</span>
              <h2 id="scrapbook-heading" class="section-heading">Photo Scrapbook</h2>
              <p class="section-lead">
                Tap any polaroid card to view it up close and browse through the moments.
              </p>

              <div class="polaroid-grid">
                <button
                  v-for="(item, idx) in data.scrapbook"
                  :key="item.id"
                  type="button"
                  class="polaroid-card"
                  :style="{ '--tilt': item.tilt }"
                  @click="openLightbox(idx)"
                  :aria-label="'Open photo: ' + item.caption"
                >
                  <span class="polaroid-tape" aria-hidden="true"></span>
                  <div class="polaroid-frame">
                    <img
                      v-if="hasValidPhoto(item)"
                      :src="item.src"
                      :alt="item.alt"
                      :class="{ 'is-contain': item.fit === 'contain' }"
                      :style="item.objectPosition ? { objectPosition: item.objectPosition } : null"
                      loading="lazy"
                      decoding="async"
                      @error="markImageBroken(item.id)"
                    />
                    <SvgArtwork v-else :name="item.art" />
                  </div>
                  <p class="polaroid-caption">{{ item.caption }}</p>
                  <p class="polaroid-date">{{ item.dateLabel }}</p>
                </button>
              </div>

              <div class="step-footer">
                <button type="button" class="btn-purple" @click="prevStep">← Back</button>
                <button type="button" class="btn-gold" @click="nextStep">Next: Birthday Letter →</button>
              </div>
            </section>

            <!-- 07 — The Birthday Letter -->
            <section
              v-else-if="currentStep === 6"
              key="letter"
              class="stage-panel"
              aria-labelledby="letter-heading"
            >
              <span class="section-kicker">Chapter 07 • From the Heart</span>
              <h2 id="letter-heading" class="section-heading">The Birthday Letter</h2>

              <div class="envelope-stage">
                <Transition name="pop-fade" mode="out-in">
                  <button
                    v-if="!letterOpened"
                    key="sealed"
                    type="button"
                    class="envelope-card"
                    @click="letterOpened = true"
                  >
                    <div class="envelope-flap-line" aria-hidden="true"></div>
                    <div class="wax-seal-btn" aria-hidden="true">A</div>
                    <h3 style="margin: 0 0 8px; font-family: var(--font-display); font-size: 1.35rem;">
                      {{ data.letter.envelopePrompt }}
                    </h3>
                    <p style="margin: 0; color: var(--ink-muted); font-size: 0.92rem;">
                      Tap the wax seal to open your letter
                    </p>
                  </button>

                  <article v-else key="opened" class="letter-paper">
                    <h3 class="letter-salutation">{{ data.letter.salutation }}</h3>
                    <div class="letter-body">
                      <p v-for="(para, idx) in data.letter.paragraphs" :key="idx">{{ para }}</p>
                    </div>
                    <p class="letter-signoff">
                      <template v-if="data.letter.signoffName">
                        <span v-if="data.letter.signoffLead" class="letter-signoff-lead">{{ data.letter.signoffLead }}</span>
                        <span class="letter-signoff-line">{{ data.letter.signoffPrefix }}<span class="letter-signoff-name">{{ data.letter.signoffName }}</span>{{ data.letter.signoffSuffix }}</span>
                      </template>
                      <template v-else>{{ data.letter.signoff }}</template>
                    </p>
                  </article>
                </Transition>
              </div>

              <div class="step-footer">
                <button type="button" class="btn-purple" @click="prevStep">← Back</button>
                <button type="button" class="btn-gold" @click="nextStep">Next: Favourite Things →</button>
              </div>
            </section>

            <!-- 08 — Favourite-Things Corner -->
            <section
              v-else-if="currentStep === 7"
              key="favorites"
              class="stage-panel"
              aria-labelledby="favorites-heading"
            >
              <span class="section-kicker">Chapter 08 • Curated Just for You</span>
              <h2 id="favorites-heading" class="section-heading">Amana’s Favourite-Things Corner</h2>
              <p class="section-lead">
                A playful corner inspired by the little things you love — tap any photo to view it up close.
              </p>

              <div class="favorites-grid">
                <div
                  v-for="fav in data.favorites"
                  :key="fav.id"
                  class="fav-card is-open"
                  :class="{
                    'is-kitkat': fav.variant === 'kitkat',
                    'is-icecream': fav.variant === 'icecream',
                    'is-tiffin': fav.id === 'tiffin',
                    'is-songs': fav.id === 'songs',
                    'has-fav-bg': !!fav.bg
                  }"
                >
                  <div
                    v-if="fav.bg"
                    class="fav-bg-layer"
                    :style="{ backgroundImage: 'url(' + fav.bg + ')' }"
                    aria-hidden="true"
                  ></div>
                  <div class="fav-top">
                    <div class="fav-art-wrap">
                      <img
                        v-if="fav.thumbSrc"
                        :src="fav.thumbSrc"
                        :alt="fav.title"
                        class="fav-thumb-img"
                        loading="lazy"
                        decoding="async"
                      />
                      <SvgArtwork v-else :name="fav.art" :size="52" />
                    </div>
                    <div>
                      <h3 class="fav-title">{{ fav.title }}</h3>
                      <span class="fav-tap-hint">{{ fav.subtitle }}</span>
                    </div>
                  </div>
                  <div class="fav-secret-wrap">
                    <p class="fav-secret">{{ fav.secret }}</p>
                    <div v-if="fav.gallery && fav.gallery.length" class="fav-gallery">
                      <button
                        v-for="(gItem, gIdx) in fav.gallery"
                        :key="gIdx"
                        type="button"
                        class="fav-gallery-btn"
                        @click="openGalleryPreview(gItem, fav.title)"
                        :aria-label="'View ' + gItem.caption"
                      >
                        <img :src="gItem.src" :alt="gItem.caption" loading="lazy" decoding="async" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div class="step-footer">
                <button type="button" class="btn-purple" @click="prevStep">← Back</button>
                <button type="button" class="btn-gold" @click="nextStep">Next: Music Box →</button>
              </div>
            </section>

            <!-- 09 — Music Player -->
            <section
              v-else-if="currentStep === 8"
              key="music"
              class="stage-panel"
              aria-labelledby="music-heading"
            >
              <span class="section-kicker">Chapter 09 • Continuous Soundtrack</span>
              <h2 id="music-heading" class="section-heading">Lantern Night Music Box</h2>
              <p class="section-lead">
                Loops continuously across every chapter without stopping — pause or adjust the volume anytime.
              </p>

              <div class="music-card">
                <div class="music-row">
                  <div style="display: flex; align-items: center; gap: 16px;">
                    <div class="music-disc" :class="{ 'is-spinning': isPlaying }" aria-hidden="true">
                      <SvgArtwork name="lantern" :size="28" />
                    </div>
                    <div>
                      <h3 style="margin: 0 0 4px; font-family: var(--font-display); font-size: 1.28rem;">
                        {{ data.music.trackTitle }}
                      </h3>
                      <p style="margin: 0; font-size: 0.9rem; color: var(--lavender);">
                        Track {{ currentTrackIndex + 1 }} of {{ data.music.tracks.length }}
                      </p>
                    </div>
                  </div>

                  <button type="button" class="btn-gold music-toggle-btn" @click="toggleMusic">
                    {{ isPlaying ? '❚❚ Pause Song' : '▶ Play Song' }}
                  </button>
                </div>

                <div class="volume-row">
                  <label for="volume-range">Volume</label>
                  <input
                    id="volume-range"
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    class="volume-slider"
                    :value="volume"
                    @input="onVolumeChange"
                  />
                  <span>{{ Math.round(volume * 100) }}%</span>
                </div>
              </div>

              <div class="step-footer">
                <button type="button" class="btn-purple" @click="prevStep">← Back</button>
                <button type="button" class="btn-gold" @click="nextStep">Next: Final Reveal →</button>
              </div>
            </section>

            <!-- 10 — Final Birthday Reveal -->
            <section
              v-else-if="currentStep === 9"
              key="reveal"
              class="stage-panel reveal-stage"
              aria-labelledby="reveal-heading"
            >
              <div class="reveal-lantern-ring" aria-hidden="true">
                <SvgArtwork name="lantern" :size="48" />
                <SvgArtwork name="lantern" :size="68" />
                <SvgArtwork name="lantern" :size="88" />
                <SvgArtwork name="lantern" :size="68" />
                <SvgArtwork name="lantern" :size="48" />
              </div>

              <span class="section-kicker">Chapter 10 • December 27</span>
              <h2 id="reveal-heading" class="section-heading">{{ data.finalReveal.title }}</h2>

              <div class="reveal-message-card">
                <p style="margin: 0;">{{ data.finalReveal.message }}</p>
              </div>

              <div class="step-footer">
                <button type="button" class="btn-purple" @click="prevStep">← Back</button>
                <button type="button" class="btn-gold" @click="nextStep">Next: Friendship Quiz →</button>
              </div>
            </section>

            <!-- 11 — Friendship Quiz -->
            <section
              v-else-if="currentStep === 10"
              key="quiz"
              class="stage-panel"
              aria-labelledby="quiz-heading"
            >
              <span class="section-kicker">Chapter 11 • Playful Challenge</span>
              <h2 id="quiz-heading" class="section-heading">The Amana Friendship Quiz</h2>
              <p class="section-lead">
                Fill in the blanks in your own words — move freely with Previous &amp; Next anytime.
              </p>

              <div
                class="quiz-box"
                :class="{
                  'has-question-bg': !quizCompleted && currentQuizQuestion && currentQuizQuestion.bg,
                  'is-dark-bg': !quizCompleted && currentQuizQuestion && currentQuizQuestion.darkBg
                }"
              >
                <div
                  v-if="!quizCompleted && currentQuizQuestion && currentQuizQuestion.bg"
                  class="quiz-bg-layer"
                  :style="{ backgroundImage: 'url(' + currentQuizQuestion.bg + ')' }"
                  aria-hidden="true"
                ></div>
                <template v-if="!quizCompleted && currentQuizQuestion">
                  <div class="quiz-meta-row">
                    <div class="quiz-progress" style="margin-bottom: 0;">
                      Question {{ quizIndex + 1 }} of {{ data.quiz.questions.length }}
                    </div>
                    <span class="quiz-answered-pill">
                      {{ answeredQuizCount }} / {{ data.quiz.questions.length }} answered
                    </span>
                  </div>
                  <div class="progress-track" style="margin: 10px 0 16px; background: rgba(107, 78, 155, 0.16);">
                    <div
                      class="progress-fill"
                      :style="{ width: Math.round(((quizIndex + 1) / data.quiz.questions.length) * 100) + '%' }"
                    ></div>
                  </div>

                  <label :for="'quiz-blank-' + quizIndex" class="quiz-question" style="display: block;">
                    {{ currentQuizQuestion.question }}
                  </label>

                  <textarea
                    :id="'quiz-blank-' + quizIndex"
                    v-model="quizAnswers[quizIndex]"
                    rows="3"
                    class="quiz-blank-input"
                    placeholder="Fill in your answer here..."
                  ></textarea>

                  <div class="quiz-nav-row">
                    <button
                      type="button"
                      class="btn-purple"
                      :disabled="quizIndex === 0"
                      @click="prevQuizQuestion"
                    >
                      ← Previous Question
                    </button>
                    <button type="button" class="btn-gold" @click="nextQuizQuestion">
                      {{
                        quizIndex + 1 < data.quiz.questions.length
                          ? 'Next Question →'
                          : 'Finish & See Answers →'
                      }}
                    </button>
                  </div>
                </template>

                <div v-else class="quiz-result">
                  <SvgArtwork name="monkey" :size="86" />
                  <div style="margin-top: 8px;">
                    <span class="quiz-score-badge">
                      {{ answeredQuizCount }} / {{ data.quiz.questions.length }} answered
                    </span>
                  </div>
                  <h3 class="quiz-question" style="margin-bottom: 8px;">{{ quizResult.title }}</h3>
                  <p style="margin: 0 0 18px; color: #352F57;">{{ quizResult.message }}</p>

                  <div class="quiz-recap-list">
                    <div
                      v-for="(q, idx) in data.quiz.questions"
                      :key="idx"
                      class="quiz-recap-item"
                    >
                      <p class="quiz-recap-q">{{ q.question }}</p>
                      <p class="quiz-recap-a">
                        {{ (quizAnswers[idx] || '').trim() || '(Not answered yet)' }}
                      </p>
                    </div>
                  </div>

                  <div class="quiz-result-actions">
                    <button type="button" class="btn-gold" @click="copyQuizAnswers">
                      Copy My Answers
                    </button>
                    <button type="button" class="btn-purple" @click="reviewQuizQuestions">
                      ← Back to Questions
                    </button>
                    <button type="button" class="btn-purple" @click="resetQuiz">
                      Clear &amp; Start Over
                    </button>
                  </div>
                  <p v-if="copyStatus" class="quiz-copy-status">{{ copyStatus }}</p>
                </div>
              </div>

              <div class="step-footer">
                <button type="button" class="btn-purple" @click="prevStep">← Back</button>
                <button type="button" class="btn-gold" @click="nextStep">
                  Next: Best Friend Certificate →
                </button>
              </div>
            </section>

            <!-- 12 — Best Friend Certificate (Final Chapter) -->
            <section
              v-else
              key="certificate"
              class="stage-panel certificate-stage"
              aria-labelledby="certificate-heading"
            >
              <span class="section-kicker">Chapter 12 • Official Keepsake</span>
              <h2 id="certificate-heading" class="section-heading" style="margin-bottom: 20px;">{{ data.certificate.title }}</h2>

              <div class="certificate-frame">
                <img
                  :src="data.certificate.imageSrc"
                  alt="Certificate of Bestestt Friend — Amana & Danvanth"
                  class="certificate-img"
                />
                <button
                  type="button"
                  class="certificate-sign-slot"
                  :class="{ 'has-sign': !!rankholderSign }"
                  @click="triggerSignUpload"
                  :aria-label="
                    rankholderSign
                      ? 'Replace University Rank Holder signature (JPG, JPEG, PNG)'
                      : 'Upload University Rank Holder signature (JPG, JPEG, PNG)'
                  "
                  :title="
                    rankholderSign
                      ? 'Click to replace signature (.jpg, .jpeg, .png)'
                      : 'Click to upload signature (.jpg, .jpeg, .png)'
                  "
                >
                  <img
                    v-if="rankholderSign"
                    :src="rankholderSign"
                    alt="University Rank Holder's signature"
                    class="certificate-sign-img"
                  />
                  <span v-else class="certificate-sign-placeholder">
                    <span class="certificate-sign-title">Upload Sign</span>
                    <span class="certificate-sign-hint">JPG · JPEG · PNG</span>
                  </span>
                </button>
                <input
                  ref="signInputRef"
                  type="file"
                  accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                  hidden
                  @change="onSignFileChange"
                />
              </div>

              <div class="certificate-actions">
                <button type="button" class="btn-gold" @click="triggerSignUpload">
                  {{ rankholderSign ? 'Replace Signature' : 'Upload Signature' }}
                </button>
                <button
                  v-if="rankholderSign"
                  type="button"
                  class="btn-purple"
                  @click="removeRankholderSign"
                >
                  Remove Signature
                </button>
                <button type="button" class="btn-purple" @click="downloadSignedCertificate">
                  Download Certificate (PNG)
                </button>
              </div>
              <p v-if="signUploadError" class="certificate-error" role="alert">{{ signUploadError }}</p>
              <p v-else-if="signUploadStatus" class="certificate-status" aria-live="polite">
                {{ signUploadStatus }}
              </p>

              <div class="step-footer">
                <button type="button" class="btn-purple" @click="prevStep">← Back</button>
                <button type="button" class="btn-gold" @click="replayJourney">
                  ↺ {{ data.finalReveal.replayLabel }}
                </button>
              </div>
            </section>
          </Transition>
        </main>

        <!-- Accessible Photo Lightbox Modal -->
        <Transition name="pop-fade">
          <div
            v-if="currentLightboxItem"
            class="lightbox-backdrop"
            @click.self="closeLightbox"
            role="dialog"
            aria-modal="true"
            :aria-label="currentLightboxItem.caption"
          >
            <div class="lightbox-dialog">
              <button
                type="button"
                class="lightbox-close"
                @click="closeLightbox"
                aria-label="Close photo view"
              >
                ✕
              </button>
              <div class="lightbox-media">
                <img
                  v-if="hasValidPhoto(currentLightboxItem)"
                  :src="currentLightboxItem.src"
                  :alt="currentLightboxItem.alt"
                  decoding="async"
                  @error="markImageBroken(currentLightboxItem.id)"
                />
                <SvgArtwork v-else :name="currentLightboxItem.art" />
              </div>
              <div class="lightbox-footer">
                <div>
                  <p class="polaroid-caption" style="margin: 0;">{{ currentLightboxItem.caption }}</p>
                  <p class="polaroid-date" style="margin: 2px 0 0;">
                    {{ currentLightboxItem.dateLabel }} — {{ currentLightboxItem.alt }}
                  </p>
                </div>
                <div v-if="lightboxIndex !== null" style="display: flex; gap: 8px;">
                  <button type="button" class="btn-purple" @click="stepLightbox(-1)">← Prev</button>
                  <button type="button" class="btn-purple" @click="stepLightbox(1)">Next →</button>
                </div>
              </div>
            </div>
          </div>
        </Transition>
      </div>
    `
  });

  app.mount('#app');
})();

