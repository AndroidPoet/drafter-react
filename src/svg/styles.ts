/**
 * The whole runtime of the library: one small stylesheet. Theme colours resolve
 * through custom properties and every entrance animation is a CSS keyframe that
 * runs *from* a hidden state *to* the element's natural one — so with
 * animations off (or `prefers-reduced-motion`) a chart is simply finished.
 */
const dark = '--_dg:var(--drafter-grid,#2a2e37);--_dl:var(--drafter-label,#8a92a2);--_ds:var(--drafter-surface,#1b1e25)';

export const chartCss = [
  '.drafter{--_dg:var(--drafter-grid,#edf0f5);--_dl:var(--drafter-label,#9aa3b2);--_ds:var(--drafter-surface,#fff);max-width:100%;height:auto;font-family:inherit}',
  `.drafter[data-scheme=dark]{${dark}}`,
  `@media(prefers-color-scheme:dark){.drafter[data-scheme=auto]{${dark}}}`,
  '.drafter text{font-variant-numeric:tabular-nums}',
  '.drafter .d-mark{transition:opacity .15s}',
  '.drafter .d-mark:hover{opacity:.78}',
  '.drafter .d-ride{offset-rotate:0deg;offset-distance:100%}',
  '.drafter :is(.d-grow-up,.d-grow-down,.d-grow-right,.d-pop){transform-box:fill-box}',
  '.drafter .d-grow-up{transform-origin:50% 100%}',
  '.drafter .d-grow-down{transform-origin:50% 0}',
  '.drafter .d-grow-right{transform-origin:0 50%}',
  '.drafter .d-pop{transform-origin:50% 50%}',
  '.drafter[data-animate] :is(.d-trace,.d-wipe,.d-ride,.d-grow-up,.d-grow-down,.d-grow-right,.d-pop,.d-fade,.d-spin){animation:var(--drafter-duration) cubic-bezier(.42,0,.58,1) backwards}',
  '.drafter[data-animate] .d-trace{animation-name:drafter-trace}',
  '.drafter[data-animate] .d-wipe{animation-name:drafter-wipe}',
  '.drafter[data-animate] .d-ride{animation-name:drafter-ride}',
  '.drafter[data-animate] :is(.d-grow-up,.d-grow-down){animation-name:drafter-grow-y}',
  '.drafter[data-animate] .d-grow-right{animation-name:drafter-grow-x}',
  '.drafter[data-animate] .d-pop{animation-name:drafter-pop}',
  '.drafter[data-animate] .d-fade{animation-name:drafter-fade}',
  '.drafter[data-animate] .d-spin{animation-name:drafter-spin}',
  // Paths opt in with pathLength={1}; the gap is longer than the path so it never wraps.
  '@keyframes drafter-trace{from{stroke-dasharray:1 1.2;stroke-dashoffset:1}to{stroke-dasharray:1 1.2;stroke-dashoffset:0}}',
  '@keyframes drafter-wipe{from{clip-path:inset(-50% 100% -50% -1%)}to{clip-path:inset(-50% -1% -50% -1%)}}',
  '@keyframes drafter-ride{from{offset-distance:0%}}',
  '@keyframes drafter-grow-y{from{transform:scaleY(0)}}',
  '@keyframes drafter-grow-x{from{transform:scaleX(0)}}',
  '@keyframes drafter-pop{from{transform:scale(0);opacity:0}}',
  '@keyframes drafter-fade{from{opacity:0}}',
  '@keyframes drafter-spin{from{transform:rotate(-90deg) scale(.6);opacity:0}}',
  '@media(prefers-reduced-motion:reduce){.drafter[data-animate] *{animation:none!important}}',
].join('');
