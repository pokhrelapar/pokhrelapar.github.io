import type { Robot } from './types';

/**
 * The card stats, moves and flavor text are playful (they power the capture game),
 * not benchmarks. `blurb` and `specs` are the factual bits.
 */
export const robots: Robot[] = [
  {
    slug: 'kilua',
    codename: 'Kilua',
    platform: 'AI Worker',
    maker: 'ROBOTIS',
    kind: 'Humanoid',
    blurb: "ROBOTIS' humanoid robot for physical-AI research.",
    specs: ['Humanoid', 'Dual-arm', 'Physical AI'],
    card: {
      hue: 210, hp: 130, rarity: 'holo',
      flavor: 'Two capable arms and one very curious mind. Still learning from every demonstration.',
      moves: [
        { name: 'Dexterous Grasp', cost: 2, dmg: 40, text: 'Picks things up. Gently.' },
        { name: 'Demo Replay', cost: 3, dmg: 90, text: 'Watches a human once, then does it again.' },
      ],
      weakness: 'Low Battery ×2', resistance: 'Gravity −20', retreat: 2,
    },
  },
  {
    slug: 'naruto',
    codename: 'Naruto',
    platform: 'Baxter',
    maker: 'Rethink Robotics',
    kind: 'Dual-arm',
    blurb: "Rethink Robotics' two-armed collaborative research robot with an animated face display.",
    specs: ['2 × 7-DoF arms', 'Face display', 'Research robot'],
    card: {
      hue: 36, hp: 120, rarity: 'rare',
      flavor: 'The face shows its mood. The arms show up for work anyway.',
      moves: [
        { name: 'Dual Handoff', cost: 2, dmg: 50, text: 'Passes an object from one hand to the other.' },
        { name: 'Gentle Push', cost: 3, dmg: 70, text: 'Compliant arms. Very polite about it.' },
      ],
      weakness: 'Legacy Software ×2', resistance: 'Bumps −20', retreat: 3,
    },
  },
  {
    slug: 'asta',
    codename: 'Asta',
    platform: 'CompanionBot',
    maker: 'Ryan',
    kind: 'Companion',
    blurb: 'A friendly companion robot.',
    specs: ['Companion', 'Social robot'],
    card: {
      hue: 330, hp: 70, rarity: 'uncommon',
      flavor: 'Always happy to see you. Has never once complained about the lab hours.',
      moves: [
        { name: 'Friendly Hello', cost: 1, dmg: 10, text: 'Waves. Works every time.' },
        { name: 'Cheer Up', cost: 2, dmg: 30, text: 'Restores your motivation.' },
      ],
      weakness: 'Lonely ×2', resistance: 'Bad Mood −20', retreat: 1,
    },
  },
  {
    slug: 'yuno',
    codename: 'Yuno',
    platform: 'ROSOrin',
    maker: 'Hiwonder',
    kind: 'Mobile',
    blurb: "Hiwonder's ROS-based mobile robot platform.",
    specs: ['ROS', 'Mobile platform'],
    card: {
      hue: 140, hp: 90, rarity: 'common',
      flavor: 'Maps the room, then politely avoids the furniture it just mapped.',
      moves: [
        { name: 'Mapping Run', cost: 2, dmg: 30, text: 'Builds a map as it explores.' },
        { name: 'Nav Dash', cost: 2, dmg: 50, text: 'Goes from A to B without bumping C.' },
      ],
      weakness: 'Stairs ×2', resistance: 'Corridors −20', retreat: 1,
    },
  },
  {
    slug: 'luffy',
    codename: 'Luffy',
    platform: 'Franka R3',
    maker: 'Franka',
    kind: 'Manipulator',
    blurb: "Franka's 7-DoF torque-sensing research arm.",
    specs: ['7-DoF arm', 'Torque sensing', 'Research arm'],
    card: {
      hue: 255, hp: 110, rarity: 'rare',
      flavor: 'Feels every contact through its joints. Very hard to surprise.',
      moves: [
        { name: 'Torque Touch', cost: 2, dmg: 40, text: 'Senses force in every joint.' },
        { name: 'Compliant Reach', cost: 3, dmg: 80, text: 'Gives way when it should, holds firm when it must.' },
      ],
      weakness: 'Singularities ×2', resistance: 'Collisions −20', retreat: 2,
    },
  },
  {
    slug: 'levi',
    codename: 'Levi',
    platform: 'myBuddy 280',
    maker: 'Elephant Robotics',
    kind: 'Dual-arm',
    blurb: "Elephant Robotics' compact desktop dual-arm robot.",
    specs: ['Dual 6-axis arms', 'Desktop', 'Education & research'],
    card: {
      hue: 12, hp: 80, rarity: 'uncommon',
      flavor: 'Small enough for a desk, ambitious enough for two arms.',
      moves: [
        { name: 'Twin Wave', cost: 1, dmg: 20, text: 'Waves with both hands at once.' },
        { name: 'Tabletop Tidy', cost: 2, dmg: 40, text: 'Moves small things to slightly better places.' },
      ],
      weakness: 'Heavy Loads ×2', resistance: 'Desk Clutter −10', retreat: 1,
    },
  },
  {
    slug: 'davis346',
    codename: 'DAVIS346',
    platform: '346×260 · events + frames',
    maker: 'iniVation',
    kind: 'Event camera',
    blurb: "iniVation's 346×260 dynamic and active-pixel vision sensor: events, frames and an IMU in one camera.",
    specs: ['346×260', 'DVS + APS', 'IMU'],
    card: {
      hue: 52, hp: 90, rarity: 'holo',
      flavor: 'Does not take pictures. Reports only what changed, the instant it changed.',
      moves: [
        { name: 'Microsecond Burst', cost: 1, dmg: 30, text: 'Reacts the moment a pixel changes.' },
        { name: 'HDR Flash', cost: 2, dmg: 60, text: 'Sees bright sun and deep shadow at once.' },
      ],
      weakness: 'Static Scenes ×2', resistance: 'Motion Blur −30', retreat: 1,
    },
  },
  {
    slug: 'evk4',
    codename: 'EVK4',
    platform: '1280×720 · IMX636',
    maker: 'Prophesee',
    kind: 'Event camera',
    blurb: "Prophesee's HD event-based evaluation kit built around the Sony IMX636 sensor.",
    specs: ['1280×720', 'Sony IMX636', 'HD events'],
    card: {
      hue: 300, hp: 100, rarity: 'holo',
      flavor: 'High definition, zero frames. A storm of tiny changes, perfectly timed.',
      moves: [
        { name: 'Event Storm', cost: 2, dmg: 70, text: 'Floods you with changes, no frames needed.' },
        { name: 'Low-Light Strike', cost: 3, dmg: 80, text: 'Barely needs light to notice you.' },
      ],
      weakness: 'Static Scenes ×2', resistance: 'Motion Blur −30', retreat: 1,
    },
  },
  {
    slug: 'd435i',
    codename: 'D435i',
    platform: '1280×720 depth · IMU',
    maker: 'Intel RealSense',
    kind: 'Depth camera',
    blurb: 'Intel RealSense stereo depth camera with an RGB sensor and a built-in IMU.',
    specs: ['Stereo depth', 'RGB', 'IMU'],
    card: {
      hue: 188, hp: 90, rarity: 'uncommon',
      flavor: 'Knows exactly how far away everything is. Mostly. Please stop showing it mirrors.',
      moves: [
        { name: 'Depth Pulse', cost: 1, dmg: 30, text: 'Measures the distance to everything at once.' },
        { name: 'Point Cloud Blast', cost: 3, dmg: 80, text: 'Turns the whole room into a million points.' },
      ],
      weakness: 'Glass ×2', resistance: 'Darkness −20', retreat: 1,
    },
  },
];
