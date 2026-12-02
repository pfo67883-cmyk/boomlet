// Shared between the Node server and the browser.
// Keep this file dependency-free so both runtimes can import it.
//
// Every character is an original flat-vector sticker drawn on a 64x64 grid.
// The art is served as /avatar/<id>.svg and rendered inside the gradient tiles.

const INK = '#2b123f';

function eye(cx, cy, r = 2.7) {
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${INK}"/><circle cx="${cx + r * 0.34}" cy="${cy - r * 0.38}" r="${r * 0.34}" fill="#fff"/>`;
}

function blush(cx, cy, rx = 3.3) {
  return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="2" fill="#ff7e8f" opacity=".5"/>`;
}

function smile(cx, cy, w = 8, d = 3.6) {
  return `<path d="M${cx - w / 2} ${cy}q${w / 2} ${d} ${w} 0" fill="none" stroke="${INK}" stroke-width="1.9" stroke-linecap="round"/>`;
}

const ground = '<ellipse cx="32" cy="57" rx="15" ry="2.6" fill="#1b0a2e" opacity=".16"/>';

const wrap = (body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-hidden="true">${body}</svg>`;

const art = {
  cat: wrap(`
    ${ground}
    <path d="M16.5 28 13 10.5l15 8.4Z" fill="#f6a23f" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M47.5 28 51 10.5l-15 8.4Z" fill="#f6a23f" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M17.8 23.6 16 15.8l6.2 4Z" fill="#ff9aa8"/>
    <path d="M46.2 23.6 48 15.8l-6.2 4Z" fill="#ff9aa8"/>
    <path d="M32 17.5c10.3 0 17.5 7 17.5 17.2 0 10.1-7.2 17.3-17.5 17.3S14.5 44.8 14.5 34.7c0-10.2 7.2-17.2 17.5-17.2Z" fill="#ffc95c" stroke="${INK}" stroke-width="2"/>
    <ellipse cx="32" cy="42" rx="8.4" ry="5.8" fill="#fff5e6"/>
    ${eye(25.5, 33)}
    ${eye(38.5, 33)}
    <path d="M29.8 38.2h4.4L32 41Z" fill="#ff7285" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M32 41v1.8m0 0c-1.4 2-3.6 2-4.8.4m4.8-.4c1.4 2 3.6 2 4.8.4" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
    <path d="m18 39-5-1.2M18 42.2 13 43M46 39l5-1.2M46 42.2 51 43" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>
    ${blush(20.5, 40.5)}
    ${blush(43.5, 40.5)}
  `),

  dog: wrap(`
    ${ground}
    <path d="M19 22c-7 2-10.5 9-9 18 4.5 1 8-1.4 9.5-6Z" fill="#a5683f" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M45 22c7 2 10.5 9 9 18-4.5 1-8-1.4-9.5-6Z" fill="#a5683f" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M32 16.5c10.3 0 18 7.2 18 18S42.3 52 32 52 14 45.3 14 34.5s7.7-18 18-18Z" fill="#eeb273" stroke="${INK}" stroke-width="2"/>
    <path d="M23.5 21.5c2.6-.7 5 .2 6 2.2-2.4.8-4.7.1-6-2.2Z" fill="#f9d4a5"/>
    ${eye(24.5, 32)}
    ${eye(39.5, 32)}
    <ellipse cx="32" cy="42" rx="8.8" ry="6.2" fill="#ffedd8"/>
    <ellipse cx="32" cy="38.4" rx="4.2" ry="3.2" fill="${INK}"/>
    <ellipse cx="30.8" cy="37.4" rx="1.4" ry="1" fill="#6b5278"/>
    <path d="M32 41.2v2.2m0 0c-1.5 2.2-3.8 2.2-5 .4m5-.4c1.5 2.2 3.8 2.2 5 .4" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M29.4 45.6c.8 3.4 4.4 3.4 5.2 0Z" fill="#ff7c8c" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
    ${blush(20.5, 40.5)}
    ${blush(43.5, 40.5)}
  `),

  fox: wrap(`
    ${ground}
    <path d="M16 28 11.5 9.5 28 19Z" fill="#ee7040" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M48 28 52.5 9.5 36 19Z" fill="#ee7040" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <path d="m12.8 12.8 3.4 8.6 4.8-4.2Z" fill="#40234d"/>
    <path d="m51.2 12.8-3.4 8.6-4.8-4.2Z" fill="#40234d"/>
    <path d="M32 17.5c9.2 0 16.5 6 16.5 15.4 0 10-7 19.1-16.5 19.1S15.5 42.9 15.5 32.9c0-9.4 7.3-15.4 16.5-15.4Z" fill="#f47c45" stroke="${INK}" stroke-width="2"/>
    <path d="M16.8 34.8c.8 6.8 6.2 12.2 10.6 13.6-3.9 1-8.6-1.3-10.2-6.2-1-2.6-.8-5.2-.4-7.4Z" fill="#fff1df"/>
    <path d="M47.2 34.8c-.8 6.8-6.2 12.2-10.6 13.6 3.9 1 8.6-1.3 10.2-6.2 1-2.6.8-5.2.4-7.4Z" fill="#fff1df"/>
    <ellipse cx="32" cy="43.5" rx="7.2" ry="5" fill="#fff1df"/>
    <path d="M22.2 32.6c1.6-2.3 5.2-2.3 6.8 0-1.6 2.4-5.2 2.4-6.8 0Z" fill="${INK}"/>
    <path d="M35 32.6c1.6-2.3 5.2-2.3 6.8 0-1.6 2.4-5.2 2.4-6.8 0Z" fill="${INK}"/>
    <circle cx="24" cy="32.2" r="1.2" fill="#fff"/>
    <circle cx="37" cy="32.2" r="1.2" fill="#fff"/>
    <path d="M29.6 39.7h4.8L32 43.2Z" fill="${INK}" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M32 43v1.6m0 0c-1.3 1.7-3.2 1.6-4.2.2m4.2-.2c1.3 1.7 3.2 1.6 4.2.2" fill="none" stroke="${INK}" stroke-width="1.7" stroke-linecap="round"/>
    ${blush(20.8, 39.8)}
    ${blush(43.2, 39.8)}
  `),

  frog: wrap(`
    ${ground}
    <circle cx="19" cy="22" r="9" fill="#58c96b" stroke="${INK}" stroke-width="2"/>
    <circle cx="45" cy="22" r="9" fill="#58c96b" stroke="${INK}" stroke-width="2"/>
    <circle cx="19" cy="22" r="5.3" fill="#fff"/>
    <circle cx="45" cy="22" r="5.3" fill="#fff"/>
    ${eye(19.6, 22.4, 2.5)}
    ${eye(44.4, 22.4, 2.5)}
    <path d="M9.5 34c0-8 9.7-12.2 22.5-12.2S54.5 26 54.5 34 47.3 52 32 52 9.5 42 9.5 34Z" fill="#7adf86" stroke="${INK}" stroke-width="2"/>
    <path d="M20 38.6c3.7 6 20.3 6 24 0" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
    <circle cx="28.5" cy="33.5" r="1.2" fill="${INK}"/>
    <circle cx="35.5" cy="33.5" r="1.2" fill="${INK}"/>
    <ellipse cx="32" cy="45.5" rx="7.5" ry="4.2" fill="#b9f5b4" opacity=".55"/>
    ${blush(19.5, 40.5, 3.6)}
    ${blush(44.5, 40.5, 3.6)}
  `),

  panda: wrap(`
    ${ground}
    <circle cx="17.5" cy="16.5" r="8" fill="#2f2340" stroke="${INK}" stroke-width="2"/>
    <circle cx="46.5" cy="16.5" r="8" fill="#2f2340" stroke="${INK}" stroke-width="2"/>
    <path d="M32 15.5c10.8 0 19 7.4 19 18.5s-8.2 18.5-19 18.5S13 45.1 13 34s8.2-18.5 19-18.5Z" fill="#fff7ee" stroke="${INK}" stroke-width="2"/>
    <ellipse cx="24.2" cy="32" rx="5.6" ry="7.2" fill="#2f2340" transform="rotate(18 24.2 32)"/>
    <ellipse cx="39.8" cy="32" rx="5.6" ry="7.2" fill="#2f2340" transform="rotate(-18 39.8 32)"/>
    <circle cx="25" cy="31.7" r="2.8" fill="#fff"/>
    <circle cx="39" cy="31.7" r="2.8" fill="#fff"/>
    <circle cx="25.6" cy="32" r="1.5" fill="${INK}"/>
    <circle cx="39.4" cy="32" r="1.5" fill="${INK}"/>
    <ellipse cx="32" cy="42" rx="6.6" ry="4.7" fill="#f2e4d6"/>
    <path d="M30 39.7h4l-2 2.5Z" fill="${INK}" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M32 42v1.4m0 0c-1.1 1.5-2.8 1.5-3.7.2m3.7-.2c1.1 1.5 2.8 1.5 3.7.2" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>
    ${blush(19.7, 41.3)}
    ${blush(44.3, 41.3)}
  `),

  penguin: wrap(`
    ${ground}
    <path d="M27.5 17.5c-1.7-4.4 1.5-7 4.5-4.2 3-2.8 6.2-.2 4.5 4.2" fill="#27344f" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="32" cy="33.5" r="19" fill="#27344f" stroke="${INK}" stroke-width="2"/>
    <path d="M32 19.5c7.2 0 12.8 4.4 12.8 10.5 0 8.5-5.6 16.5-12.8 16.5s-12.8-8-12.8-16.5c0-6.1 5.6-10.5 12.8-10.5Z" fill="#f8f3e9"/>
    ${eye(26.3, 31.3)}
    ${eye(37.7, 31.3)}
    <path d="M27.6 36.3h8.8L32 41.6Z" fill="#ffb13d" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M18.6 44.5c-2.7 2.5-1.8 5.4 1.5 5.2 1.6-.1 2.7-1.2 3-2.7Z" fill="#3a4d70" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M45.4 44.5c2.7 2.5 1.8 5.4-1.5 5.2-1.6-.1-2.7-1.2-3-2.7Z" fill="#3a4d70" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
    ${blush(22, 38.4)}
    ${blush(42, 38.4)}
  `),

  koala: wrap(`
    ${ground}
    <circle cx="15.5" cy="27" r="11" fill="#9aa8bb" stroke="${INK}" stroke-width="2"/>
    <circle cx="48.5" cy="27" r="11" fill="#9aa8bb" stroke="${INK}" stroke-width="2"/>
    <circle cx="15.5" cy="27" r="6" fill="#d4dde8"/>
    <circle cx="48.5" cy="27" r="6" fill="#d4dde8"/>
    <path d="M32 16c10.1 0 18 7.1 18 17.5S42.1 51 32 51 14 43.6 14 33.5 21.9 16 32 16Z" fill="#b6c2d1" stroke="${INK}" stroke-width="2"/>
    <path d="M27 19.5c1.6-2 4.4-3 7-2.2" fill="none" stroke="#e5ebf2" stroke-width="2.2" stroke-linecap="round"/>
    ${eye(23.5, 30.5, 2.5)}
    ${eye(40.5, 30.5, 2.5)}
    <ellipse cx="32" cy="38.5" rx="6.6" ry="8" fill="#4a3a58" stroke="${INK}" stroke-width="2"/>
    <ellipse cx="30.8" cy="36" rx="1.9" ry="2.5" fill="#77648a" transform="rotate(20 30.8 36)"/>
    <path d="M32 46.5v1.2m0 0c-1.4 1.9-3.5 1.8-4.5.1m4.5-.1c1.4 1.9 3.5 1.8 4.5.1" fill="none" stroke="${INK}" stroke-width="1.7" stroke-linecap="round"/>
    ${blush(19.5, 39.5)}
    ${blush(44.5, 39.5)}
  `),

  lion: wrap(`
    ${ground}
    <path d="M32 7l4.4 6.2 7.4-2.4.4 7.8 7.8 1.4-3.2 7.1 5.8 5.2-6.2 4.7 2.4 7.4-7.8.6-1.8 7.6-6.8-3.8-5 6-5-6-6.8 3.8-1.8-7.6-7.8-.6 2.4-7.4-6.2-4.7 5.8-5.2-3.2-7.1 7.8-1.4.4-7.8 7.4 2.4Z" fill="#e2872e" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="21" cy="22" r="5.2" fill="#ffc66e" stroke="${INK}" stroke-width="1.8"/>
    <circle cx="43" cy="22" r="5.2" fill="#ffc66e" stroke="${INK}" stroke-width="1.8"/>
    <path d="M32 18c8.7 0 15 6.3 15 14.4S40.7 48 32 48s-15-7.5-15-15.6S23.3 18 32 18Z" fill="#ffd08a" stroke="${INK}" stroke-width="2"/>
    ${eye(26, 32)}
    ${eye(38, 32)}
    <ellipse cx="32" cy="40.5" rx="7.6" ry="5.4" fill="#fff1dd"/>
    <path d="M29.7 37.4h4.6L32 40.3Z" fill="#8c4a2f" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>
    ${smile(32, 42.4, 7, 2.8)}
    ${blush(21.5, 39.5)}
    ${blush(42.5, 39.5)}
  `),

  bear: wrap(`
    ${ground}
    <circle cx="17.5" cy="19" r="7.5" fill="#9c6b46" stroke="${INK}" stroke-width="2"/>
    <circle cx="46.5" cy="19" r="7.5" fill="#9c6b46" stroke="${INK}" stroke-width="2"/>
    <circle cx="17.5" cy="19" r="4" fill="#d9a273"/>
    <circle cx="46.5" cy="19" r="4" fill="#d9a273"/>
    <circle cx="32" cy="34" r="19" fill="#b57b4f" stroke="${INK}" stroke-width="2"/>
    ${eye(24.5, 31.5)}
    ${eye(39.5, 31.5)}
    <ellipse cx="32" cy="41.5" rx="9.2" ry="6.8" fill="#f0cfaa"/>
    <ellipse cx="32" cy="38" rx="4.6" ry="3.4" fill="${INK}"/>
    <ellipse cx="30.8" cy="37" rx="1.5" ry="1" fill="#6b5278"/>
    <path d="M32 41v2m0 0c-1.5 2-3.7 2-4.8.3m4.8-.3c1.5 2 3.7 2 4.8.3" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
    ${blush(20, 40)}
    ${blush(44, 40)}
  `),

  dino: wrap(`
    ${ground}
    <path d="M18 19 22 8l7 8M29 16l3-9 6 8M41 17l6-8 2 10" fill="#3f9e55" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M19 25c0-7 5.6-12 13-12s13 5 13 12v7c0 8.6-5.6 14-13 14s-13-5.4-13-14Z" fill="#77cf62" stroke="${INK}" stroke-width="2"/>
    <ellipse cx="32" cy="42.5" rx="10" ry="6.2" fill="#a4e58e"/>
    ${eye(25, 29)}
    ${eye(39, 29)}
    <circle cx="28.5" cy="41.6" r="1.2" fill="${INK}"/>
    <circle cx="35.5" cy="41.6" r="1.2" fill="${INK}"/>
    <path d="M23 45c5 3.4 13 3.4 18 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
    <path d="M27 46.4l1.8 2.4 1.8-2.2M35 46.6l1.8 2.2 1.8-2.4" fill="#fff7e8" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>
    ${blush(20.5, 38.5)}
    ${blush(43.5, 38.5)}
  `),

  unicorn: wrap(`
    ${ground}
    <path d="M32 3.5 37 17l-5 4.2L27 17Z" fill="#ffd166" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M29.2 10.6h5.6M30.4 14.6h3.2" fill="none" stroke="#d89527" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M18 25c-5.5 4.5-6.5 12.5-3 18.5 1-5.4 3-8.5 7-10.5M46 25c5.5 4.5 6.5 12.5 3 18.5-1-5.4-3-8.5-7-10.5" fill="#ff8fc7" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M27 17c0-5 4-8 8-8" fill="none" stroke="#c77dff" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M19 23 15.5 12l9.5 5.5Z" fill="#fff1f6" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M45 23 48.5 12 39 17.5Z" fill="#fff1f6" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="32" cy="35" r="17" fill="#fff3f8" stroke="${INK}" stroke-width="2"/>
    ${eye(25.8, 32)}
    ${eye(38.2, 32)}
    <path d="M21.5 28.5 20 26.8M42.5 28.5 44 26.8" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>
    <ellipse cx="32" cy="42" rx="6.4" ry="4.6" fill="#ffd6e5"/>
    <path d="M30.3 39.2h3.4L32 41.4Z" fill="#e26a93" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>
    ${smile(32, 42.3, 6, 2.4)}
    ${blush(20.5, 40)}
    ${blush(43.5, 40)}
  `),

  octopus: wrap(`
    ${ground}
    <path d="M13 34c0-12 8-20.5 19-20.5S51 22 51 34c0 5-2.4 7.2-6.2 7.2H19.2C15.4 41.2 13 39 13 34Z" fill="#9a6cf0" stroke="${INK}" stroke-width="2"/>
    <path d="M18.5 42c-3.5 6.5-2 11 3 12 3-3 3-7 1-11M27.5 43c-2.5 7-1 12 4 12 2.5-3.5 2.5-7.5 1-12M40.5 43c2.5 7 1 12-4 12-2.5-3.5-2.5-7.5-1-12M47.5 42c3.5 6.5 2 11-3 12-3-3-3-7-1-11" fill="#9a6cf0" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="24.5" cy="31.5" r="5.8" fill="#fff"/>
    <circle cx="39.5" cy="31.5" r="5.8" fill="#fff"/>
    <circle cx="25.8" cy="32" r="2.6" fill="${INK}"/>
    <circle cx="38.2" cy="32" r="2.6" fill="${INK}"/>
    <circle cx="26.6" cy="31" r=".9" fill="#fff"/>
    <circle cx="39" cy="31" r=".9" fill="#fff"/>
    ${smile(32, 39, 6, 2.6)}
    ${blush(19.5, 38.5)}
    ${blush(44.5, 38.5)}
    <circle cx="51" cy="16" r="2.2" fill="#d8c1ff" opacity=".7"/>
    <circle cx="56" cy="11" r="1.3" fill="#d8c1ff" opacity=".55"/>
  `),

  shark: wrap(`
    ${ground}
    <path d="M31 12.5 36 3l6.5 12Z" fill="#2f7ec4" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M8 36.5c0-10 10-17.5 24-17.5 10 0 18 5.4 21 13l4 1.2-4 2.8c-2 8.5-10 13.5-21 13.5-14 0-24-5.5-24-13Z" fill="#4f9fe8" stroke="${INK}" stroke-width="2"/>
    <path d="M13 41c5 6.5 12.5 8.5 20.5 7.5 7-.9 12-4 15-8.5-4 2.6-10 3.8-18 3.8-9.5 0-14.6-1-17.5-2.8Z" fill="#eef9ff"/>
    <path d="M20 44.5c6.5 4 17.5 4 24 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
    <path d="M24 45.2 25.6 49l1.8-3.4M31 46.2V50l2-3.7M38 45.8l.8 3.7 1.8-3.1" fill="#fff" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M14 38c-4 2.8-6.5 6.6-4.2 9.4 3.2-.7 5.4-3 7-6.4Z" fill="#2f7ec4" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="22" cy="31" r="4.2" fill="#fff"/>
    <circle cx="22.8" cy="31.2" r="2.2" fill="${INK}"/>
    <path d="M18 25.5c2.2-1.3 5-1 6.8.8" fill="none" stroke="#2f7ec4" stroke-width="2" stroke-linecap="round"/>
    <path d="M46 32l4 1M46.5 37l4 1M45 42l4 1" stroke="#2f7ec4" stroke-width="1.7" stroke-linecap="round"/>
  `),

  bee: wrap(`
    ${ground}
    <ellipse cx="16.5" cy="25" rx="7" ry="12" fill="#e4f8ff" stroke="#7cc7e8" stroke-width="2" transform="rotate(-28 16.5 25)"/>
    <ellipse cx="47.5" cy="25" rx="7" ry="12" fill="#e4f8ff" stroke="#7cc7e8" stroke-width="2" transform="rotate(28 47.5 25)"/>
    <path d="M25.5 18c-2-5.2-5-6.6-7.2-4M38.5 18c2-5.2 5-6.6 7.2-4" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
    <circle cx="17.5" cy="13" r="2.6" fill="#ffd23f" stroke="${INK}" stroke-width="1.6"/>
    <circle cx="46.5" cy="13" r="2.6" fill="#ffd23f" stroke="${INK}" stroke-width="1.6"/>
    <defs><clipPath id="bee-body"><circle cx="32" cy="34" r="17"/></clipPath></defs>
    <circle cx="32" cy="34" r="17" fill="#ffd23f" stroke="${INK}" stroke-width="2"/>
    <g clip-path="url(#bee-body)">
      <rect x="13" y="24.5" width="38" height="5" fill="#3a2340"/>
      <rect x="13" y="43.5" width="38" height="5" fill="#3a2340"/>
    </g>
    <circle cx="32" cy="34" r="17" fill="none" stroke="${INK}" stroke-width="2"/>
    <circle cx="25.5" cy="33" r="5.2" fill="#fff"/>
    <circle cx="38.5" cy="33" r="5.2" fill="#fff"/>
    <circle cx="26.4" cy="33.4" r="2.4" fill="${INK}"/>
    <circle cx="37.6" cy="33.4" r="2.4" fill="${INK}"/>
    <circle cx="27.1" cy="32.4" r=".8" fill="#fff"/>
    <circle cx="38.3" cy="32.4" r=".8" fill="#fff"/>
    ${smile(32, 40, 6, 2.4)}
    ${blush(19.8, 39)}
    ${blush(44.2, 39)}
  `),

  chicken: wrap(`
    ${ground}
    <path d="M24 17c-.5-4.5 3.5-7.5 6.2-3.2 1.8-4.4 6.6-4.2 7.6.2 4-2 7 1.6 6 5.5Z" fill="#ef5a5a" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="32" cy="33" r="18" fill="#fff0d4" stroke="${INK}" stroke-width="2"/>
    ${eye(25.5, 30)}
    ${eye(38.5, 30)}
    <path d="M26 36.5h12L32 43.5Z" fill="#ffb13d" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M30 44c0 4.5 4 5 4 1.2" fill="#ef5a5a" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
    ${blush(20.5, 38)}
    ${blush(43.5, 38)}
    <path d="M18 46c3.5 4 8 5.5 14 5.5s10.5-1.5 14-5.5" fill="none" stroke="#f3dcb6" stroke-width="2.4" stroke-linecap="round"/>
  `),

  owl: wrap(`
    ${ground}
    <path d="M16 26 12.5 14l10 5.5M48 26 51.5 14l-10 5.5" fill="#9a6cf0" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="32" cy="34" r="19" fill="#b28af5" stroke="${INK}" stroke-width="2"/>
    <circle cx="23.5" cy="31" r="9" fill="#fff7ef"/>
    <circle cx="40.5" cy="31" r="9" fill="#fff7ef"/>
    <circle cx="24.5" cy="32" r="4" fill="${INK}"/>
    <circle cx="39.5" cy="32" r="4" fill="${INK}"/>
    <circle cx="26" cy="30.5" r="1.4" fill="#fff"/>
    <circle cx="41" cy="30.5" r="1.4" fill="#fff"/>
    <path d="M32 35.5 37 40l-5 5-5-5Z" fill="#ffb13d" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M19 45c2.5 5 23.5 5 26 0" fill="#e3d2ff" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
    ${blush(16.8, 39)}
    ${blush(47.2, 39)}
  `),

  robot: wrap(`
    ${ground}
    <path d="M32 17V9" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
    <circle cx="32" cy="7.5" r="3.2" fill="#ff8a3d" stroke="${INK}" stroke-width="1.8"/>
    <rect x="9.5" y="27" width="5.5" height="12" rx="2.4" fill="#5bc4dc" stroke="${INK}" stroke-width="1.8"/>
    <rect x="49" y="27" width="5.5" height="12" rx="2.4" fill="#5bc4dc" stroke="${INK}" stroke-width="1.8"/>
    <rect x="13.5" y="16.5" width="37" height="35" rx="11" fill="#8fe3f2" stroke="${INK}" stroke-width="2"/>
    <rect x="19" y="26.5" width="26" height="17" rx="7" fill="#173253" stroke="${INK}" stroke-width="1.8"/>
    <rect x="23.5" y="31.5" width="5.5" height="6" rx="2" fill="#7ef7ff"/>
    <rect x="35" y="31.5" width="5.5" height="6" rx="2" fill="#7ef7ff"/>
    <path d="M26.5 47.5h11" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
    <circle cx="19.5" cy="24" r="1.3" fill="#d7fbff"/>
    <rect x="20" y="40" width="24" height="2" rx="1" fill="#4fb4cc" opacity=".55"/>
  `),

  ghost: wrap(`
    <path d="M11.5 34c0-13 9.2-22 20.5-22s20.5 9 20.5 22v17c-3.8 0-5.2-4.4-8.4-4.4S39.5 51 36.2 51s-4.4-4.4-7.7-4.4S24 51 20.8 51s-4.6-4.4-9.3-4.4Z" fill="#e9e3ff" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M10 37c-3 1.5-3.7 4.7-1.5 6.2 1.7 1.1 3.8.3 5-1.7M54 37c3 1.5 3.7 4.7 1.5 6.2-1.7 1.1-3.8.3-5-1.7" fill="#e9e3ff" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    ${eye(25, 32, 3.1)}
    ${eye(39, 32, 3.1)}
    <ellipse cx="32" cy="41.5" rx="3.2" ry="4.2" fill="#7b62aa" stroke="${INK}" stroke-width="1.5"/>
    ${blush(18.5, 39.5, 3.7)}
    ${blush(45.5, 39.5, 3.7)}
    <path d="M28 14c1-2.5 3.5-4 6-3.5" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/>
  `),

  alien: wrap(`
    ${ground}
    <path d="M32 12V6" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
    <circle cx="32" cy="4.5" r="2.6" fill="#b6f26e" stroke="${INK}" stroke-width="1.6"/>
    <ellipse cx="32" cy="33" rx="20" ry="23" fill="#8fe07f" stroke="${INK}" stroke-width="2"/>
    <ellipse cx="23.5" cy="31" rx="6.4" ry="9" fill="#201a33" transform="rotate(16 23.5 31)"/>
    <ellipse cx="40.5" cy="31" rx="6.4" ry="9" fill="#201a33" transform="rotate(-16 40.5 31)"/>
    <ellipse cx="25" cy="27.5" rx="2" ry="3" fill="#b9ffd1" opacity=".75"/>
    <ellipse cx="39" cy="27.5" rx="2" ry="3" fill="#b9ffd1" opacity=".75"/>
    <path d="M29 42c1.4 1.7 4.6 1.7 6 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
    <circle cx="24" cy="41" r="1.2" fill="#4e9b52"/>
    <circle cx="40" cy="41" r="1.2" fill="#4e9b52"/>
    <path d="M17 21c2.5-3.7 6-6 10-7" fill="none" stroke="#c6ffb4" stroke-width="2.2" stroke-linecap="round" opacity=".6"/>
  `),

  monkey: wrap(`
    ${ground}
    <circle cx="14" cy="31" r="8" fill="#a96a3a" stroke="${INK}" stroke-width="2"/>
    <circle cx="50" cy="31" r="8" fill="#a96a3a" stroke="${INK}" stroke-width="2"/>
    <circle cx="14" cy="31" r="4.3" fill="#e3aa74"/>
    <circle cx="50" cy="31" r="4.3" fill="#e3aa74"/>
    <path d="M30 16c0-4 4-5.5 6.5-2.5" fill="none" stroke="#7d4a24" stroke-width="4" stroke-linecap="round"/>
    <circle cx="32" cy="33.5" r="17.5" fill="#b97a45" stroke="${INK}" stroke-width="2"/>
    <path d="M32 18c7 0 12 4.2 12 10 0 4.7-3.7 7-4.8 10.8-.8 3.8-3 6.2-7.2 6.2s-6.4-2.4-7.2-6.2C23.7 35 20 32.7 20 28c0-5.8 5-10 12-10Z" fill="#f6cf9a"/>
    ${eye(26, 31)}
    ${eye(38, 31)}
    <circle cx="29.5" cy="38.8" r="1.2" fill="#7d4a24"/>
    <circle cx="34.5" cy="38.8" r="1.2" fill="#7d4a24"/>
    ${smile(32, 41, 6.5, 2.6)}
    ${blush(20.5, 38)}
    ${blush(43.5, 38)}
  `),

  lizard: wrap(`
    ${ground}
    <path d="M20 19 22.5 9l5 7M29 15l2.5-8 4.5 7M38 17l5.5-6.5 1 8" fill="#3f9e55" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M16 30c0-8 7-13 16-13s16 5 16 13v6c0 9-7 15-16 15s-16-6-16-15Z" fill="#78d16a" stroke="${INK}" stroke-width="2"/>
    <circle cx="21.5" cy="29" r="5.2" fill="#fffbd6"/>
    <circle cx="42.5" cy="29" r="5.2" fill="#fffbd6"/>
    <ellipse cx="22.3" cy="29" rx="1.5" ry="3.2" fill="${INK}"/>
    <ellipse cx="41.7" cy="29" rx="1.5" ry="3.2" fill="${INK}"/>
    <path d="M21 40c4 3.6 18 3.6 22 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
    <path d="M30 43v3.5m0 0c-2.5 2.2-4.5 1-4.5 1m4.5-1c2.5 2.2 4.5 1 4.5 1" fill="none" stroke="#ff6f91" stroke-width="2.2" stroke-linecap="round"/>
    <circle cx="19" cy="37" r="1.4" fill="#4e9b52"/>
    <circle cx="45" cy="37" r="1.4" fill="#4e9b52"/>
    <circle cx="27" cy="24" r="1" fill="#4e9b52"/>
    <circle cx="37" cy="24" r="1" fill="#4e9b52"/>
  `),

  hamster: wrap(`
    ${ground}
    <circle cx="19" cy="18" r="6.5" fill="#e8a24a" stroke="${INK}" stroke-width="2"/>
    <circle cx="45" cy="18" r="6.5" fill="#e8a24a" stroke="${INK}" stroke-width="2"/>
    <circle cx="19" cy="18" r="3.2" fill="#ffc6d3"/>
    <circle cx="45" cy="18" r="3.2" fill="#ffc6d3"/>
    <circle cx="32" cy="34" r="19" fill="#f0bd66" stroke="${INK}" stroke-width="2"/>
    <ellipse cx="22" cy="39" rx="6.5" ry="5.5" fill="#fff6e6"/>
    <ellipse cx="42" cy="39" rx="6.5" ry="5.5" fill="#fff6e6"/>
    <ellipse cx="32" cy="42" rx="8.5" ry="6" fill="#fff6e6"/>
    ${eye(24.5, 31)}
    ${eye(39.5, 31)}
    <path d="M30 38.5h4l-2 2.4Z" fill="#ff8fa0" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>
    <rect x="29.5" y="42.5" width="2.6" height="4.8" rx="1" fill="#fff" stroke="${INK}" stroke-width="1.2"/>
    <rect x="31.9" y="42.5" width="2.6" height="4.8" rx="1" fill="#fff" stroke="${INK}" stroke-width="1.2"/>
    <path d="m19 39-4.5-1M19 42l-4.5 1M45 39l4.5-1M45 42l4.5 1" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/>
    ${blush(18.8, 37.5)}
    ${blush(45.2, 37.5)}
  `),

  rabbit: wrap(`
    ${ground}
    <ellipse cx="24" cy="14" rx="6.3" ry="14.5" fill="#fff1f5" stroke="${INK}" stroke-width="2" transform="rotate(-7 24 14)"/>
    <ellipse cx="40" cy="14" rx="6.3" ry="14.5" fill="#fff1f5" stroke="${INK}" stroke-width="2" transform="rotate(7 40 14)"/>
    <ellipse cx="24" cy="14.5" rx="2.9" ry="10" fill="#ffc3d8" transform="rotate(-7 24 14.5)"/>
    <ellipse cx="40" cy="14.5" rx="2.9" ry="10" fill="#ffc3d8" transform="rotate(7 40 14.5)"/>
    <circle cx="32" cy="35" r="17" fill="#fff1f5" stroke="${INK}" stroke-width="2"/>
    ${eye(25.8, 32.5)}
    ${eye(38.2, 32.5)}
    <path d="M30.4 38.6h3.2L32 40.8Z" fill="#ff8fa0" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M32 40.8v1.6m0 0c-1.2 1.8-3.1 1.8-4.1.4m4.1-.4c1.2 1.8 3.1 1.8 4.1.4" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>
    <rect x="30.1" y="44" width="2.3" height="3.6" rx=".8" fill="#fff" stroke="${INK}" stroke-width="1.1"/>
    <rect x="32.4" y="44" width="2.3" height="3.6" rx=".8" fill="#fff" stroke="${INK}" stroke-width="1.1"/>
    <path d="m19 38-4.5-1M19.5 41l-4.5 1M45 38l4.5-1M44.5 41l4.5 1" stroke="${INK}" stroke-width="1.3" stroke-linecap="round"/>
    <circle cx="44" cy="20" r="2.2" fill="#ffd166"/>
    <circle cx="48" cy="19" r="2.2" fill="#ff9fc7"/>
    <circle cx="46" cy="23" r="2.2" fill="#ff9fc7"/>
    <circle cx="42" cy="23" r="2.2" fill="#ff9fc7"/>
    <circle cx="46" cy="21" r="1.6" fill="#fff3b0"/>
    ${blush(20.5, 39.5)}
    ${blush(43.5, 39.5)}
  `),

  tiger: wrap(`
    ${ground}
    <circle cx="17" cy="19" r="7.2" fill="#f39a3c" stroke="${INK}" stroke-width="2"/>
    <circle cx="47" cy="19" r="7.2" fill="#f39a3c" stroke="${INK}" stroke-width="2"/>
    <circle cx="17" cy="19" r="3.7" fill="#ffd6a0"/>
    <circle cx="47" cy="19" r="3.7" fill="#ffd6a0"/>
    <circle cx="32" cy="34" r="19" fill="#f5a33f" stroke="${INK}" stroke-width="2"/>
    <path d="M26.5 16.5 24.8 23M32 15.5v7.5M37.5 16.5l1.7 6.5" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
    <path d="m15.5 31-4.5-2.5M16 37.5l-5 1M48.5 31l4.5-2.5M48 37.5l5 1" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
    ${eye(25, 32)}
    ${eye(39, 32)}
    <ellipse cx="26.5" cy="41" rx="6.2" ry="4.8" fill="#fff4e4"/>
    <ellipse cx="37.5" cy="41" rx="6.2" ry="4.8" fill="#fff4e4"/>
    <ellipse cx="32" cy="40.5" rx="3.2" ry="2.4" fill="#ffd9b0"/>
    <path d="M30 37.9h4L32 40.3Z" fill="#8c4a2f" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M32 40.3v1.3m0 0c-1.1 1.6-2.9 1.6-3.8.3m3.8-.3c1.1 1.6 2.9 1.6 3.8.3" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>
    <path d="m18.5 42-4.5 1M18.5 39l-4.5-1M45.5 42l4.5 1M45.5 39l4.5-1" stroke="${INK}" stroke-width="1.3" stroke-linecap="round"/>
  `),

  whale: wrap(`
    ${ground}
    <path d="M32 16c-2.8-.2-4-3.5-4-6.2 2.4.3 4.4 1.9 5.2 4.2 1.2-1.3 2.8-1.9 4.4-1.7-.2 2.4-1.9 4.3-4.3 4.8" fill="#8fd8ff" stroke="#4d9edb" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M9 37c0-10 10-18 23-18s23 8 23 18-9 15-23 15S9 47 9 37Z" fill="#56b6e8" stroke="${INK}" stroke-width="2"/>
    <path d="M13 41.5c5.5 6 13.5 8 19.5 8s14-2 18-7.5c-4.2 2.2-9.7 3.2-18 3.2-9.6 0-16-1.4-19.5-3.7Z" fill="#eefaff"/>
    <path d="M17 29c-1.6 2.8-1.7 6 0 8.5" fill="none" stroke="#8fd8ff" stroke-width="2.2" stroke-linecap="round"/>
    ${eye(22.5, 32, 2.8)}
    <path d="M29 40c2.5 2 6 2 8.5.4" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
    <circle cx="50" cy="24" r="1.8" fill="#c9f1ff" opacity=".8"/>
    <circle cx="55" cy="20" r="1.1" fill="#c9f1ff" opacity=".6"/>
    <path d="M14 12l2 4-4 .5Z" fill="#ffd166" opacity=".9"/>
    <circle cx="17" cy="9" r="1.8" fill="#ffd166" opacity=".6"/>
  `),

  sloth: wrap(`
    ${ground}
    <circle cx="32" cy="34" r="19" fill="#bccd92" stroke="${INK}" stroke-width="2"/>
    <path d="M29 16c-1.5-4.5 1.5-7 5-4.5" fill="none" stroke="#8e9f63" stroke-width="4" stroke-linecap="round"/>
    <ellipse cx="24" cy="32" rx="6.8" ry="5.4" fill="#7d6a3a" opacity=".6"/>
    <ellipse cx="40" cy="32" rx="6.8" ry="5.4" fill="#7d6a3a" opacity=".6"/>
    <path d="M20.5 32.5c2.2-2.2 5.2-2.2 7 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
    <path d="M36.5 32.5c2.2-2.2 5.2-2.2 7 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
    <ellipse cx="32" cy="39.5" rx="4.2" ry="3.2" fill="#6b5a34"/>
    <ellipse cx="30.9" cy="38.5" rx="1.3" ry=".9" fill="#9f8c60"/>
    <path d="M32 42.5v1.2m0 0c-1.3 1.7-3.2 1.6-4.1.2m4.1-.2c1.3 1.7 3.2 1.6 4.1.2" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>
    ${blush(18.5, 40)}
    ${blush(45.5, 40)}
    <path d="M45 17c4.5-3 8 0 6 4.2-2.2 2.2-5.5.7-6-4.2Z" fill="#86b84e" stroke="#5e8a35" stroke-width="1.5" stroke-linejoin="round"/>
  `),

  crab: wrap(`
    ${ground}
    <path d="M17 29c-5-5.5-11.5-4.5-13.5.8 4 .8 6.2 3.8 5.5 8 5.2.2 9.5-2.8 10.8-7.2Z" fill="#ef5560" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M47 29c5-5.5 11.5-4.5 13.5.8-4 .8-6.2 3.8-5.5 8-5.2.2-9.5-2.8-10.8-7.2Z" fill="#ef5560" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M10.5 34.5c2.2-1.6 4.8-1.2 6.2.6M53.5 34.5c-2.2-1.6-4.8-1.2-6.2.6" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M24 24v-7M40 24v-7" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
    <circle cx="23.8" cy="14" r="4.4" fill="#fff" stroke="${INK}" stroke-width="1.8"/>
    <circle cx="40.2" cy="14" r="4.4" fill="#fff" stroke="${INK}" stroke-width="1.8"/>
    ${eye(24.3, 14.3, 2.1)}
    ${eye(39.7, 14.3, 2.1)}
    <ellipse cx="32" cy="36" rx="18" ry="14.5" fill="#f2606b" stroke="${INK}" stroke-width="2"/>
    <path d="M23 42c2.5 4 15.5 4 18 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
    ${blush(17.5, 39)}
    ${blush(46.5, 39)}
    <path d="M15 49c-2.5 2.5-2.5 5 0 5M22 51c-1.5 2.5-.5 4.5 1.5 4.5M42 51c1.5 2.5.5 4.5-1.5 4.5M49 49c2.5 2.5 2.5 5 0 5" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
  `),

  turtle: wrap(`
    ${ground}
    <path d="M13.5 34c0-10.5 8-18 18.5-18s18.5 7.5 18.5 18Z" fill="#4c9e5f" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M22 23.5 27 30l-6 5M42 23.5 37 30l6 5M32 17v9" fill="none" stroke="#2f7a45" stroke-width="1.8" stroke-linejoin="round"/>
    <circle cx="32" cy="37" r="15.5" fill="#8fd07a" stroke="${INK}" stroke-width="2"/>
    ${eye(25.5, 34.5)}
    ${eye(38.5, 34.5)}
    <path d="M28.5 41.5h7L32 44.5Z" fill="#5fae5c" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>
    ${smile(32, 43.2, 6, 2.2)}
    <circle cx="18" cy="41" r="1.3" fill="#5fae5c"/>
    <circle cx="46" cy="41" r="1.3" fill="#5fae5c"/>
    ${blush(20, 39)}
    ${blush(44, 39)}
  `)
};

export const AVATARS = [
  { id: 'cat', name: 'Mochi', g: 'linear-gradient(145deg,#ffd166,#ff8a3d)' },
  { id: 'dog', name: 'Biscuit', g: 'linear-gradient(145deg,#ffc38b,#ff7a59)' },
  { id: 'fox', name: 'Foxy', g: 'linear-gradient(145deg,#ff9d5c,#ff4d5e)' },
  { id: 'frog', name: 'Hopps', g: 'linear-gradient(145deg,#c8f560,#2bd9a8)' },
  { id: 'panda', name: 'Bamboo', g: 'linear-gradient(145deg,#dfe7ff,#8fa2ff)' },
  { id: 'penguin', name: 'Pingu', g: 'linear-gradient(145deg,#9be7ff,#4d8bff)' },
  { id: 'koala', name: 'Euca', g: 'linear-gradient(145deg,#d6e2ef,#8a9bb0)' },
  { id: 'lion', name: 'Mane', g: 'linear-gradient(145deg,#ffe066,#ff9f1c)' },
  { id: 'bear', name: 'Grizzly', g: 'linear-gradient(145deg,#e0b083,#9a6b43)' },
  { id: 'dino', name: 'Rex', g: 'linear-gradient(145deg,#c8f560,#3fa34d)' },
  { id: 'unicorn', name: 'Mystic', g: 'linear-gradient(145deg,#ffd1fa,#ff77d4)' },
  { id: 'octopus', name: 'Inky', g: 'linear-gradient(145deg,#d8b4fe,#8b5cf6)' },
  { id: 'shark', name: 'Finn', g: 'linear-gradient(145deg,#7dd3fc,#2563eb)' },
  { id: 'bee', name: 'Buzz', g: 'linear-gradient(145deg,#ffe066,#f59e0b)' },
  { id: 'chicken', name: 'Nugget', g: 'linear-gradient(145deg,#ffd6a5,#ff8c42)' },
  { id: 'owl', name: 'Hoot', g: 'linear-gradient(145deg,#c4b5fd,#7c3aed)' },
  { id: 'robot', name: 'Bolt', g: 'linear-gradient(145deg,#a5f3fc,#22d3ee)' },
  { id: 'ghost', name: 'Boo', g: 'linear-gradient(145deg,#e0e7ff,#818cf8)' },
  { id: 'alien', name: 'Zorp', g: 'linear-gradient(145deg,#bbf7d0,#22c55e)' },
  { id: 'monkey', name: 'Coco', g: 'linear-gradient(145deg,#fcd34d,#d97706)' },
  { id: 'lizard', name: 'Lizzy', g: 'linear-gradient(145deg,#bef264,#16a34a)' },
  { id: 'hamster', name: 'Nibbles', g: 'linear-gradient(145deg,#fde68a,#fb923c)' },
  { id: 'rabbit', name: 'Clover', g: 'linear-gradient(145deg,#fbcfe8,#f472b6)' },
  { id: 'tiger', name: 'Stripes', g: 'linear-gradient(145deg,#fbbf24,#ea580c)' },
  { id: 'whale', name: 'Splash', g: 'linear-gradient(145deg,#bae6fd,#0284c7)' },
  { id: 'sloth', name: 'Chill', g: 'linear-gradient(145deg,#d9f99d,#65a30d)' },
  { id: 'crab', name: 'Snappy', g: 'linear-gradient(145deg,#fda4af,#e11d48)' },
  { id: 'turtle', name: 'Shellby', g: 'linear-gradient(145deg,#a7f3d0,#059669)' }
].map((avatar) => ({ ...avatar, art: art[avatar.id] }));

export const AVATAR_IDS = AVATARS.map((a) => a.id);

export function getAvatar(id) {
  return AVATARS.find((a) => a.id === id) || AVATARS[0];
}
