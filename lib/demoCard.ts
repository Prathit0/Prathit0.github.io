import { Card } from './types';

export const demoCard: Card = {
  slug: 'demo',
  theme: 'minimal',
  recipientName: 'you',
  pages: [
    {
      type: 'envelope',
      props: { teaser: 'Hey. Someone left a little piece of the internet here for you.' }
    },
    {
      type: 'cover',
      props: {
        title: 'For Someone Special',
        subtitle: 'Because ordinary messages were not enough.'
      }
    },
    {
      type: 'message',
      props: {
        text: "I was thinking of you today, and it occurred to me that I never actually say any of this out loud. So I made you this instead. Consider it the long version of 'thinking of you'.",
        animation: 'typewriter'
      }
    },
    {
      type: 'polaroid',
      props: {
        src: '/photos/demo-1.jpg',
        caption: 'One of those days worth remembering.',
        meta: 'GOA / 2022'
      }
    },
    {
      type: 'scratch',
      props: { prompt: 'One last thing...', hidden: "I'm really glad you exist." }
    },
    { type: 'outro', props: {} }
  ]
};
