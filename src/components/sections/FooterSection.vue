<script setup lang="ts">
/*
 * Figma Frame 244 band "footer", y 9053-9866 — the frame's own bottom edge. Coords
 * are band-local design px. No node here needs to become a live control; the whole
 * chateau/garden/fountain scene ships as-is through footer.ts. Only the five TEXT
 * nodes are live:
 *
 *   2712:330 "Thank You !"           heading
 *   2712:323 the closing paragraph
 *   2712:321 TEXT_PATH "The Wedding Of" — no `characters`, the string survives only
 *            in `name` (see SLICING.md). Figma curves it along a path; this ships as
 *            a straight centred line, the same simplification HeroSection etc. never
 *            needed to make because their own script lines are already straight.
 *   2712:322 "Ahmad \n&\nSalma"     three lines, live from groom/bride
 *   2712:326 the vendor credit, on the olive bar (2712:325, painted by BandArt)
 */
import { computed, onUnmounted, ref, watch } from 'vue'
import BandArt from '../invite/BandArt.vue'
import { useReveal } from '../../composables/useReveal'
import { useWedding } from '../../composables/useWedding'
import { BAND_HEIGHT, LAYERS } from '../../lib/bands/footer'

const { el, shown } = useReveal()
const { groom, bride, wedding, lang, closingMessage, logoMempelai, isDemo } = useWedding()

// Same short name and order as the cover's couple line (coupleNickname).
const shortName = (p: any, fallback: string) =>
  (p?.nickname as string)?.trim() || (p?.name as string)?.trim().split(' ')[0] || fallback
const couple = computed(() => {
  const g = shortName(groom.value, isDemo.value ? 'Ahmad' : '')
  const b = shortName(bride.value, isDemo.value ? 'Salma' : '')
  return (wedding.value?.order_groom_first ?? true) ? [g, b] : [b, g]
})

// 2712:328 is the design's "AS" monogram; the couple's own logo takes its place, as on the cover.
const MONOGRAM = '2712:328'
/*
 * The closing paragraph sits in the sky above the chateau, sized for the design's six
 * lines. A longer custom message pushes the whole scene (every layer plus the lines
 * below it) down by however much it runs over, and the band grows to match, so the
 * text never lands on the roof or the monogram. Measured in design px: the box is 259
 * design px wide, so its rendered height scales by the same ratio.
 */
const BODY_WIDTH = 259
const BODY_DESIGN_HEIGHT = 120 // 6 lines x 20px
const bodyRef = ref<HTMLElement | null>(null)
const overflow = ref(0)
let resizeObs: ResizeObserver | null = null

function measure(node: HTMLElement) {
  if (!node.offsetWidth) return
  const height = (node.offsetHeight * BODY_WIDTH) / node.offsetWidth
  overflow.value = Math.max(0, Math.ceil(height - BODY_DESIGN_HEIGHT))
}

watch(bodyRef, (node) => {
  resizeObs?.disconnect()
  resizeObs = null
  if (!node) {
    // Design copy is back: it fits the original band
    overflow.value = 0
    return
  }
  measure(node)
  resizeObs = new ResizeObserver(() => measure(node))
  resizeObs.observe(node)
})
onUnmounted(() => resizeObs?.disconnect())

const bandHeight = computed(() => BAND_HEIGHT + overflow.value)

const layers = computed(() =>
  LAYERS.map((l) => {
    const placed = overflow.value ? { ...l, y: l.y + overflow.value } : l
    return logoMempelai.value && l.id === MONOGRAM
      ? { ...placed, src: logoMempelai.value, objectFit: 'contain' as const }
      : placed
  }),
)
</script>

<template>
  <footer
    :ref="el"
    class="footer"
    :class="{ 'is-in': shown }"
    :style="{ '--shift': overflow }"
    aria-labelledby="footer-heading"
  >
    <BandArt :layers="layers" :shown="shown" />

    <!-- 2712:330 — Comtic Hiden 24/42, #9e0f0f. -->
    <h2 id="footer-heading" class="footer__thanks">Thank You !</h2>
    <!-- 2712:323 — Ibarra Real Nova 14/20 Italic +1%, #000000. Inline so pre-wrap
         doesn't render the template's indentation. -->
    <p v-if="closingMessage" ref="bodyRef" class="footer__body" style="white-space: pre-wrap;">{{ closingMessage.trim() }}</p>
    <p v-else-if="lang === 'english'" ref="bodyRef" class="footer__body">
      Your blessings and prayers bring joy to us. May Allah SWT bless our marriage. Thank you for your prayers and love.<br />
      Wassalamu'alaikum warahmatullahi wabarakatuh.
    </p>
    <p v-else ref="bodyRef" class="footer__body">
      Doa restu Bapak/Ibu/Saudara/i menjadi kebahagiaan bagi kami. Semoga Allah SWT memberkahi
      pernikahan kami. Terima kasih atas doa dan kasih sayangnya.<br />
      Wassalamu'alaikum warahmatullahi wabarakatuh.
    </p>

    <!-- 2712:321 TEXT_PATH, string only in `name`; #4d4d2d, rendered straight (see note above). -->
    <p class="footer__of">The Wedding Of</p>
    <!-- 2712:322 — Charoly Demo 40, #732222. -->
    <p v-if="couple[0] || couple[1]" class="footer__couple">{{ couple[0] }}<br />&amp;<br />{{ couple[1] }}</p>

    <!-- 2712:326 — Ibarra Real Nova 12, #ffffff, on the olive bar (2712:325, art). -->
    <p class="footer__credit">Created by @25ribuaja x Qinvi</p>
  </footer>
