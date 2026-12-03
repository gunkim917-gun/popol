/** @type {import('tailwindcss').Config} */
globalThis.tailwind = globalThis.tailwind || {};
globalThis.tailwind.config = {
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        'light-primary': '#9B2F00',
        'light-on-primary': '#FFFFFF',
        'light-primary-container': '#C2410C',
        'light-on-primary-container': '#FFECE7',
        'light-secondary': '#006A63',
        'light-on-secondary': '#FFFFFF',
        'light-secondary-container': '#99EFE5',
        'light-on-secondary-container': '#006F67',
        'light-error': '#BA1A1A',
        'light-on-error': '#FFFFFF',
        'light-error-container': '#FFDAD6',
        'light-on-error-container': '#93000A',
        'light-background': '#FFF8F6',
        'light-on-background': '#261814',
        'light-surface': '#FFF8F6',
        'light-surface-dim': '#EED5CD',
        'light-surface-bright': '#FFF8F6',
        'light-surface-container-lowest': '#FFFFFF',
        'light-surface-container-low': '#FFF1ED',
        'light-surface-container': '#FFE9E3',
        'light-surface-container-high': '#FCE3DB',
        'light-surface-container-highest': '#F7DDD6',
        'light-on-surface': '#261814',
        'light-surface-variant': '#FFDBD0',
        'light-on-surface-variant': '#59413A',
        'light-outline': '#8D7168',
        'light-outline-variant': '#E1BFB5',
        'light-inverse-surface': '#3C2D28',
        'light-inverse-on-surface': '#FFEDE8'
      },
      borderRadius: {
        sm: '6px',
        DEFAULT: '8px',
        md: '12px',
        lg: '16px',
        full: '9999px'
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        headline: ['"Noto Sans KR"', 'sans-serif'],
        title: ['"Noto Sans KR"', 'sans-serif'],
        body: ['"Noto Sans KR"', 'sans-serif'],
        label: ['"Noto Sans KR"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace']
      },
      fontSize: {
        'display-lg': ['48px', { lineHeight: '56px', letterSpacing: '-0.5px', fontWeight: '700' }],
        'display-lg-mobile': ['32px', { lineHeight: '40px', letterSpacing: '-0.25px', fontWeight: '700' }],
        'headline-lg': ['36px', { lineHeight: '44px', letterSpacing: '-0.25px', fontWeight: '700' }],
        'headline-lg-mobile': ['28px', { lineHeight: '36px', letterSpacing: '-0.25px', fontWeight: '700' }],
        'headline-md': ['24px', { lineHeight: '32px', letterSpacing: '0px', fontWeight: '700' }],
        'title-lg': ['20px', { lineHeight: '28px', letterSpacing: '0px', fontWeight: '600' }],
        'title-md': ['16px', { lineHeight: '24px', letterSpacing: '0px', fontWeight: '600' }],
        'body-lg': ['16px', { lineHeight: '26px', letterSpacing: '0px', fontWeight: '400' }],
        'body-md': ['14px', { lineHeight: '22px', letterSpacing: '0px', fontWeight: '400' }],
        'label-lg': ['14px', { lineHeight: '20px', letterSpacing: '0px', fontWeight: '600' }],
        'label-sm': ['12px', { lineHeight: '16px', letterSpacing: '0px', fontWeight: '500' }],
        'mono-sm': ['12px', { lineHeight: '16px', letterSpacing: '0px', fontWeight: '500' }]
      },
      transitionDuration: {
        'state-change': '120ms',
        'surface-enter': '220ms'
      },
      transitionTimingFunction: {
        'state-change': 'ease-out',
        'surface-enter': 'cubic-bezier(0.2, 0, 0, 1)'
      }
    }
  }
};
