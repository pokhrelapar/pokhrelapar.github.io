import type { Profile, ResearchArea } from './types';

export const profile: Profile = {
  name: 'Apar Pokhrel',
  roles: [
    'Computer Vision Engineer',
    'Neuromorphic Vision Researcher',
    'Robotics & Embodied AI',
  ],
  tagline:
    'My research sits at the intersection of computer vision, robotics, and neuromorphic computing, with a focus on developing efficient, generalizable visual intelligence that bridges perception, representation learning, and physical interaction.',
  affiliation: 'Research Engineer · UT Arlington Research Institute (UTARI)',
  advisor: 'PRIMaL Lab · Advisor: Dr. Diego Patiño',
  email: 'apar.pokhrel@mavs.uta.edu',
  cv: `${import.meta.env.BASE_URL}assets/pdf/cv.pdf`,
  links: [
    { label: 'GitHub', href: 'https://github.com/pokhrelapar' },
    { label: 'Scholar', href: 'https://scholar.google.com/citations?user=FdmrIZoAAAAJ' },
    { label: 'LinkedIn', href: 'https://linkedin.com/in/aparpokhrel' },
    { label: 'ORCID', href: 'https://orcid.org/0009-0009-7425-1818' },
  ],
};

export const researchAreas: ResearchArea[] = [
  {
    id: 'neuromorphic',
    title: 'Neuromorphic Vision',
    blurb:
      'Event-based perception with microsecond latency, high dynamic range, and low power.',
    tags: ['Event cameras', 'Temporal modeling', 'Event + RGB fusion'],
  },
  {
    id: 'foundation',
    title: 'SSL & Vision Foundation Models',
    blurb:
      'Learning visual representations from unlabeled data across events, images, and video, and advancing their generalization through VFMs.',
    tags: ['SSL', 'ViT', 'VLM', 'Multimodal'],
  },
  {
    id: 'embodied',
    title: 'Embodied AI & Robotics',
    blurb:
      'Visual perception, real-time autonomy, and vision-language-action models for intelligent physical interaction.',
    tags: ['Jetson', 'UAV', 'VLA', 'Real-time'],
  },
];