</template>

<style scoped>
.footer {
  --shift: 0;
  position: relative;
  height: calc(v-bind(bandHeight) * var(--px));
}

.footer > * {
  /* Above every sliced layer: BandArt sets z inline, which beats a rule. */
  z-index: 900;
  position: absolute;
  margin: 0;
  opacity: 0;
  transition:
    opacity 1100ms ease-out var(--in, 0ms),
    transform 1500ms cubic-bezier(0.16, 1, 0.3, 1) var(--in, 0ms);
}

.footer.is-in > * {
  opacity: 1;
  transform: none;
}

.footer__thanks {
  --in: 200ms;
  z-index: 191;
  /* Comtic Hiden's line box lands 2-4px below Figma's: these three headings are
     component instances whose text is centred in a taller auto-layout box, so the
     spec's 41.6 leading is not the whole story. Measured ink-box delta against the
     render, not guessed. */
  top: calc(-2 * var(--px));
  left: calc(40 * var(--px));
  width: calc(291 * var(--px));
  transform: translateY(calc(30 * var(--px))) scale(0.9);
  font-family: var(--ov-font-section, var(--font-heading-script));
  font-size: calc(24 * var(--px) * var(--ov-scale-section, 1));
  line-height: calc(41.6 * var(--px));
  text-align: center;
  color: var(--ov-color-section_title, var(--crimson-title));
}

.footer__body {
  --in: 380ms;
  z-index: 203;
  top: calc(37 * var(--px));
  /* Spec box is 256px wide (x52). At 14px Ibarra Real Nova italic + 1% tracking,
     "Terima kasih atas doa dan kasih sayangnya." measures ~258.4px in-browser —
     just over the spec width, enough to wrap where the render keeps it on one
     line. Widened to 259px (the narrowest width that still fits that sentence
     without also pulling "SWT" up onto the line above, which starts at 260px),
     re-centred so the other five lines keep the render's own breaks. */
  left: calc(50.5 * var(--px));
  width: calc(259 * var(--px));
  transform: translateY(calc(30 * var(--px))) scale(0.9);
  font-family: var(--ov-font-body, var(--font-serif));
  font-style: italic;
  font-size: calc(14 * var(--px) * var(--ov-scale-body, 1));
  line-height: calc(20 * var(--px));
  letter-spacing: 0.01em;
  text-align: center;
  color: var(--ov-color-text_body, #000000);
}

.footer__of {
  --in: 900ms;
  z-index: 201;
  top: calc((419 + var(--shift)) * var(--px));
  left: calc(104 * var(--px));
  width: calc(167 * var(--px));
  transform: translateY(calc(10 * var(--px)));
  font-family: var(--ov-font-accent, var(--font-script));
  font-size: calc(20 * var(--px) * var(--ov-scale-accent, 1));
  line-height: calc(24 * var(--px));
  text-align: center;
  color: #4d4d2d;
}

.footer__couple {
  --in: 1050ms;
  z-index: 202;
  /* Spec is 452,108. Charoly Demo sets the block 7px lower and, because its swash
     capitals hang left of the glyph origin, 5px right of where the render has it --
     ink box measured against the render, the block's own width already matches. */
  top: calc((445 + var(--shift)) * var(--px));
  left: calc(103 * var(--px));
  width: calc(159 * var(--px));
  transform: translateY(calc(30 * var(--px))) scale(0.9);
  font-family: var(--ov-font-headline, var(--font-display-alt));
  font-size: calc(40 * var(--px) * var(--ov-scale-headline, 1));
  line-height: calc(40 * var(--px));
  text-align: center;
  color: #732222;
}

.footer__credit {
  --in: 1600ms;
  z-index: 205;
  top: calc((793 + var(--shift)) * var(--px));
  left: calc(66 * var(--px));
  width: calc(244 * var(--px));
  transform: translateY(calc(6 * var(--px)));
  font-family: var(--font-serif);
  font-size: calc(12 * var(--px));
  line-height: calc(18 * var(--px));
  text-align: center;
  color: #ffffff;
}

@media (prefers-reduced-motion: reduce) {
  .footer > * {
    opacity: 1;
    transform: none;
    transition: none;
  }
}
</style>
