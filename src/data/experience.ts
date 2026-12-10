import type { Role } from './types';

/**
 * Chronological, newest first.
 * TODO(Apar): add `highlights` (bullet points) to the SAE and UTARI roles.
 * They render automatically as soon as the arrays are non-empty.
 */
export const roles: Role[] = [
  {
    org: 'UT Arlington Research Institute (UTARI)',
    title: 'Research Engineer',
    start: '2025',
    end: 'Present',
    kind: 'research',
    summary: 'Computer vision and autonomous systems research.',
    stack: ['Computer Vision', 'Autonomous Systems', 'Jetson'],
  },
  {
    org: 'PRIMaL Lab · UT Arlington',
    title: 'Graduate Research Assistant',
    start: 'May 2025',
    end: 'Present',
    kind: 'research',
    summary:
      'Neuromorphic vision and ML under Dr. Diego Patiño, including event-based video frame interpolation (WACV 2027).',
    stack: ['PyTorch', 'Event cameras', 'Video', 'Self-supervised'],
  },
  {
    org: 'Upward Bound Math & Science Center',
    title: 'Instructor · Drone Design & Bioinformatics',
    start: 'May 2025',
    end: 'Jul 2025',
    kind: 'teaching',
    summary:
      'Taught aerodynamics, control systems and electronics, plus genomic analysis, protein structure and medical image segmentation.',
  },
  {
    org: 'UT Arlington · CSE Department',
    title: 'Graduate Teaching Assistant · Object-Oriented Programming',
    start: 'Aug 2024',
    end: 'Present',
    kind: 'teaching',
    summary: 'CSE 1325 (Java/C++) under Prof. George Rice. Awarded a Graduate Teaching Assistantship.',
  },
  {
    org: 'SAE International',
    title: 'Software Engineer',
    start: 'Sep 2022',
    end: 'Feb 2024',
    kind: 'swe',
    summary: 'Professional software engineering role.',
    highlights: [],
    stack: ['Python', 'JavaScript', 'React', 'Node.js', 'SQL'],
  },
  {
    org: 'UT Arlington · IEEE Robotics',
    title: 'Student Developer',
    start: 'Aug 2021',
    end: 'May 2022',
    kind: 'robotics',
    summary: 'Built "The Drowning Robot", an underwater ROV for the 2022 IEEE Robotics Competition.',
    stack: ['ROV', 'Embedded', 'Controls'],
  },
];

export const education = [
  {
    degree: 'M.S. Computer Science',
    school: 'The University of Texas at Arlington',
    dates: '2024 – 2026',
    note: 'Thesis in progress',
  },
  {
    degree: 'B.S. Computer Science',
    school: 'The University of Texas at Arlington',
    dates: '2018 – 2022',
    note: 'Magna Cum Laude',
  },
];
