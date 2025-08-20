import type { Framework } from './types.js';

export const Frameworks: Framework[] = [
    {
      name: "Next",
      detectors: {
        every: [{ matchPackage: "next" }],
      },
      info: {
        Framework: "next",
        OutputDir: "out",
        IconPath:
          "qcloud/ui/static/profession_static/6b7f3034-f645-4a42-b7b0-7f462c875e0c.svg",
      },
    },
    {
      name: "Gatsby",
      detectors: {
        every: [
          {
            matchPackage: "gatsby",
          },
        ],
      },
      info: {
        Framework: "gatsby",
        OutputDir: "public",
        IconPath:
          "qcloud/ui/static/profession_static/8803d042-032e-428d-bdf1-877685f55f69.svg",
      },
    },
    {
      name: "Remix",
      detectors: {
        some: [
          {
            matchPackage: "@remix-run/dev",
          },
          {
            path: "remix.config.js",
          },
          {
            path: "remix.config.mjs",
          },
        ],
      },
      info: {
        Framework: "remix",
        OutputDir: "build/client",
        IconPath:
          "qcloud/ui/static/profession_static/654f839d-6c7b-48c8-b508-052cc8c08036.svg",
      },
    },
    {
      name: "React Router",
      detectors: {
        some: [
          {
            path: "vite.config.js",
            matchContent: "@react-router/dev/vite",
          },
          {
            path: "vite.config.ts",
            matchContent: "@react-router/dev/vite",
          },
          {
            path: "react-router.config.js",
          },
          {
            path: "react-router.config.ts",
          },
        ],
      },
      info: {
        Framework: "react router",
        OutputDir: "build/client",
        IconPath:
          "qcloud/ui/static/profession_static/1b2d6ea2-9b43-409d-bc38-7d137fc06d7a.svg",
      },
    },
    {
      name: "Astro",
      detectors: {
        every: [
          {
            matchPackage: "astro",
          },
        ],
      },
      info: {
        Framework: "astro",
        OutputDir: "dist",
        IconPath:
          "qcloud/ui/static/profession_static/ca12f111-0d36-4a39-afc5-f16849da7871.svg",
      },
    },
    {
      name: "Hexo",
      detectors: {
        every: [
          {
            matchPackage: "hexo",
          },
        ],
      },
      info: {
        Framework: "hexo",
        OutputDir: "public",
        IconPath:
          "qcloud/ui/static/profession_static/b6751772-a56d-4165-ac68-4e2a9e534d97.svg",
      },
    },
    {
      name: "Eleventy",
      detectors: {
        every: [
          {
            matchPackage: "@11ty/eleventy",
          },
        ],
      },
      info: {
        Framework: "eleventy",
        OutputDir: "_site",
        IconPath:
          "qcloud/ui/static/profession_static/447118a9-aa20-4879-b7a6-36612b961e8d.svg",
      },
    },
    {
      name: "Docusaurus",
      detectors: {
        some: [
          {
            matchPackage: "docusaurus",
          },
          {
            matchPackage: "@docusaurus/core",
          },
        ],
      },
      info: {
        Framework: "docusaurus",
        OutputDir: "build",
        IconPath:
          "qcloud/ui/static/profession_static/1d052730-bbd7-4dc3-ba4a-6107cfa1eab8.svg",
      },
    },
    {
      name: "Solid",
      detectors: {
        some: [
          {
            matchPackage: "solid-js",
          },
        ],
      },
      info: {
        Framework: "solid",
        OutputDir: "dist",
        IconPath:
          "qcloud/ui/static/profession_static/ae844534-5591-4455-bf4b-ee8687367a8a.svg",
      },
    },
    {
      name: "Vue",
      detectors: {
        every: [
          {
            matchPackage: "@vue/cli-service",
          },
        ],
      },
      info: {
        Framework: "vue",
        OutputDir: "dist",
        IconPath:
          "qcloud/ui/static/profession_static/8ba73416-3740-44b4-8bb5-212d09a2953e.svg",
      },
    },
    {
      name: "Angular",
      detectors: {
        every: [
          {
            matchPackage: "@angular/cli",
          },
        ],
      },
      info: {
        Framework: "angular",
        OutputDir: "dist/angular/browser",
        IconPath:
          "qcloud/ui/static/profession_static/7b515046-378d-48b5-aca8-1277e7cb5255.svg",
      },
    },
    {
      name: "Svelte",
      detectors: {
        every: [
          {
            matchPackage: "@sveltejs/kit",
          },
        ],
      },
      info: {
        Framework: "svelte",
        OutputDir: "build",
        IconPath:
          "qcloud/ui/static/profession_static/de27e697-b64d-46d5-918c-5c742f63731e.svg",
      },
    },
    {
      name: "React",
      detectors: {
        some: [
          {
            matchPackage: "react-scripts",
          },
          {
            matchPackage: "react-dev-utils",
          },
        ],
      },
      info: {
        Framework: "react",
        OutputDir: "build",
        IconPath:
          "qcloud/ui/static/profession_static/c5271b8c-2c52-4865-89e6-6c0bf59314ad.svg",
      },
    },
    {
      name: "Nuxt",
      detectors: {
        some: [
          {
            matchPackage: "nuxt",
          },
          {
            matchPackage: "nuxt3",
          },
          {
            matchPackage: "nuxt-edge",
          },
        ],
      },
      info: {
        Framework: "nuxt",
        OutputDir: "dist",
        IconPath:
          "qcloud/ui/static/profession_static/f9c74e16-df30-47c3-87a7-01f4a04dbdbd.svg",
      },
    },
    {
      name: "Qwik",
      detectors: {
        every: [
          {
            matchPackage: "@builder.io/qwik",
          },
        ],
      },
      info: {
        Framework: "qwik",
        OutputDir: "dist",
        IconPath:
          "qcloud/ui/static/profession_static/7cd2ac30-ccf4-4d91-a12c-58f9a591016e.svg",
      },
    },
    {
      name: "Hono",
      detectors: {
        every: [
          {
            matchPackage: "hono",
          },
        ],
      },
      info: {
        Framework: "hono",
        OutputDir: "public",
        IconPath:
          "qcloud/ui/static/profession_static/6dc774fe-5521-4fa2-9f93-66d2dc735df7.svg",
      },
    },
    {
      name: "VitePress",
      detectors: {
        every: [
          {
            matchPackage: "vitepress",
          },
        ],
      },
      info: {
        Framework: "vitepress",
        OutputDir: "dist",
      },
    },
    {
      name: "Vite",
      detectors: {
        every: [
          {
            matchPackage: "vite",
          },
        ],
      },
      info: {
        Framework: "vite",
        OutputDir: "dist",
        IconPath:
          "qcloud/ui/static/profession_static/ff019b2f-655e-4ef2-8b33-23fe9bc1d761.svg",
      },
    },
    {
      name: "Other",
      detectors: {},
      info: {
        Framework: "other",
        OutputDir: "",
        IconPath:
          "qcloud/ui/static/static_source_business/8264e769-f1d4-45aa-8cac-004ad351837c.svg",
      },
    },
  ];
