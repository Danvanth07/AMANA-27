/**
 * ============================================================================
 * THE AMANA EXPERIENCE — Reusable Vue 3 Components & Original SVG Artwork
 * ============================================================================
 */
window.AmanaComponents = (function () {
  const { defineComponent, computed } = Vue;
  let svgUid = 0;

  /**
   * Original vector illustrations (no copyrighted/trademarked assets)
   */
  const SvgArtwork = defineComponent({
    name: 'SvgArtwork',
    props: {
      name: { type: String, required: true },
      size: { type: [Number, String], default: 56 }
    },
    setup() {
      svgUid += 1;
      return {
        lanternGradId: `lgGlow-${svgUid}`,
        polaroidSkyId: `pSky-${svgUid}`
      };
    },
    template: `
      <svg
        v-if="name === 'lantern'"
        :width="size"
        :height="size"
        viewBox="0 0 80 96"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <radialGradient :id="lanternGradId" cx="50%" cy="62%" r="55%">
            <stop offset="0%" stop-color="#FFF9EF" />
            <stop offset="48%" stop-color="#F4CE7A" />
            <stop offset="100%" stop-color="#C87E2A" />
          </radialGradient>
        </defs>
        <ellipse cx="40" cy="48" rx="34" ry="40" fill="#D6A84F" opacity="0.18" />
        <path d="M22 24 C22 11 58 11 58 24 L52 68 C52 73 28 73 28 68 Z" :fill="'url(#' + lanternGradId + ')'" stroke="#FFF3D1" stroke-width="1.5" />
        <path d="M31 21 C31 40 31 55 33 70 M49 21 C49 40 49 55 47 70" stroke="#B66E1F" stroke-opacity="0.35" stroke-width="1.3" />
        <ellipse cx="40" cy="68" rx="12" ry="3.5" fill="#6F4314" />
        <ellipse cx="40" cy="56" rx="7" ry="10" fill="#FFF9EF" opacity="0.88" />
        <circle cx="40" cy="59" r="3.5" fill="#F4A938" />
      </svg>

      <svg
        v-else-if="name === 'tower'"
        :width="size"
        :height="size"
        viewBox="0 0 80 80"
        fill="none"
        aria-hidden="true"
      >
        <rect x="28" y="34" width="24" height="38" rx="3" fill="#463370" stroke="#D6A84F" stroke-width="1.5" />
        <polygon points="40,10 22,36 58,36" fill="#6B4E9B" stroke="#F4CE7A" stroke-width="1.5" />
        <circle cx="40" cy="9" r="3" fill="#F4CE7A" />
        <path d="M34 54 C34 45 46 45 46 54 L46 61 L34 61 Z" fill="#F4CE7A" />
        <path d="M44 56 C58 58 64 66 56 72 C48 77 32 74 20 71" stroke="#F4CE7A" stroke-width="3" stroke-linecap="round" />
        <circle cx="24" cy="68" r="3.5" fill="#B592E8" />
        <circle cx="56" cy="66" r="3" fill="#EEE8FA" />
      </svg>

      <svg
        v-else-if="name === 'kitkat-break'"
        :width="size"
        :height="size"
        viewBox="0 0 80 80"
        fill="none"
        aria-hidden="true"
      >
        <rect x="10" y="22" width="60" height="36" rx="8" fill="#9E2A3B" stroke="#FFF9EF" stroke-width="2" />
        <rect x="17" y="29" width="10" height="22" rx="3" fill="#5A2B1D" stroke="#D6A84F" stroke-width="1" />
        <rect x="30" y="29" width="10" height="22" rx="3" fill="#5A2B1D" stroke="#D6A84F" stroke-width="1" />
        <rect x="43" y="29" width="10" height="22" rx="3" fill="#5A2B1D" stroke="#D6A84F" stroke-width="1" />
        <rect x="56" y="29" width="7" height="22" rx="3" fill="#5A2B1D" stroke="#D6A84F" stroke-width="1" />
        <path d="M22 14 L24 19 L29 20 L24 22 L22 27 L20 22 L15 20 L20 19 Z" fill="#F4CE7A" />
      </svg>

      <svg
        v-else-if="name === 'carrot-halwa'"
        :width="size"
        :height="size"
        viewBox="0 0 80 80"
        fill="none"
        aria-hidden="true"
      >
        <path d="M28 22 C25 17 31 14 28 9" stroke="#F4CE7A" stroke-width="2.2" stroke-linecap="round" />
        <path d="M40 20 C37 15 43 12 40 7" stroke="#F4CE7A" stroke-width="2.2" stroke-linecap="round" />
        <path d="M52 22 C49 17 55 14 52 9" stroke="#F4CE7A" stroke-width="2.2" stroke-linecap="round" />
        <ellipse cx="40" cy="40" rx="24" ry="11" fill="#E67E22" />
        <ellipse cx="40" cy="38" rx="19" ry="7.5" fill="#F39C12" />
        <circle cx="33" cy="37" r="2.2" fill="#82C96E" />
        <circle cx="44" cy="35" r="2" fill="#FFF9EF" />
        <circle cx="48" cy="40" r="2" fill="#82C96E" />
        <path d="M16 40 C16 58 26 66 40 66 C54 66 64 58 64 40 Z" fill="#FFF9EF" stroke="#D6A84F" stroke-width="2" />
        <path d="M28 52 Q40 56 52 52" stroke="#6B4E9B" stroke-width="2" stroke-linecap="round" />
      </svg>

      <svg
        v-else-if="name === 'monkey'"
        :width="size"
        :height="size"
        viewBox="0 0 80 80"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="19" cy="38" r="9" fill="#8A5636" />
        <circle cx="19" cy="38" r="5" fill="#F3C8A4" />
        <circle cx="61" cy="38" r="9" fill="#8A5636" />
        <circle cx="61" cy="38" r="5" fill="#F3C8A4" />
        <circle cx="40" cy="40" r="21" fill="#8A5636" />
        <ellipse cx="40" cy="47" rx="15" ry="12" fill="#F3C8A4" />
        <circle cx="33" cy="36" r="6.5" fill="#F3C8A4" />
        <circle cx="47" cy="36" r="6.5" fill="#F3C8A4" />
        <circle cx="33" cy="36" r="2.6" fill="#1E1A3B" />
        <circle cx="47" cy="36" r="2.6" fill="#1E1A3B" />
        <circle cx="29" cy="44" r="2.5" fill="#F08A8A" opacity="0.65" />
        <circle cx="51" cy="44" r="2.5" fill="#F08A8A" opacity="0.65" />
        <path d="M34 48 Q40 54 46 48" stroke="#5A3018" stroke-width="2.4" stroke-linecap="round" />
        <path d="M36 19 Q40 13 44 19" stroke="#8A5636" stroke-width="3" stroke-linecap="round" />
      </svg>

      <svg
        v-else-if="name === 'cow'"
        :width="size"
        :height="size"
        viewBox="0 0 80 80"
        fill="none"
        aria-hidden="true"
      >
        <path d="M24 22 C19 14 25 11 29 19" fill="#F4CE7A" />
        <path d="M56 22 C61 14 55 11 51 19" fill="#F4CE7A" />
        <ellipse cx="18" cy="33" rx="8" ry="5" transform="rotate(-20 18 33)" fill="#FFF9EF" stroke="#1E1A3B" stroke-width="1.5" />
        <ellipse cx="62" cy="33" rx="8" ry="5" transform="rotate(20 62 33)" fill="#1E1A3B" />
        <rect x="20" y="20" width="40" height="42" rx="18" fill="#FFF9EF" stroke="#1E1A3B" stroke-width="1.5" />
        <path d="M44 21 C53 22 57 29 56 36 C49 36 45 30 44 21 Z" fill="#2A2447" />
        <circle cx="32" cy="35" r="2.8" fill="#1E1A3B" />
        <circle cx="48" cy="35" r="2.8" fill="#1E1A3B" />
        <ellipse cx="40" cy="51" rx="15" ry="10" fill="#F7C2CC" />
        <circle cx="34" cy="49" r="2" fill="#A05265" />
        <circle cx="46" cy="49" r="2" fill="#A05265" />
        <path d="M35 55 Q40 58 45 55" stroke="#7A3647" stroke-width="2" stroke-linecap="round" />
        <circle cx="40" cy="65" r="3.5" fill="#D6A84F" />
      </svg>

      <svg
        v-else-if="name === 'ice-cream'"
        :width="size"
        :height="size"
        viewBox="0 0 80 80"
        fill="none"
        aria-hidden="true"
      >
        <polygon points="27,39 53,39 40,70" fill="#E6AE67" stroke="#B67630" stroke-width="1.8" />
        <circle cx="34" cy="34" r="11" fill="#F6A2B5" />
        <circle cx="46" cy="34" r="11" fill="#FFF2D6" />
        <circle cx="40" cy="24" r="12" fill="#8D5239" />
        <circle cx="40" cy="11" r="3.5" fill="#D9455B" />
      </svg>

      <!-- Rich Polaroid Illustrated Keepsake Scenes -->
      <svg
        v-else-if="name.startsWith('polaroid-')"
        viewBox="0 0 320 240"
        style="width: 100%; height: 100%; display: block;"
        aria-hidden="true"
      >
        <defs>
          <linearGradient :id="polaroidSkyId" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#17152F" />
            <stop offset="65%" stop-color="#2D235C" />
            <stop offset="100%" stop-color="#563D85" />
          </linearGradient>
        </defs>
        <rect width="320" height="240" :fill="'url(#' + polaroidSkyId + ')'" />
        <circle cx="44" cy="36" r="2" fill="#FFF9EF" />
        <circle cx="95" cy="24" r="1.5" fill="#F4CE7A" />
        <circle cx="240" cy="32" r="2.2" fill="#F4CE7A" />
        <circle cx="282" cy="56" r="1.6" fill="#FFF9EF" />

        <g v-if="name === 'polaroid-lanterns'">
          <path d="M0 198 Q160 172 320 202 L320 240 L0 240 Z" fill="#17152F" />
          <g transform="translate(65,60)"><path d="M12 10 C12 2 34 2 34 10 L30 38 L16 38 Z" fill="#F4CE7A" /></g>
          <g transform="translate(140,34) scale(1.25)"><path d="M12 10 C12 2 34 2 34 10 L30 38 L16 38 Z" fill="#D6A84F" /><circle cx="23" cy="28" r="6" fill="#FFF9EF" /></g>
          <g transform="translate(215,78) scale(0.9)"><path d="M12 10 C12 2 34 2 34 10 L30 38 L16 38 Z" fill="#F4CE7A" /></g>
          <circle cx="70" cy="212" r="5" fill="#B698EA" />
          <circle cx="250" cy="215" r="6" fill="#EEE8FA" />
        </g>

        <g v-else-if="name === 'polaroid-school'">
          <rect x="64" y="64" width="84" height="110" rx="8" transform="rotate(-7 106 119)" fill="#EEE8FA" />
          <rect x="148" y="60" width="88" height="114" rx="8" transform="rotate(6 192 117)" fill="#FFF9EF" />
          <path d="M162 96 H216 M162 114 H210 M162 132 H198" stroke="#6B4E9B" stroke-width="4" stroke-linecap="round" />
          <text x="86" y="128" fill="#6B4E9B" font-size="22" font-weight="700" font-family="Georgia">12th</text>
          <circle cx="254" cy="60" r="14" fill="#D6A84F" opacity="0.85" />
        </g>

        <g v-else-if="name === 'polaroid-tower'">
          <path d="M0 195 Q160 168 320 195 L320 240 L0 240 Z" fill="#14112B" />
          <rect x="132" y="92" width="56" height="108" rx="4" fill="#3B2B63" stroke="#D6A84F" stroke-width="2" />
          <polygon points="160,36 118,96 202,96" fill="#6B4E9B" stroke="#F4CE7A" stroke-width="2" />
          <path d="M148 134 C148 118 172 118 172 134 L172 150 L148 150 Z" fill="#F4CE7A" />
          <path d="M168 140 C216 146 226 176 204 198 C176 218 112 206 60 202" stroke="#F4CE7A" stroke-width="5" stroke-linecap="round" fill="none" />
          <circle cx="84" cy="208" r="7" fill="#9A78D4" />
          <circle cx="236" cy="204" r="6" fill="#EEE8FA" />
        </g>

        <g v-else-if="name === 'polaroid-treats'">
          <rect x="52" y="88" width="98" height="62" rx="10" fill="#9E2A3B" stroke="#FFF9EF" stroke-width="2.5" />
          <rect x="64" y="100" width="16" height="38" rx="4" fill="#5A2B1D" />
          <rect x="86" y="100" width="16" height="38" rx="4" fill="#5A2B1D" />
          <rect x="108" y="100" width="16" height="38" rx="4" fill="#5A2B1D" />
          <ellipse cx="222" cy="122" rx="44" ry="18" fill="#E67E22" />
          <path d="M178 122 C178 156 196 170 222 170 C248 170 266 156 266 122 Z" fill="#FFF9EF" stroke="#D6A84F" stroke-width="2.5" />
          <circle cx="210" cy="119" r="3" fill="#82C96E" />
          <circle cx="232" cy="116" r="3" fill="#FFF9EF" />
        </g>

        <g v-else-if="name === 'polaroid-critters'">
          <path d="M0 185 Q160 165 320 185 L320 240 L0 240 Z" fill="#2A403A" />
          <g transform="translate(56,74) scale(1.25)">
            <circle cx="19" cy="38" r="9" fill="#8A5636" /><circle cx="61" cy="38" r="9" fill="#8A5636" />
            <circle cx="40" cy="40" r="21" fill="#8A5636" /><ellipse cx="40" cy="47" rx="15" ry="12" fill="#F3C8A4" />
            <circle cx="33" cy="36" r="2.6" fill="#1E1A3B" /><circle cx="47" cy="36" r="2.6" fill="#1E1A3B" />
            <path d="M34 48 Q40 54 46 48" stroke="#5A3018" stroke-width="2.4" stroke-linecap="round" />
          </g>
          <g transform="translate(172,76) scale(1.25)">
            <rect x="20" y="20" width="40" height="42" rx="18" fill="#FFF9EF" />
            <path d="M44 21 C53 22 57 29 56 36 C49 36 45 30 44 21 Z" fill="#2A2447" />
            <circle cx="32" cy="35" r="2.8" fill="#1E1A3B" /><circle cx="48" cy="35" r="2.8" fill="#1E1A3B" />
            <ellipse cx="40" cy="51" rx="15" ry="10" fill="#F7C2CC" />
          </g>
        </g>

        <g v-else>
          <polygon points="160,64 90,96 160,128 230,96" fill="#6B4E9B" stroke="#F4CE7A" stroke-width="2.5" />
          <rect x="120" y="112" width="80" height="32" rx="6" fill="#4E357A" />
          <line x1="224" y1="98" x2="224" y2="150" stroke="#F4CE7A" stroke-width="3" />
          <circle cx="224" cy="154" r="6" fill="#F4CE7A" />
          <circle cx="96" cy="54" r="5" fill="#F4CE7A" />
          <circle cx="242" cy="58" r="4" fill="#EEE8FA" />
        </g>
      </svg>
    `
  });

  /**
   * Persistent Twilight Sky, Drifting Lanterns, Stars, Golden Hair Ribbons & Distant Tower
   */
  const LanternSkyBackdrop = defineComponent({
    name: 'LanternSkyBackdrop',
    components: { SvgArtwork },
    props: {
      releasedWishes: { type: Array, default: () => [] }
    },
    setup() {
      const stars = Array.from({ length: 34 }, (_, idx) => ({
        id: idx,
        left: `${(idx * 29 + 7) % 98}%`,
        top: `${(idx * 19 + 5) % 68}%`,
        size: `${(idx % 3) + 1.5}px`,
        dur: `${3 + (idx % 4)}s`,
        delay: `${(idx % 6) * 0.6}s`,
        isGold: idx % 3 === 0
      }));

      const lanterns = Array.from({ length: 10 }, (_, idx) => ({
        id: idx,
        left: `${5 + idx * 9.5}%`,
        size: 32 + (idx % 3) * 14,
        riseDur: `${21 + (idx % 5) * 4}s`,
        riseDelay: `${-(idx * 2.7)}s`,
        swayDur: `${4 + (idx % 3) * 1.4}s`,
        maxOpacity: (0.45 + (idx % 4) * 0.14).toFixed(2),
        staticTop: `${10 + ((idx * 13) % 55)}%`
      }));

      return { stars, lanterns };
    },
    template: `
      <div class="sky-backdrop" aria-hidden="true">
        <div class="sky-stars">
          <span
            v-for="star in stars"
            :key="star.id"
            class="star-dot"
            :class="{ 'is-gold': star.isGold }"
            :style="{
              left: star.left,
              top: star.top,
              width: star.size,
              height: star.size,
              '--dur': star.dur,
              '--delay': star.delay
            }"
          ></span>
        </div>

        <!-- Flowing Golden Hair-Inspired Ribbons -->
        <svg class="sky-ribbons" viewBox="0 0 1440 700" preserveAspectRatio="none">
          <path
            class="ribbon-path"
            d="M-60,150 C280,60 440,260 760,140 C1080,20 1240,220 1510,110"
            fill="none"
            stroke="#D6A84F"
            stroke-width="2"
            stroke-opacity="0.45"
          />
          <path
            class="ribbon-path"
            d="M-40,340 C260,420 520,220 860,330 C1140,420 1280,250 1500,320"
            fill="none"
            stroke="#F4CE7A"
            stroke-width="1.5"
            stroke-opacity="0.28"
          />
        </svg>

        <!-- Ambient Floating Sky Lanterns -->
        <div class="ambient-lanterns">
          <div
            v-for="l in lanterns"
            :key="l.id"
            class="ambient-lantern"
            :style="{
              left: l.left,
              '--rise-dur': l.riseDur,
              '--rise-delay': l.riseDelay,
              '--max-opacity': l.maxOpacity,
              '--static-top': l.staticTop
            }"
          >
            <div class="ambient-lantern-inner" :style="{ '--sway-dur': l.swayDur }">
              <SvgArtwork name="lantern" :size="l.size" />
            </div>
          </div>
        </div>

        <!-- Distant Fairytale Tower Silhouette & Purple Flower Meadow -->
        <div class="horizon-scenery">
          <svg class="horizon-svg" viewBox="0 0 1440 180" preserveAspectRatio="none">
            <path d="M0,138 Q320,96 720,132 T1440,124 L1440,180 L0,180 Z" fill="#120F27" />
            <path d="M0,154 Q420,128 880,150 T1440,144 L1440,180 L0,180 Z" fill="#0B091B" />
            <!-- Distant Tower Silhouette -->
            <g transform="translate(88, 22)">
              <rect x="16" y="42" width="32" height="92" fill="#120F27" />
              <polygon points="32,6 6,46 58,46" fill="#181334" />
              <path
                class="tower-window-glow"
                d="M25,68 C25,58 39,58 39,68 L39,80 L25,80 Z"
                fill="#F4CE7A"
              />
            </g>
            <!-- Soft Purple Fairytale Meadow Flowers -->
            <circle cx="240" cy="162" r="5" fill="#8565BA" opacity="0.65" />
            <circle cx="256" cy="166" r="3.5" fill="#EEE8FA" opacity="0.55" />
            <circle cx="620" cy="164" r="5" fill="#6B4E9B" opacity="0.7" />
            <circle cx="1080" cy="160" r="5.5" fill="#8565BA" opacity="0.65" />
            <circle cx="1290" cy="162" r="4.5" fill="#EEE8FA" opacity="0.55" />
          </svg>
        </div>

        <!-- User-launched wish lanterns from Section 09 -->
        <div
          v-for="wish in releasedWishes"
          :key="wish.id"
          class="released-wish-lantern"
          :style="{ left: wish.left }"
        >
          <SvgArtwork name="lantern" :size="58" />
          <span v-if="wish.text" class="released-wish-tag">{{ wish.text }}</span>
        </div>
      </div>
    `
  });

  /**
   * Top Sticky Navigation Bar
   */
  const TopNavBar = defineComponent({
    name: 'TopNavBar',
    components: { SvgArtwork },
    props: {
      currentStep: { type: Number, required: true },
      totalSteps: { type: Number, required: true },
      isPlaying: { type: Boolean, required: true }
    },
    emits: ['go-home', 'toggle-menu', 'toggle-music'],
    setup(props) {
      const progressPct = computed(() => {
        return Math.round(((props.currentStep + 1) / props.totalSteps) * 100);
      });
      return { progressPct };
    },
    template: `
      <header class="topbar">
        <div class="topbar-inner">
          <button
            type="button"
            class="brand-pill"
            @click="$emit('go-home')"
            aria-label="Return to welcome screen"
          >
            <SvgArtwork name="lantern" :size="26" />
            <span class="brand-title">SHORTIE'S B'DAY</span>
            <span class="brand-badge">
              {{ String(currentStep + 1).padStart(2, '0') }} / {{ totalSteps }}
            </span>
          </button>

          <div class="topbar-controls">
            <button
              type="button"
              class="icon-pill"
              :class="{ 'is-active': isPlaying }"
              @click="$emit('toggle-music')"
              :aria-pressed="isPlaying"
              :aria-label="isPlaying ? 'Pause music' : 'Play music'"
            >
              <span>{{ isPlaying ? '❚❚' : '▶' }}</span>
              <span class="pill-label">{{ isPlaying ? 'Playing' : 'Music' }}</span>
            </button>

            <button
              type="button"
              class="icon-pill"
              @click="$emit('toggle-menu')"
              aria-label="Open journey chapters menu"
            >
              <span>☰</span>
              <span class="pill-label">Chapters</span>
            </button>
          </div>
        </div>
        <div
          class="progress-track"
          role="progressbar"
          :aria-valuenow="progressPct"
          aria-valuemin="0"
          aria-valuemax="100"
        >
          <div class="progress-fill" :style="{ width: progressPct + '%' }"></div>
        </div>
      </header>
    `
  });

  return {
    SvgArtwork,
    LanternSkyBackdrop,
    TopNavBar
  };
})();

