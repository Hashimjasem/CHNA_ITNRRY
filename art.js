/* ============================================================
   art.js — hero illustrations for the Now screen
   ------------------------------------------------------------
   One line-art SVG per activity kind, drawn with currentColor so
   the hero can colour them. Add or edit freely.
   ============================================================ */

const ART = {

  taxi: `<svg viewBox="0 0 120 90" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
    <path d="M26 62h68"/>
    <path d="M34 62V50c0-4 2-6 6-6h6l7-14h18l7 14h9c4 0 6 2 6 6v12"/>
    <path d="M56 44h14"/>
    <circle cx="44" cy="62" r="7"/><circle cx="80" cy="62" r="7"/>
    <path d="M10 46h10M6 56h10"/></svg>`,

  train: `<svg viewBox="0 0 120 90" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
    <rect x="34" y="12" width="52" height="50" rx="12"/>
    <path d="M48 30h24"/>
    <circle cx="49" cy="48" r="5"/><circle cx="71" cy="48" r="5"/>
    <path d="M42 66l-10 14M78 66l10 14"/>
    <path d="M32 80h56"/></svg>`,

  food: `<svg viewBox="0 0 120 90" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
    <path d="M24 48h72c0 16-11 26-36 26S24 64 24 48z"/>
    <path d="M34 48c6-9 14-13 26-13s20 4 26 13"/>
    <path d="M48 24v10M60 20v12M72 24v10"/>
    <path d="M96 22l14-8"/></svg>`,

  disney: `<svg viewBox="0 0 120 90" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
    <path d="M60 14l11 16H49z"/>
    <path d="M40 34l8 13H32z"/><path d="M80 34l8 13H72z"/>
    <path d="M30 51h60v25H30z"/>
    <path d="M52 76V62c0-5 3-8 8-8s8 3 8 8v14"/>
    <path d="M16 24l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/></svg>`,

  flight: `<svg viewBox="0 0 120 90" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
    <path d="M14 46l92-30-34 60-13-23z"/>
    <path d="M72 76L59 53"/>
    <path d="M14 46l58 7"/></svg>`,

  hotel: `<svg viewBox="0 0 120 90" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
    <rect x="34" y="14" width="52" height="62" rx="8"/>
    <path d="M46 30h10M64 30h10M46 46h10M64 46h10"/>
    <path d="M54 76V62h12v14"/>
    <path d="M28 76h64"/></svg>`,

  market: `<svg viewBox="0 0 120 90" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
    <path d="M26 36h68l-7-14H33z"/>
    <path d="M34 22v-6M47 22v-6M60 22v-6M73 22v-6M86 22v-6"/>
    <path d="M30 36v42h60V36"/>
    <path d="M46 78V60h16v18"/></svg>`,

  landmark: `<svg viewBox="0 0 120 90" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
    <path d="M18 76V52h14v24M40 76V32h16v44M64 76V44h14v32M86 76V58h14v18"/>
    <path d="M14 76h92"/>
    <path d="M48 24v-8"/></svg>`,

  cablecar: `<svg viewBox="0 0 120 90" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
    <path d="M8 16l104-8"/>
    <path d="M44 15l6 12M76 12l-6 12"/>
    <rect x="34" y="30" width="52" height="34" rx="8"/>
    <path d="M46 42h10M64 42h10"/>
    <path d="M52 64v12M68 64v12"/></svg>`,

  buddha: `<svg viewBox="0 0 120 90" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="60" cy="26" r="11"/>
    <path d="M60 37v20M44 46h32M46 66l14-9 14 9"/>
    <path d="M30 78h60"/>
    <path d="M60 15v-6M52 12a11 11 0 0116 0"/></svg>`,

  moon: `<svg viewBox="0 0 120 90" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="56" cy="46" r="26"/>
    <path d="M80 28a26 26 0 000 36"/>
    <path d="M96 20l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/>
    <path d="M26 58l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5z"/></svg>`
};


/* ---- HOP: the little markers that sit between stops ---- */
const HOP = {
  walk: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="13.5" cy="4.2" r="1.9"/>
    <path d="M12.6 8.4 9.4 10l-.9 4"/>
    <path d="M12.6 8.4l2.6 1.7 1.2 3.4"/>
    <path d="M8.5 14 11 16.4l-1.2 4.4"/>
    <path d="M13.8 12.4 16 16l2.6 1"/></svg>`,

  didi: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M4 15h16"/>
    <path d="M6.2 15v-3c0-.9.5-1.6 1.4-1.8l1.7-.5L10.8 6h3.6l1.6 3.7 1.8.5c.9.2 1.4.9 1.4 1.8v3"/>
    <circle cx="8.4" cy="16.4" r="1.5"/><circle cx="15.6" cy="16.4" r="1.5"/></svg>`,

  train: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <rect x="6" y="3.4" width="12" height="13" rx="3"/>
    <path d="M6 10.6h12"/>
    <circle cx="9.6" cy="13.4" r="1"/><circle cx="14.4" cy="13.4" r="1"/>
    <path d="M9.2 19.2 7 21.4M14.8 19.2 17 21.4"/></svg>`,

  plane: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M12 2.4c1 0 1.8.8 1.8 1.8v5.4l6.8 3.8v2.1l-6.8-2v4.9l2.4 1.8v1.6L12 21.4l-4.2.8v-1.6l2.4-1.8v-4.9l-6.8 2v-2.1l6.8-3.8V4.2c0-1 .8-1.8 1.8-1.8z"/></svg>`,

  ferry: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M4.4 15.4h15.2L17.8 20H6.2z"/>
    <path d="M7.2 15.4V8.2h9.6v7.2"/>
    <path d="M12 8.2V5.2"/>
    <path d="M2.8 21.4c1.5 0 2-1 3.5-1s2 1 3.5 1 2-1 3.5-1 2 1 3.5 1"/></svg>`
};
