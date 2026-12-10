import type { Award, Course, SkillGroup } from './types';

export const skills: SkillGroup[] = [
  { group: 'Vision & ML', items: ['PyTorch', 'NumPy', 'Pandas', 'scikit-learn', 'NLTK'] },
  { group: 'Languages', items: ['Python', 'C/C++', 'Java', 'JavaScript', 'SQL'] },
  { group: 'Web & APIs', items: ['ReactJS', 'NodeJS', 'ExpressJS', 'FastAPI', 'OpenAPI', 'REST', 'TailwindCSS'] },
  { group: 'Data', items: ['PostgreSQL', 'MySQL', 'Oracle', 'MongoDB', 'Neo4j', 'Elasticsearch'] },
  { group: 'Cloud & Tools', items: ['AWS', 'GCP', 'Git', 'GitLab CI/CD', 'Jupyter', 'Postman', 'Jest'] },
];

export const awards: Award[] = [
  {
    title: 'Graduate Teaching Assistantship',
    org: 'CSE, UT Arlington',
    date: '2024',
    note: '$15,000 / year',
  },
  { title: "Dean's Scholarship", org: 'CSE, UT Arlington', date: '2024' },
  {
    title: 'Maverick Academic Scholarship',
    org: 'CSE, UT Arlington',
    date: '2022',
    note: '$24,000 / year for four years',
  },
];

export const teaching: Course[] = [
  { name: 'CSE 1325 · Object-Oriented Programming', where: 'UT Arlington', note: 'Java / C++ · TA' },
  { name: 'CSE 3320 · Operating Systems', where: 'UT Arlington', note: 'TA' },
  { name: 'bugHouse Tutoring', where: 'UT Arlington', note: 'Lower and upper-level CSE courses' },
  { name: 'Drone Design', where: 'Upward Bound', note: 'Aerodynamics, control, electronics' },
  { name: 'Applied Calculus', where: 'Upward Bound', note: 'Limits, derivatives, integration' },
  { name: 'Bioinformatics', where: 'Upward Bound', note: 'Genomics, protein structures, medical image segmentation' },
];
