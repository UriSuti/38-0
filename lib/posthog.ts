'use client';

let ph: { capture: (event: string, props?: Record<string, unknown>) => void } | null = null;

export function initPostHog() {
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  if (!key || typeof window === 'undefined') return;
  import('posthog-js').then(({ default: posthog }) => {
    posthog.init(key, {
      api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST ?? 'https://app.posthog.com',
      capture_pageview: true,
    });
    ph = posthog;
  });
}

export function track(event: string, props?: Record<string, unknown>) {
  ph?.capture(event, props);
}
