import sample1 from './sample_1.jpg'
import sample2 from './sample_2.jpg'
import sample3 from './sample_3.jpg'
import sample4 from './sample_4.jpg'
import sample5 from './sample_5.jpg'
import sample6 from './sample_6.jpg'

export const sampleImages = [
  {
    id: 1,
    src: sample1,
    alt: 'Sepia-toned rolling hills with solitary oak trees',
    prompt: 'Sepia-toned rolling hills with solitary oak trees under dramatic clouds, fine art photography',
  },
  {
    id: 2,
    src: sample2,
    alt: 'Golden hour sunlight over icy hillside trail',
    prompt: 'Warm golden hour sunlight casting long rays across a frosted hillside trail, 35mm film grain',
  },
  {
    id: 3,
    src: sample3,
    alt: 'Close-up of a glowing handheld sparkler at night',
    prompt: 'Macro shot of a bright handheld sparkler glowing with warm embers against a dark backdrop',
  },
  {
    id: 4,
    src: sample4,
    alt: 'Sunlit modern cafe interior with pendant lamps',
    prompt: 'Sunlit neighborhood cafe interior with pendant lamps and morning light, editorial photography',
  },
  {
    id: 5,
    src: sample5,
    alt: 'Misty dawn horizon over quiet countryside fields',
    prompt: 'Soft morning mist drifting over quiet countryside fields at dawn, pastel sky, minimalist',
  },
  {
    id: 6,
    src: sample6,
    alt: 'Studio portrait of a woman reading in soft directional light',
    prompt: 'Moody studio portrait in soft directional window light, satin garment, painterly realism',
  },
]

export const stepsData = [
  {
    title: 'Enter a text prompt',
    description:
      'Describe the scene, subject, lighting, and style you want to create in plain, natural language.',
  },
  {
    title: 'AI generates an image',
    description:
      'Our AI engine interprets your prompt and renders a high-resolution visual in just a few seconds.',
  },
  {
    title: 'Download and use your creation',
    description:
      'Preview your generated artwork immediately and download it ready for presentations, social posts, or design work.',
  },
]

export const testimonialsData = [
  {
    name: 'Amina Tariq',
    role: 'Product Designer',
    initials: 'AT',
    quote:
      'Having a fast text-to-image workspace makes early moodboarding effortless. I can explore visual directions before opening a full design suite.',
  },
  {
    name: 'Daniel Chen',
    role: 'Content Strategist',
    initials: 'DC',
    quote:
      'The prompt-to-image flow is clean and distraction-free. Writing a short description and getting crisp visuals saves hours on campaign drafts.',
  },
  {
    name: 'Sara Mahmood',
    role: 'Frontend Developer',
    initials: 'SM',
    quote:
      'Instead of hunting through stock libraries for placeholder hero art, generating custom concepts tailored to our layout is much faster.',
  },
]

export const plans = [
  {
    id: 'Basic',
    price: 10,
    credits: 100,
    desc: 'Best for personal use and trying out prompts.',
  },
  {
    id: 'Advanced',
    price: 50,
    credits: 500,
    desc: 'Best for regular creators and design workflows.',
    featured: true,
  },
  {
    id: 'Business',
    price: 250,
    credits: 5000,
    desc: 'Best for teams and high-volume production.',
  },
]
