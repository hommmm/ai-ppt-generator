export interface Slide {
  id: string;
  content: {
    title?: string;
    subtitle?: string;
    sections?: {
      title: string;
      description: string;
    }[];
  };
  thumbnail?: string;
}

export interface Presentation {
  id: string;
  title: string;
  thumbnail: string;
  author: string;
  updatedAt: string;
  slides: Slide[];
}
