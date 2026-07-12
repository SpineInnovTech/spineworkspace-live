export const cms = {
  async getBlogPosts() {
    return [];
  },
  async getCaseStudies() {
    return [];
  },
  async getArticleBySlug(_slug: string) {
    return null;
  },
  async getCaseStudyBySlug(_slug: string) {
    return null;
  },
  async getBlogPostBySlug(_slug: string) {
    return null;
  },
  async getChangelogEntries() {
    return [];
  },
  async generateBlogStaticParams() {
    return [];
  },
  async generateCaseStudyStaticParams() {
    return [];
  },
  async getCollection(_type: string) {
    return [];
  },
};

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
