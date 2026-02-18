export interface Book {
  _id: string;
  title: string;
  author: string;
  genre: string[];
  description: string;
  coverImage: string;
  publishedDate: string;
  rating: number;
  readCount: number;
  isbn: string;
  pages: number;
  language: string;
  createdAt: string;
  updatedAt: string;
}

export interface BookFormData {
  title: string;
  author: string;
  genre: string[];
  description: string;
  coverImage: string;
  publishedDate: string;
  rating: number;
  isbn: string;
  pages: number;
  language: string;
}
