/**
 * Profile photos for the demo team.
 *
 * The files live in public/avatars and ship with the app, so no visitor's
 * browser ever asks a third party for a face, and the demo works offline.
 * They are Unsplash photos under the Unsplash License, which allows free use
 * without attribution; see public/avatars/CREDITS.md for the sources.
 *
 * The administrator's photo is the template author's GitHub avatar. Anyone not
 * listed here, including companies and group channels, falls back to an
 * initials avatar. In a real app this map
 * goes away: the photo URL comes with the user record from your API.
 */
export const AVATAR_PHOTOS = {
  'Muhammad Sheharyar Butt': '/avatars/sheharyar-butt.jpg',
  'Emma Wilson': '/avatars/emma-wilson.jpg',
  'Liam Carter': '/avatars/liam-carter.jpg',
  'Olivia Chen': '/avatars/olivia-chen.jpg',
  'Noah Patel': '/avatars/noah-patel.jpg',
  'Ava Martinez': '/avatars/ava-martinez.jpg',
  'William Turner': '/avatars/william-turner.jpg',
  'Sophia Lee': '/avatars/sophia-lee.jpg',
  'James Park': '/avatars/james-park.jpg',
};

/** The photo for a name, or undefined when there is none. */
export const photoFor = (name) => AVATAR_PHOTOS[name];
