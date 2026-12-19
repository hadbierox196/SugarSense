import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Sugar Sense',
    short_name: 'Sugar Sense',
    description: 'Diabetes companion: glucose, medicines, food and health check-in questionnaires.',
    start_url: '/',
    display: 'standalone',
    background_color: '#FAF1EC',
    theme_color: '#FAF1EC',
    icons: [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }],
  };
}
