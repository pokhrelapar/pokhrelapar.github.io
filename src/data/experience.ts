import type { Role } from './types';

/**
 * Chronological, newest first.
 * TODO(Apar): add `highlights` (bullet points) to the SAE and UTARI roles.
 * They render automatically as soon as the arrays are non-empty.
 */
export const roles: Role[] = [
  {
    org: 'UT Arlington Research Institute · Automation & Intelligent Systems',
    title: 'Research Engineer',
    start: 'May 2026',
    end: 'Present',
    location: 'Arlington, Texas',
    kind: 'research',
    featured: true,
    summary: 'Computer vision and autonomous systems research.',
    stack: ['Computer Vision', 'Autonomous Systems', 'Jetson'],
  },
  {
    org: 'PRIMaL Lab · Perception, Robot Intelligence & Machine Learning',
    title: 'Research Assistant',
    start: 'May 2025',
    end: 'May 2026',
    location: 'Arlington, Texas',
    kind: 'research',
    featured: true,
    summary:
      'Neuromorphic vision and ML under Dr. Diego Patiño, including event-based video frame interpolation (under revision).',
    stack: ['PyTorch', 'Event cameras', 'Video', 'Self-supervised'],
  },
  {
    org: 'GitLab',
    title: 'AI Corps Fellow',
    start: 'Jan 2026',
    end: 'May 2026',
    location: 'Remote',
    kind: 'swe',
    featured: true,
    stack: ['Ruby on Rails', 'Vue', 'PostgreSQL', 'Redis', 'Elasticsearch'],
  },
  {
    org: 'SAE International',
    title: 'Software Engineer',
    start: 'Sep 2022',
    end: 'Feb 2024',
    location: 'Warrendale, Pennsylvania',
    kind: 'swe',
    stack: ['Java', 'Spring', 'JavaScript', 'Oracle', 'PostgreSQL', 'AWS'],
  },
  {
    org: 'Upward Bound Math & Science Center',
    title: 'Instructor · Drone Design, Bioinformatics & Applied Calculus',
    start: 'May 2025',
    end: 'Jul 2025',
    kind: 'teaching',
    summary:
      'Taught aerodynamics, control systems and electronics, plus genomic analysis, protein structure and medical image segmentation, and applied calculus.',
  },
  {
    org: 'UT Arlington · CSE Department',
    title: 'Graduate Teaching Assistant · Object-Oriented Programming & Operating Systems',
    start: 'Aug 2024',
    end: 'Present',
    location: 'Arlington, Texas',
    kind: 'teaching',
    summary: 'CSE 1325 (Java/C++) and CSE 3320 (Operating Systems). Awarded a Graduate Teaching Assistantship.',
  },
  {
    org: 'UT Arlington · IEEE Robotics',
    title: 'Student Developer',
    start: 'Aug 2021',
    end: 'May 2022',
    location: 'Arlington, Texas',
    kind: 'research',
    summary: 'Built "The Drowning Robot", an underwater ROV for the 2022 IEEE Robotics Competition.',
    stack: ['ROV', 'Embedded', 'Controls'],
  },
];

export const education = [
  {
    degree: 'M.S. Computer Science',
    school: 'The University of Texas at Arlington',
    note: 'Thesis in progress',
  },
  {
    degree: 'B.S. Computer Science',
    school: 'The University of Texas at Arlington',
    note: 'Magna Cum Laude',
  },
];
