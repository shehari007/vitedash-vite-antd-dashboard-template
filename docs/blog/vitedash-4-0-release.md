---
title: 'ViteDash 4.0: I redesigned every page of my React admin template'
description: 'Version 4.0 of my free React 19 and Ant Design 6 admin template redesigns all 28 pages around one design system, puts every page one click away, swaps the AI look for a brand device taken from the logo, and fixes four bugs I only found because I looked again.'
date: '2026-12-22'
author: 'Muhammad Sheharyar Butt'
tags:
  - react
  - vite
  - ant-design
  - design-systems
  - accessibility
  - open-source
slug: 'vitedash-4-0-i-redesigned-every-page-of-my-react-admin-template'
readingTime: '7 min'
image: 'https://raw.githubusercontent.com/shehari007/vitedash-vite-antd-dashboard-template/main/docs/screenshots/dashboard-light.png'
imageAlt: 'The redesigned ViteDash admin dashboard in light mode'
draft: false
---

I maintain [ViteDash](https://github.com/shehari007/vitedash-vite-antd-dashboard-template), a free admin dashboard template built with React 19, Vite 8 and Ant Design 6. Version 3.0 turned its demo pages into working apps: chat sends messages, mail archives, the Kanban board drags. They worked. They also looked like an Ant Design demo with a navy sidebar bolted on, and no two pages agreed on spacing, icons or how a status should look.

So 4.0 is the release where I opened every page again. All 28 of them, in light, dark and Arabic, at four widths, and redesigned the lot.

[Open the live demo](https://vitedash.msyb.dev) · [Source on GitHub](https://github.com/shehari007/vitedash-vite-antd-dashboard-template) · [Changelog](https://github.com/shehari007/vitedash-vite-antd-dashboard-template/blob/main/CHANGELOG.md#400)

![The redesigned ViteDash dashboard in light mode: KPI tiles with sparklines, a revenue chart, and sales by channel](https://raw.githubusercontent.com/shehari007/vitedash-vite-antd-dashboard-template/main/docs/screenshots/dashboard-light.png)

## One design system instead of 28 pages of polish

The tempting way to modernise a template is page by page: nicer cards here, a gradient there. That is how it got inconsistent in the first place. This time I fixed the system and let the pages inherit it.

The whole app is now three surfaces. A canvas the sidebar sits on, a rounded content panel inset into it, and cards on the panel. Each step is a small change in lightness rather than a shadow, so borders do the separating and the page stays quiet. Everything goes through Ant Design's `ConfigProvider` tokens, not CSS overrides: text colour has a slight navy tint, controls are 34px tall, and a card's radius is always the base radius plus four, so the corner radius setting in the customizer still reshapes everything at once.

For colour I stopped writing hex values into pages. A status pill or an icon tile now says what it means, `vd-tone--green` or `vd-tone--amber`, and the theme picks a background and text pair that is readable in light and dark mode. The shared pieces, `StatCard`, `PageHeader`, `EmptyState` and friends, were redesigned once, and every page that uses them changed with them.

## Every page is one click away

In 3.0 the sidebar had groups: Overview, Apps, Management. Each one folded, and only the group you were in was open, so getting from the dashboard to invoices was two clicks and a hunt. Now sections are just headings, and every page is a direct link with its own icon. Only the galleries nobody visits daily, the auth pages and the error pages, still fold.

Chat, Mail and Notifications show unread counts. When the rail collapses to icons the count has nowhere to go, and Ant Design does not render a menu item's trailing slot in that state, so each item with a count gets a class and a small dot on its icon instead.

The sidebar follows the theme now instead of staying navy in light mode, and the [40px axis I wrote about in 2.2](https://msyb.dev/blog/vitedash-2-2-i-halved-my-dashboard-bundle-right-after-doubling-it) survived the redesign: every icon sits on the same 40px axis whether the rail is 256px or 80px wide, so collapsing is clipping, not re-layout. The breadcrumb moved into the header bar, which gives every page about 40px back at the top.

![The Chat app: an Online now row of team photos, group conversations shown as stacked member photos, and a thread with replies and reactions](https://raw.githubusercontent.com/shehari007/vitedash-vite-antd-dashboard-template/main/docs/screenshots/chat.png)

## Getting rid of the AI look

My first draft of the new landing page had a faint engineering grid behind the hero, a soft glow, and a row of rainbow coloured icon tiles. It looked fine. It also looked like every generated landing page on the internet.

I replaced all of it with one brand device taken from the logo. The V in the ViteDash mark is two slanted strokes, so the stage is a flat block in the primary colour with one hard edge at that same angle. No texture, no glow. On the landing page the product screenshot rises out of it, with two real cards floating on top, a revenue tile and a new order notification, which are page markup rather than part of the picture. The same block is the sign in showcase, the profile cover and the social card, and because it reads the primary colour from the theme, it changes when you pick another colour.

The sections are numbered, the feature icons are neutral, and the theming section is a working playground: pick a colour or a corner radius and the whole landing page restyles, and your choice carries into the demo.

![The new ViteDash landing page: a large headline, and the dashboard screenshot rising out of a cobalt block with a slanted edge](https://raw.githubusercontent.com/shehari007/vitedash-vite-antd-dashboard-template/main/docs/screenshots/landing.png)

## Four bugs I only found because I looked again

**Reduce motion broke every dropdown.** Like a lot of projects, ViteDash had the popular snippet that sets `animation-duration` and `transition-duration` to `0.01ms` on every element when the system asks for reduced motion. With that rule active, every menu and popover opened off screen. Ant Design positions a popup during its motion lifecycle, and squeezing that lifecycle to a hundredth of a millisecond left them parked at their starting position, about ten screen widths to the left. Anyone with Reduce Motion turned on in macOS got menus that did nothing. The fix leaves floating popups out of the rule, since antd's own `motion` token already switches their animation off. If you copied that snippet too, open a dropdown with reduced motion on.

**Arabic put the question mark first.** Some copy in the demo is not translated, so in Arabic an English sentence sits in a right to left paragraph, and the bidi algorithm moves its trailing punctuation to the front: "?Forgot your password". The fix is `unicode-bidi: plaintext`, which lets each paragraph take its direction from its own first letter, plus `text-align: match-parent`, which keeps the right to left alignment of the layout around it. My first version applied it to every element and broke flex rows whose items align to `start`, because `plaintext` decides which edge `start` is. It now targets text elements only, inside `:where()` so it has zero specificity.

**Half the team was orange.** Initials avatars take a colour from a hash of the name: `hash * 31 + charCode`, then `% 8`. Modulo 8, 31 is the same as minus one, so the hash barely depended on the name at all, and Emma, Liam, Olivia and Ava all landed on the same orange. It is FNV-1a now.

**Tabular numbers spaced out the hyphens.** I set `font-variant-numeric: tabular-nums` on every table cell so figures line up. In Inter, the tabular hyphen is as wide as a digit, so invoice IDs and file names read "INV - 1001". Numeric cells now opt in with a `vd-num` class instead.

## Real faces, without a third party

Version 3.0 removed an avatar service that sent every visitor's IP address somewhere else, and replaced the photos with initials. They were honest, but a team of coloured circles does not look like a product. 4.0 bundles eight portraits from Unsplash, under the Unsplash License, at 192px and about 10 kB each, in `public/avatars`. `UserAvatar` finds them by name, so every page picked them up without a single page change, and anyone without a photo still gets initials. Group chats now show their members' faces stacked, and an Online now row opens a direct message with one tap. The admin account uses my own GitHub photo.

![The profile page: a cobalt cover with the slanted edge, a photo, stats, a contribution heatmap, and recent activity](https://raw.githubusercontent.com/shehari007/vitedash-vite-antd-dashboard-template/main/docs/screenshots/profile.png)

## Smaller, too

The first load went from 346 kB to 337 kB gzipped. The header used to draw the theme toggle with antd's `Switch` and the shortcut hint with a `Tag`, and the footer used a `Tag` for the version. Both are plain buttons and spans now, so neither component ships before first paint. There are 119 tests, all passing, and lint runs clean with the accessibility rules on.

## Upgrading from 3.0

Three changes may need a minute:

- `PageHeader` no longer renders a breadcrumb, since that moved into the header. Remove its `breadcrumb` prop wherever you pass it.
- The default primary colour is Cobalt. Saved colours are kept, and the old blue is still a preset. To keep it as the default, set `primaryColor: '#1677ff'` in `DEFAULT_THEME`.
- Sidebar entries are direct links now. If you added pages to `navConfig.jsx`, move them from a group into a section and give each one an `Icon`.

## Try it

- **Demo**: [vitedash.msyb.dev](https://vitedash.msyb.dev)
- **Source**: [github.com/shehari007/vitedash-vite-antd-dashboard-template](https://github.com/shehari007/vitedash-vite-antd-dashboard-template)

```bash
npx degit shehari007/vitedash-vite-antd-dashboard-template my-dashboard
cd my-dashboard
npm install
npm run dev
```

It is MIT licensed, so use it for anything. If something looks off on your screen, open an issue with a screenshot. This release is proof that I will go back and look.
