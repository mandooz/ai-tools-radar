/**
 * Centralized Affiliate & Cloud Deploy Configuration.
 * Paste your PartnerStack / Impact / Cloud VPS affiliate URLs below and set enabled: true.
 */
export const AFFILIATES_CONFIG = {
  cloudProviders: {
    hostingerVps: {
      enabled: false,
      name: 'Hostinger VPS',
      tagline: 'Deploy Docker AI stacks starting under $5/mo',
      url: '', // e.g. "https://www.hostinger.com/vps-hosting?REFERRALCODE=..."
    },
    digitalOcean: {
      enabled: false,
      name: 'DigitalOcean',
      tagline: '1-Click Cloud Droplets with $200 free starter credit',
      url: '', // e.g. "https://m.do.co/c/..."
    },
    runPod: {
      enabled: false,
      name: 'RunPod Cloud GPU',
      tagline: 'On-demand GPUs for ComfyUI, LLMs & local inference',
      url: '', // e.g. "https://runpod.io?ref=..."
    },
  },
  // Map specific tool slugs to your direct affiliate links (e.g. "n8n": "https://n8n.partnerlinks.io/...")
  toolOverrides: {} as Record<string, string>,
} as const;

export function resolveToolUrl(slug: string, fallbackUrl: string): string {
  const override = AFFILIATES_CONFIG.toolOverrides[slug];
  return override && override.startsWith('http') ? override : fallbackUrl;
}
