require('dotenv').config({ quiet: true });
const mongoose = require('mongoose');
const axios = require('axios');
const User = require('./src/models/User');
const Book = require('./src/models/Book');

const WIKIPEDIA_API = 'https://en.wikipedia.org/api/rest_v1';

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const fetchWikipediaCoverImage = async (title, author) => {
  const searchVariants = [title, `${title} (novel)`, `${title} (book)`, `${author} ${title}`];

  for (const searchTerm of searchVariants) {
    try {
      const encodedTitle = encodeURIComponent(searchTerm);
      const searchResponse = await axios.get(`${WIKIPEDIA_API}/page/summary/${encodedTitle}`, {
        timeout: 5000,
        headers: { 'User-Agent': 'BookHub-Seed-Script/1.0 (https://github.com/bookhub)' },
      });

      if (searchResponse.data?.thumbnail?.source) {
        const imageUrl = searchResponse.data.thumbnail.source.replace(/\/\d+px-/, '/800px-');
        console.log(`  ✓ Found cover image: ${imageUrl}`);
        return imageUrl;
      }

      if (searchResponse.data?.originalimage?.source) {
        console.log(`  ✓ Found original image: ${searchResponse.data.originalimage.source}`);
        return searchResponse.data.originalimage.source;
      }

      if (searchResponse.data?.content_urls?.desktop?.page) {
        console.log(`  → Found page but no image, trying page images...`);
        const pageTitle = searchResponse.data.title;
        try {
          const imagesResponse = await axios.get(
            `${WIKIPEDIA_API}/page/media-list/${encodeURIComponent(pageTitle)}`,
            {
              timeout: 5000,
              headers: { 'User-Agent': 'BookHub-Seed-Script/1.0' },
            }
          );

          const images = imagesResponse.data?.items || [];
          const coverImage = images.find(
            (img) =>
              img.type === 'image' &&
              (img.title?.toLowerCase().includes('cover') ||
                img.title?.toLowerCase().includes('book') ||
                img.title?.toLowerCase().includes('jacket'))
          );

          if (coverImage?.original?.source) {
            console.log(`  ✓ Found cover image from media list: ${coverImage.original.source}`);
            return coverImage.original.source;
          }

          if (images[0]?.original?.source) {
            console.log(`  ✓ Found first image from media list: ${images[0].original.source}`);
            return images[0].original.source;
          }
        } catch {
          console.log(`  → Could not fetch page images`);
        }
      }
    } catch (error) {
      if (error.response?.status === 404) {
        continue;
      } else if (error.response?.status === 429) {
        console.log(`  ⚠ Rate limited, waiting 2 seconds...`);
        await delay(2000);
        continue;
      } else {
        console.log(`  → Error with "${searchTerm}": ${error.message}`);
        continue;
      }
    }
  }

  console.log(`  ✗ No cover image found for ${title}`);
  return null;
};

const fetchBookCoverWithFallback = async (book, index, total) => {
  console.log(`[${index + 1}/${total}] Processing: ${book.title} by ${book.author}`);

  if (book.coverImage && book.coverImage.includes('wikimedia.org')) {
    console.log(`  ✓ Already has Wikipedia image, skipping...`);
    return book.coverImage;
  }

  const wikipediaImage = await fetchWikipediaCoverImage(book.title, book.author);

  if (wikipediaImage) {
    await delay(500);
    return wikipediaImage;
  }

  console.log(`  → Using fallback image: ${book.coverImage || 'none'}`);
  return book.coverImage || '';
};

const users = [
  {
    name: 'Admin User',
    email: 'admin@bookhub.com',
    password: 'admin123',
    role: 'admin',
  },
  {
    name: 'Regular User',
    email: 'user@bookhub.com',
    password: 'user123',
    role: 'user',
  },
];

