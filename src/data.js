// All invitation content lives here — edit this file to change text, images, or dates.

export const MEDIA = {
  envelopeCover: '/media/envelope-cover.jpg',
  envelopeOpen: '/media/envelope-open.mp4',
  curtainReveal: '/media/curtain-reveal.mp4',
  welcome: '/media/welcome.jpeg',
  familyInvitation: '/media/family-invitation-v3.png',
  countdown: '/media/countdown.jpeg',
  music: '/media/wedding-music.mp3',
};

// Countdown target: the wedding ceremony (IST)
export const WEDDING_DATE = new Date('2026-12-18T18:30:00+05:30').getTime();

export const SCRATCH_CELLS = [
  { value: '18', label: 'Scratch to reveal day' },
  { value: 'DEC', label: 'Scratch to reveal month' },
  { value: '2026', label: 'Scratch to reveal year' },
];

export const MAP_URL =
  'https://www.google.com/maps/search/?api=1&query=Shri+Ram+International%2C+Near+Panch+Batti+Circle%2C+Residency+Road%2C+Jodhpur%2C+Rajasthan';

export const EVENTS = [
  { src: '/media/fiesta-updated.png', alt: 'Fiesta of Festivities — Thursday, 17th Dec. 2026, 10:00 A.M.' },
  { src: '/media/rhythm-updated.png', alt: 'Rhythm of Love — Thursday, 17th Dec. 2026, 06:00 P.M.' },
  { src: '/media/wedding-day-updated.png', alt: 'Wedding Day — Friday, 18th Dec. 2026, 6:30 P.M. ONWARDS' },
];

export const STORY_PHOTOS = [
  { src: '/media/story-1.webp', alt: 'Ragini and Gaurav together on heritage stone steps' },
  { src: '/media/story-2.webp', alt: 'Ragini and Gaurav holding hands' },
  { src: '/media/story-3.webp', alt: 'Ragini and Gaurav smiling on temple steps' },
  { src: '/media/story-4.webp', alt: 'Ragini and Gaurav close-up portrait' },
  { src: '/media/story-5.webp', alt: 'Ragini and Gaurav evening portrait' },
];
