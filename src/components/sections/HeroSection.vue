<script setup lang="ts">
// Figma Frame 244 band "hero", y 0–709. Coords are band-local design px.
import { computed } from 'vue'
import BandArt from '../invite/BandArt.vue'
import { useReveal } from '../../composables/useReveal'
import { useWedding } from '../../composables/useWedding'
import { BAND_HEIGHT, LAYERS } from '../../lib/bands/hero'

const { el, shown } = useReveal(0.15)
const { wedding, coupleNickname, lang, isDemo } = useWedding()

/*
 * z23 (2695:173) is the couple PORTRAIT, not artwork — the design's stock illustration.
 * A real couple's invitation has to show their own photo, so when the API supplies one
 * it is drawn into the frame's aperture instead. The aperture was measured off the alpha
 * hole in the ornate frame (2695:172, z25, which paints ABOVE this and does the cropping).
 */
const couplePhoto = computed(
  () => (wedding.value?.image_spouse as string) || (wedding.value?.image_cover as string) || (wedding.value?.image_bg1 as string) || '',
)
const heroSkip = computed(() => (couplePhoto.value || !isDemo.value ? ['2695:173'] : []))

/*
 * 2695:171's Figma string is "Ahmad \nand Salma" — the break before the connector is
 * authored, not a wrap, and coupleNickname cannot carry a newline. The cover gets the
 * same split for free because its 48px string overruns its box; here Charoly Demo sets
 * "Ahmad & Salma" in 233px against a 289px box, so nothing wraps and the break has to
 * be put back -- with the design's spelled-out "and". Rendered with white-space: pre-line.
 */
const CONNECTOR = /\s(?:[&+]|dan|and)\s/i

const coupleLines = computed(() => {
  const name = coupleNickname.value
  const at = name.search(CONNECTOR)
  if (at === -1) return name
  // The connector is spelled out here, not "&": that is the design's own word, and
  // coupleNickname joins on "&" because Frame 243's cover does use the ampersand.
  return `${name.slice(0, at)}\nand ${name.slice(at).replace(CONNECTOR, '')}`
})
</script>

<template>
  <section :ref="el" class="hero" :class="{ 'is-in': shown }" aria-labelledby="hero-heading">
    <BandArt :layers="LAYERS" :skip="heroSkip" :shown="shown" />

    <img
      v-if="couplePhoto"
      :src="couplePhoto"
      alt="Foto mempelai"
      class="hero__photo"
      width="166"
      height="256"
    />

    <!-- 2695:171 — Charoly Demo 32/28, #ad2124. -->
    <h2 id="hero-heading" class="hero__couple">{{ coupleLines }}</h2>
    <!-- 2695:170 — Mohave 20/30, #72703d. -->
    <p class="hero__kicker">{{ lang === 'english' ? 'Wedding Invitation' : 'Undangan Pernikahan' }}</p>
  </section>
</template>

<style scoped>
.hero {
  position: relative;
  height: calc(v-bind(BAND_HEIGHT) * var(--px));
}

.hero > * {
  /* Above every sliced layer: BandArt sets z inline, which beats a rule. */
  z-index: 900;
  position: absolute;
  margin: 0;
  text-align: center;
}

/* The aperture in 2695:172, in band-local design px. */
.hero__photo {
  z-index: 23;
  left: calc(102 * var(--px));
  top: calc(273 * var(--px));
  width: calc(166 * var(--px));
  height: calc(256 * var(--px));
  object-fit: cover;
}

.hero__couple,
.hero__kicker {
  opacity: 0;
  transform: translateY(calc(30 * var(--px))) scale(0.9);
  transition:
    opacity 1300ms cubic-bezier(0.16, 1, 0.3, 1) var(--delay, 0ms),
    transform 1800ms cubic-bezier(0.16, 1, 0.28, 1) var(--delay, 0ms);
}

.hero.is-in .hero__couple,
.hero.is-in .hero__kicker {
  opacity: 1;
  transform: none;
}

.hero__couple {
  --delay: 130ms;
  z-index: 60;
  left: calc(45 * var(--px));
  top: calc(69 * var(--px));
  width: calc(289 * var(--px));
  font-family: var(--ov-font-headline, var(--font-display-alt));
  font-size: calc(32 * var(--px) * var(--ov-scale-headline, 1));
  font-weight: 400;
  line-height: calc(28 * var(--px));
  white-space: pre-line;
  /* No text-transform: Charoly Demo draws its lowercase as plain capitals and its
     uppercase as swash capitals, so the design's mixed-case "Ahmad & Salma" is what
     produces the render's swash A and S over plain caps. Uppercasing it swashes every
     letter and the words collide -- same trap as the cover's Norveil Fantasy Demo. */
  color: var(--crimson);
}

.hero__kicker {
  --delay: 210ms;
  z-index: 60;
  left: calc(53 * var(--px));
  top: calc(131 * var(--px));
  width: calc(269 * var(--px));
  font-family: var(--font-caps);
  font-size: calc(20 * var(--px));
  line-height: calc(30 * var(--px));
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--olive);
}

@media (prefers-reduced-motion: reduce) {
  .hero__couple,
  .hero__kicker {
    opacity: 1;
    transform: none;
    transition: none;
  }
}
</style>