const books = [
  {
    title: 'The Great Gatsby',
    author: 'F. Scott Fitzgerald',
    genre: ['Fiction', 'Classic'],
    description:
      'A story of the fabulously wealthy Jay Gatsby and his love for Daisy Buchanan set in the Jazz Age.',
    coverImage: 'https://covers.openlibrary.org/b/id/8432472-L.jpg',
    publishedDate: new Date('1925-04-10'),
    rating: 4.1,
    readCount: 320,
    isbn: '9780743273565',
    pages: 180,
    language: 'English',
  },
  {
    title: 'To Kill a Mockingbird',
    author: 'Harper Lee',
    genre: ['Fiction', 'Classic', 'Drama'],
    description: 'The story of racial injustice and the loss of innocence in the American South.',
    coverImage: 'https://covers.openlibrary.org/b/id/8228691-L.jpg',
    publishedDate: new Date('1960-07-11'),
    rating: 4.8,
    readCount: 512,
    isbn: '9780061935466',
    pages: 281,
    language: 'English',
  },
  {
    title: '1984',
    author: 'George Orwell',
    genre: ['Fiction', 'Dystopia', 'Science Fiction'],
    description: 'A dystopian novel set in a totalitarian society ruled by Big Brother.',
    coverImage: 'https://covers.openlibrary.org/b/id/7222246-L.jpg',
    publishedDate: new Date('1949-06-08'),
    rating: 4.7,
    readCount: 489,
    isbn: '9780451524935',
    pages: 328,
    language: 'English',
  },
  {
    title: "Harry Potter and the Philosopher's Stone",
    author: 'J.K. Rowling',
    genre: ['Fantasy', 'Fiction', 'Young Adult'],
    description:
      'A young boy discovers he is a wizard and begins his education at Hogwarts School of Witchcraft and Wizardry.',
    coverImage: 'https://covers.openlibrary.org/b/id/8228728-L.jpg',
    publishedDate: new Date('1997-06-26'),
    rating: 4.9,
    readCount: 890,
    isbn: '9780439708180',
    pages: 309,
    language: 'English',
  },
  {
    title: 'The Alchemist',
    author: 'Paulo Coelho',
    genre: ['Fiction', 'Philosophy', 'Self-Help'],
    description:
      'A philosophical novel about a young Andalusian shepherd on a journey to find treasure.',
    coverImage: 'https://cdn.waterstones.com/bookjackets/large/9780/7225/9780722532935.jpg',
    publishedDate: new Date('1988-01-01'),
    rating: 4.3,
    readCount: 275,
    isbn: '9780062315007',
    pages: 208,
    language: 'English',
  },
  {
    title: 'Sapiens: A Brief History of Humankind',
    author: 'Yuval Noah Harari',
    genre: ['Non-Fiction', 'History', 'Science'],
    description:
      "A sweeping narrative of humanity's creation and evolution, from the Stone Age to the modern era.",
    coverImage: 'https://covers.openlibrary.org/b/id/8571427-L.jpg',
    publishedDate: new Date('2011-01-01'),
    rating: 4.5,
    readCount: 340,
    isbn: '9780062316097',
    pages: 443,
    language: 'English',
  },
  {
    title: 'The Hobbit',
    author: 'J.R.R. Tolkien',
    genre: ['Fantasy', 'Fiction', 'Adventure'],
    description:
      'Bilbo Baggins, a hobbit, embarks on an unexpected journey with a wizard and thirteen dwarves.',
    coverImage: 'https://covers.openlibrary.org/b/id/6979861-L.jpg',
    publishedDate: new Date('1937-09-21'),
    rating: 4.7,
    readCount: 420,
    isbn: '9780547928227',
    pages: 310,
    language: 'English',
  },
  {
    title: 'Atomic Habits',
    author: 'James Clear',
    genre: ['Self-Help', 'Non-Fiction', 'Psychology'],
    description:
      'A proven framework for building good habits and breaking bad ones through tiny changes.',
    coverImage: 'https://covers.openlibrary.org/b/id/10521270-L.jpg',
    publishedDate: new Date('2018-10-16'),
    rating: 4.8,
    readCount: 560,
    isbn: '9780735211292',
    pages: 320,
    language: 'English',
  },
  {
    title: 'The Da Vinci Code',
    author: 'Dan Brown',
    genre: ['Mystery', 'Thriller', 'Fiction'],
    description:
      'A murder in the Louvre Museum leads to a battle between the Priory of Sion and Opus Dei.',
    coverImage: 'https://upload.wikimedia.org/wikipedia/en/6/6b/DaVinciCode.jpg',
    publishedDate: new Date('2003-03-18'),
    rating: 3.9,
    readCount: 215,
    isbn: '9780307474278',
    pages: 454,
    language: 'English',
  },
  {
    title: 'Pride and Prejudice',
    author: 'Jane Austen',
    genre: ['Fiction', 'Classic', 'Romance'],
    description:
      'The story of Elizabeth Bennet as she deals with issues of manners, upbringing, morality, and marriage.',
    coverImage: 'https://covers.openlibrary.org/b/id/8739161-L.jpg',
    publishedDate: new Date('1813-01-28'),
    rating: 4.6,
    readCount: 388,
    isbn: '9780141439518',
    pages: 432,
    language: 'English',
  },
  {
    title: 'Dune',
    author: 'Frank Herbert',
    genre: ['Science Fiction', 'Fantasy', 'Fiction'],
    description:
      'Set in the distant future, a noble family takes control of the desert planet Arrakis.',
    coverImage: 'https://covers.openlibrary.org/b/id/8743773-L.jpg',
    publishedDate: new Date('1965-08-01'),
    rating: 4.6,
    readCount: 295,
    isbn: '9780441013593',
    pages: 896,
    language: 'English',
  },
  {
    title: 'The Lean Startup',
    author: 'Eric Ries',
    genre: ['Non-Fiction', 'Business', 'Technology'],
    description:
      'How entrepreneurs use continuous innovation to create radically successful businesses.',
    coverImage: 'https://covers.openlibrary.org/b/id/8739677-L.jpg',
    publishedDate: new Date('2011-09-13'),
    rating: 4.1,
    readCount: 98,
    isbn: '9780307887894',
    pages: 336,
    language: 'English',
  },
  {
    title: 'Thinking, Fast and Slow',
    author: 'Daniel Kahneman',
    genre: ['Non-Fiction', 'Psychology', 'Science'],
    description: 'An exploration of the two systems that drive the way we think and make choices.',
    coverImage: 'https://covers.openlibrary.org/b/id/8739651-L.jpg',
    publishedDate: new Date('2011-10-25'),
    rating: 4.4,
    readCount: 178,
    isbn: '9780374533557',
    pages: 499,
    language: 'English',
  },
  {
    title: 'The Hunger Games',
    author: 'Suzanne Collins',
    genre: ['Fiction', 'Dystopia', 'Young Adult'],
    description:
      'In a dystopian future, teenagers are forced to compete in a televised death match.',
    coverImage: 'https://covers.openlibrary.org/b/id/7983261-L.jpg',
    publishedDate: new Date('2008-09-14'),
    rating: 4.5,
    readCount: 445,
    isbn: '9780439023481',
    pages: 374,
    language: 'English',
  },
  {
    title: 'Educated',
    author: 'Tara Westover',
    genre: ['Non-Fiction', 'Biography', 'Memoir'],
    description:
      'A memoir about a woman who grows up in a survivalist family and goes on to earn a PhD from Cambridge.',
    coverImage: 'https://covers.openlibrary.org/b/id/8739707-L.jpg',
    publishedDate: new Date('2018-02-20'),
    rating: 4.7,
    readCount: 312,
    isbn: '9780399590504',
    pages: 334,
    language: 'English',
  },
  {
    title: 'The Midnight Library',
    author: 'Matt Haig',
    genre: ['Fiction', 'Fantasy', 'Philosophy'],
    description:
      'Between life and death there is a library, and within that library the shelves go on forever.',
    coverImage: 'https://covers.openlibrary.org/b/id/10361120-L.jpg',
    publishedDate: new Date('2020-09-29'),
    rating: 4.2,
    readCount: 187,
    isbn: '9780525559474',
    pages: 288,
    language: 'English',
  },
  {
    title: 'Clean Code',
    author: 'Robert C. Martin',
    genre: ['Technology', 'Non-Fiction', 'Programming'],
    description:
      'A handbook of agile software craftsmanship covering best practices for writing clean, maintainable code.',
    coverImage: 'https://covers.openlibrary.org/b/id/8739731-L.jpg',
    publishedDate: new Date('2008-08-01'),
    rating: 4.4,
    readCount: 52,
    isbn: '9780132350884',
    pages: 464,
    language: 'English',
  },
  {
    title: 'The Subtle Art of Not Giving a F*ck',
    author: 'Mark Manson',
    genre: ['Self-Help', 'Non-Fiction', 'Psychology'],
    description:
      'A counterintuitive approach to living a good life by choosing what to care about.',
    coverImage: 'https://covers.openlibrary.org/b/id/8739721-L.jpg',
    publishedDate: new Date('2016-09-13'),
    rating: 4.0,
    readCount: 230,
    isbn: '9780062457714',
    pages: 224,
    language: 'English',
  },
  {
    title: 'Gone Girl',
    author: 'Gillian Flynn',
    genre: ['Mystery', 'Thriller', 'Fiction'],
    description: "On their fifth wedding anniversary, Nick Dunne's wife Amy disappears.",
    coverImage: 'https://covers.openlibrary.org/b/id/8739741-L.jpg',
    publishedDate: new Date('2012-06-05'),
    rating: 4.1,
    readCount: 11,
    isbn: '9780307588371',
    pages: 422,
    language: 'English',
  },
  {
    title: 'Becoming',
    author: 'Michelle Obama',
    genre: ['Non-Fiction', 'Biography', 'Memoir'],
    description: 'The memoir of the former First Lady of the United States, Michelle Obama.',
    coverImage: 'https://covers.openlibrary.org/b/id/8739761-L.jpg',
    publishedDate: new Date('2018-11-13'),
    rating: 4.8,
    readCount: 3,
    isbn: '9781524763138',
    pages: 448,
    language: 'English',
  },
];

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('MongoDB connected for seeding...');

  // Clear existing data
  await User.deleteMany({});
  await Book.deleteMany({});
  console.log('Cleared existing users and books.');

  // Seed users (passwords hashed via pre-save hook)
  await User.create(users);
  console.log('Seeded 2 users: admin@bookhub.com / admin123 | user@bookhub.com / user123');

  // Fetch Wikipedia cover images for books
  console.log('\n📚 Fetching book cover images from Wikipedia...\n');
  const booksWithCovers = await Promise.all(
    books.map(async (book, index) => {
      const coverImage = await fetchBookCoverWithFallback(book, index, books.length);
      return { ...book, coverImage };
    })
  );

  console.log('\nSeeding books with updated cover images...\n');

  // Seed books
  await Book.insertMany(booksWithCovers);
  console.log(`\nSeeded ${booksWithCovers.length} books with Wikipedia cover images.`);

  await mongoose.disconnect();
  console.log('Done. Database seeded successfully.');
};

seed().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
