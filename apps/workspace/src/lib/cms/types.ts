export type Article = {
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  publishedAt: string;
  author: string;
  coverImage: string;
  tags: string[];
};

export type CaseStudy = {
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  publishedAt: string;
  client: string;
  coverImage: string;
  tags: string[];
  results: string;
};
