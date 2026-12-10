import type { Publication } from './types';

export const publications: Publication[] = [
  {
    title: 'Recurrent Event Aggregation for Motion-Driven RGB Video Frame Interpolation',
    authors: ['Tahsin Mostafiz', 'Apar Pokhrel', 'Pritam Karmokar', 'William Beksi', 'Diego Patiño'],
    venue: 'WACV',
    year: '2027',
    status: 'revision',
    highlight: 'Event cameras × video frame interpolation',
    links: [],
  },
  {
    title:
      'Ground-Based Detection of Feral Hogs Using Embedded Computer Vision for Selective Identification and Population Control',
    authors: ['Aditi Hande', 'Atharva Garud', 'Apar Pokhrel', 'Nick Gans', 'Suhas Chelian'],
    venue: 'ICAAA',
    year: '2027',
    status: 'accepted',
    highlight: 'Embedded CV for the field',
    links: [],
  },
  {
    title: 'Optimizing YOLOv8 for Parking Space Detection: Comparative Analysis of Custom Backbone Architectures',
    authors: ['Apar Pokhrel', 'Gia Dao'],
    venue: 'arXiv',
    year: '2025',
    status: 'preprint',
    highlight: '98.6% mAP@0.5:0.95',
    links: [
      { label: 'arXiv', href: 'https://arxiv.org/abs/2505.17364' },
      { label: 'Code', href: 'https://github.com/pokhrelapar/yolov8-pklot' },
      { label: 'Project', href: 'https://pokhrelapar.github.io/yolov8-pklot/' },
    ],
  },
];
