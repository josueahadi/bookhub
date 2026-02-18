export const GENRES = [
  'Fiction',
  'Non-Fiction',
  'Science Fiction',
  'Fantasy',
  'Mystery',
  'Thriller',
  'Romance',
  'Horror',
  'Biography',
  'Memoir',
  'History',
  'Classic',
  'Adventure',
  'Drama',
  'Young Adult',
  'Dystopia',
  'Self-Help',
  'Psychology',
  'Philosophy',
  'Science',
  'Technology',
  'Programming',
  'Business',
  'Economics',
  'Travel',
  'Poetry',
  'Children',
  'Graphic Novel',
] as const;

export type Genre = (typeof GENRES)[number];

export const LANGUAGES = [
  'English',
  'French',
  'Spanish',
  'German',
  'Arabic',
  'Chinese',
  'Japanese',
] as const;

export type Language = (typeof LANGUAGES)[number];

export const SORT_OPTIONS = [
  { value: 'createdAt', label: 'Date Added' },
  { value: 'publishedDate', label: 'Published Date' },
  { value: 'rating', label: 'Rating' },
  { value: 'readCount', label: 'Most Read' },
  { value: 'title', label: 'Title' },
] as const;

export type SortByValue = (typeof SORT_OPTIONS)[number]['value'];
