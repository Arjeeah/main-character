/** Collects the tool logos the library offers: src/core/icons.json. The shapes come from Simple Icons (CC0). */
import fs from 'node:fs'
import * as simple from 'simple-icons'

const WANTED = `typescript javascript react vuedotjs nextdotjs nuxt svelte angular astro vite tailwindcss sass html5 css bootstrap jquery threedotjs
nodedotjs bun deno express nestjs laravel php symfony django fastapi flask python ruby rubyonrails go rust springboot kotlin swift dart flutter android apple ios
cplusplus c dotnet elixir scala haskell lua r gnubash postgresql mysql sqlite mongodb redis supabase firebase prisma graphql docker kubernetes terraform ansible
linux ubuntu debian archlinux nginx apache cloudflare vercel netlify googlecloud digitalocean github gitlab git githubactions jenkins figma blender godotengine unity unrealengine
tensorflow pytorch jupyter pandas numpy opencv arduino raspberrypi vim neovim jetbrains intellijidea androidstudio xcode postman jest vitest cypress storybook
wordpress shopify stripe inertia livewire elasticsearch rabbitmq apachekafka grafana prometheus sentry notion linear
x instagram youtube twitch discord telegram whatsapp facebook medium devdotto stackoverflow hashnode mastodon bluesky threads tiktok reddit behance dribbble codepen codeforces leetcode hackerrank kaggle buymeacoffee kofi gmail npm packagist pypi gumroad`.split(/\s+/)
const out: Record<string, { n: string; c: string; d: string }> = {}
const missing: string[] = []
const all = Object.values(simple as unknown as Record<string, { title: string; slug: string; hex: string; path: string }>).filter(i => i?.slug)
for (const slug of WANTED) {
  const icon = all.find(i => i.slug === slug)
  if (icon) out[slug] = { n: icon.title, c: '#' + icon.hex.toLowerCase(), d: icon.path }
  else missing.push(slug)
}
// Plain signs drawn for this library, for things that have no logo or no free one.
Object.assign(out, {
  web: { n: 'Website', c: '#2563eb', d: 'M12 1a11 11 0 100 22 11 11 0 000-22zm7.5 7h-3.2a15 15 0 00-1.6-4.2A9 9 0 0119.500 8zM12 3.200c.9 1.200 1.600 2.900 2 4.800h-4c.4-1.900 1.100-3.600 2-4.800zM3.300 14a9 9 0 010-4h3.500a19 19 0 000 4zm1.200 2h3.200c.4 1.600.9 3 1.600 4.200A9 9 0 014.500 16zm3.200-8H4.500a9 9 0 014.800-4.200A15 15 0 007.700 8zM12 20.800c-.9-1.200-1.600-2.900-2-4.800h4c-.4 1.900-1.100 3.600-2 4.800zm2.400-6.800H9.600a16 16 0 010-4h4.800a16 16 0 010 4zm.3 6.200c.7-1.200 1.200-2.600 1.600-4.200h3.200a9 9 0 01-4.800 4.200zm2.500-6.200a19 19 0 000-4h3.500a9 9 0 010 4z' },
  mail: { n: 'Email', c: '#d93025', d: 'M2.500 4h19A1.500 1.500 0 0123 5.500v13a1.500 1.500 0 01-1.500 1.500h-19A1.500 1.500 0 011 18.500v-13A1.500 1.500 0 012.500 4zm1.200 2.200v.3L12 12.800l8.300-6.300v-.3zM3.200 9v8.800h17.600V9L12 15.600z' },
  linkedin: { n: 'LinkedIn', c: '#0a66c2', d: 'M3 1h18a2 2 0 012 2v18a2 2 0 01-2 2H3a2 2 0 01-2-2V3a2 2 0 012-2zm1.500 8.500v10h3.200v-10zM6.100 4.500a1.850 1.850 0 100 3.700 1.850 1.850 0 000-3.700zM9.800 9.500v10H13v-5.200c0-1.500.6-2.300 1.800-2.300s1.600.9 1.600 2.300v5.200h3.200v-5.900c0-2.900-1.400-4.300-3.700-4.300-1.500 0-2.400.7-2.900 1.500V9.500z' },
  phone: { n: 'Phone', c: '#16a34a', d: 'M6.600 1.500l3 5.200-2 2.200c1 2.600 4.900 6.500 7.500 7.500l2.200-2 5.200 3c-.3 3-2.300 5.100-5.200 5.100C9.600 22.500 1.500 14.400 1.500 6.700c0-2.900 2.100-4.900 5.100-5.200z' },
  heart: { n: 'Support', c: '#e11d48', d: 'M12 21.500C4 15.800 1 11.800 1 7.800 1 4.500 3.500 2.200 6.500 2.200c2.200 0 4.200 1.200 5.500 3.300 1.300-2.100 3.300-3.300 5.500-3.300 3 0 5.500 2.300 5.500 5.600 0 4-3 8-11 13.700z' },
  code: { n: 'Code', c: '#334155', d: 'M8.300 5.300L1.500 12l6.800 6.700 1.900-1.900L5.400 12l4.800-4.800zm7.400 0l-1.900 1.900 4.800 4.800-4.800 4.800 1.900 1.900 6.800-6.700z' },
  star: { n: 'Star', c: '#f59e0b', d: 'M12 1.500l3.200 7 7.600.8-5.700 5.100 1.600 7.500L12 18.100l-6.700 3.800 1.600-7.500L1.200 9.300l7.600-.8z' },
  app: { n: 'App', c: '#7c3aed', d: 'M7 1h10a2.500 2.500 0 012.500 2.500v17A2.500 2.500 0 0117 23H7a2.500 2.500 0 01-2.500-2.500v-17A2.500 2.500 0 017 1zm.2 3.500v13h9.600v-13zM12 19a1.300 1.300 0 100 2.600 1.300 1.300 0 000-2.600z' },
  book: { n: 'Blog', c: '#b45309', d: 'M3 2.500c3.300 0 6.600.5 9 2.300 2.400-1.800 5.700-2.300 9-2.300v16.800c-3.300 0-6.600.4-9 2.200-2.400-1.800-5.700-2.200-9-2.200zm2.500 2.600v11.800c2.100.1 4 .4 5.300 1V6.900C9.400 5.900 7.600 5.300 5.500 5.100zm13 0c-2.100.2-3.900.8-5.300 1.800v11c1.300-.6 3.200-.9 5.300-1z' },
})
for (const k of Object.keys(out)) out[k].d = out[k].d.replace(/(\.\d*?)0+(?=\D|$)/g, '$1').replace(/\.(?=\D|$)/g, '')
fs.writeFileSync('src/core/icons.json', JSON.stringify(out))
console.log(Object.keys(out).length, 'icons', (fs.statSync('src/core/icons.json').size / 1024).toFixed(0) + ' KB', missing.length ? 'missing: ' + missing.join(' ') : '')
