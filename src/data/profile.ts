import type { Profile, ResearchArea } from './types';

export const profile: Profile = {
  name: 'Apar Pokhrel',
  roles: [
    'Computer Vision Engineer',
    'Neuromorphic Vision Researcher',
    'Robotics & Embodied AI',
    'Software Engineer',
  ],
  tagline:
    'I teach machines to see: from event cameras that fire in microseconds to detectors running on Jetson, and the robots that act on what they perceive.',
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
    id: 'foundation',
    title: 'Vision & Foundation Models',
    blurb:
      'Learning visual representations from images, video and multimodal data with ViTs, vision-language models and self-supervised objectives.',
    tags: ['ViT', 'VLM', 'Self-supervised', 'Multimodal'],
  },
  {
    id: 'neuromorphic',
    title: 'Neuromorphic Vision',
    blurb:
      'Event-based cameras for high-speed, high-dynamic-range perception: self-supervised representation learning, temporal modeling, and fusing event streams with RGB.',
    tags: ['Event cameras', 'Temporal modeling', 'Event + RGB fusion'],
  },
  {
    id: 'embodied',
    title: 'Embodied AI & Robotics',
    blurb:
      'Perception for autonomous robots and UAVs, from real-time deployment on NVIDIA Jetson to Vision-Language-Action models.',
    tags: ['Jetson', 'UAV', 'VLA', 'Real-time'],
  },
];
