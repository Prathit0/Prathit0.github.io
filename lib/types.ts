export type ThemeName = 'minimal' | 'romantic' | 'midnight' | 'polaroid';

export type Block =
  | { type: 'envelope'; props: { teaser: string } }
  | { type: 'cover'; props: { title: string; subtitle: string } }
  | { type: 'message'; props: { text: string; animation: 'typewriter' | 'fade' } }
  | { type: 'polaroid'; props: { src: string; caption: string; meta?: string } }
  | { type: 'scratch'; props: { prompt: string; hidden: string } }
  | { type: 'outro'; props: Record<string, never> };

export type Card = {
  slug: string;
  theme: ThemeName;
  recipientName: string;
  pages: Block[];
};
