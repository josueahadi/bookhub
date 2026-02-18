require('dotenv').config({ quiet: true });
const mongoose = require('mongoose');
const axios = require('axios');
const User = require('./src/models/User');
const Book = require('./src/models/Book');

const WIKIPEDIA_API = 'https://en.wikipedia.org/api/rest_v1';
const OPEN_LIBRARY_API = 'https://openlibrary.org';
const GOOGLE_BOOKS_API = 'https://www.googleapis.com/books/v1';

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const fetchBookDetailsFromOpenLibrary = async (title, author, isbn) => {
  try {
    let searchUrl = `${OPEN_LIBRARY_API}/search.json?`;

    if (isbn) {
      searchUrl += `isbn=${isbn}`;
    } else {
      searchUrl += `title=${encodeURIComponent(title)}&author=${encodeURIComponent(author)}`;
    }

    const response = await axios.get(searchUrl, {
      timeout: 5000,
      headers: { 'User-Agent': 'BookHub-Seed-Script/1.0' },
    });

    if (response.data?.docs?.length > 0) {
      const book = response.data.docs[0];
      const details = {
        description: book.first_sentence?.[0] || book.description || null,
        pages: book.number_of_pages_median || book.number_of_pages || null,
        language: book.language?.[0] || null,
        isbn: book.isbn?.[0] || book.isbn_13?.[0] || null,
      };

      if (details.description || details.pages || details.language || details.isbn) {
        return details;
      }
    }
    return null;
  } catch {
    return null;
  }
};

const fetchBookDetailsFromGoogleBooks = async (title, author, isbn) => {
  try {
    let searchQuery = `intitle:${encodeURIComponent(title)}`;
    if (author) {
      searchQuery += `+inauthor:${encodeURIComponent(author)}`;
    }
    if (isbn) {
      searchQuery = `isbn:${isbn}`;
    }

    const response = await axios.get(`${GOOGLE_BOOKS_API}/volumes?q=${searchQuery}&maxResults=1`, {
      timeout: 5000,
      headers: { 'User-Agent': 'BookHub-Seed-Script/1.0' },
    });

    if (response.data?.items?.length > 0) {
      const volume = response.data.items[0].volumeInfo;
      const details = {
        description: volume.description || null,
        pages: volume.pageCount || null,
        language: volume.language || null,
        isbn:
          volume.industryIdentifiers?.find((id) => id.type === 'ISBN_13')?.identifier ||
          volume.industryIdentifiers?.find((id) => id.type === 'ISBN_10')?.identifier ||
          null,
        rating: volume.averageRating ? volume.averageRating.toFixed(1) : null,
        ratingCount: volume.ratingsCount || null,
      };

      if (details.description || details.pages || details.language || details.isbn) {
        return details;
      }
    }
    return null;
  } catch {
    return null;
  }
};

const fetchBookDetailsFromWikipedia = async (title) => {
  try {
    const response = await axios.get(`${WIKIPEDIA_API}/page/summary/${encodeURIComponent(title)}`, {
      timeout: 5000,
      headers: { 'User-Agent': 'BookHub-Seed-Script/1.0' },
    });

    if (response.data?.extract) {
      const extract = response.data.extract;
      const description = extract.length > 500 ? extract.substring(0, 500) + '...' : extract;
      return { description };
    }
    return null;
  } catch {
    return null;
  }
};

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

const enrichBookData = async (book, index, total) => {
  console.log(`[${index + 1}/${total}] Enriching: ${book.title} by ${book.author}`);

  const enriched = { ...book };
  let foundDetails = false;

  await delay(300);

  const googleDetails = await fetchBookDetailsFromGoogleBooks(book.title, book.author, book.isbn);
  if (googleDetails) {
    if (googleDetails.description && !enriched.description) {
      enriched.description = googleDetails.description.substring(0, 1000);
      foundDetails = true;
      console.log(`  ✓ Got description from Google Books`);
    }
    if (googleDetails.pages && !enriched.pages) {
      enriched.pages = googleDetails.pages;
      foundDetails = true;
      console.log(`  ✓ Got pages: ${googleDetails.pages}`);
    }
    if (googleDetails.language && !enriched.language) {
      enriched.language = googleDetails.language === 'en' ? 'English' : googleDetails.language;
      foundDetails = true;
      console.log(`  ✓ Got language: ${enriched.language}`);
    }
    if (googleDetails.isbn && !enriched.isbn) {
      enriched.isbn = googleDetails.isbn;
      foundDetails = true;
      console.log(`  ✓ Got ISBN: ${googleDetails.isbn}`);
    }
    if (googleDetails.rating && !enriched.rating) {
      enriched.rating = parseFloat(googleDetails.rating);
      foundDetails = true;
      console.log(`  ✓ Got rating: ${enriched.rating}`);
    }
  }

  await delay(300);

  if (!foundDetails || !enriched.description || !enriched.pages) {
    const openLibDetails = await fetchBookDetailsFromOpenLibrary(
      book.title,
      book.author,
      book.isbn
    );
    if (openLibDetails) {
      if (openLibDetails.description && !enriched.description) {
        enriched.description =
          typeof openLibDetails.description === 'string'
            ? openLibDetails.description.substring(0, 1000)
            : openLibDetails.description.value?.substring(0, 1000) || '';
        console.log(`  ✓ Got description from Open Library`);
      }
      if (openLibDetails.pages && !enriched.pages) {
        enriched.pages = openLibDetails.pages;
        console.log(`  ✓ Got pages: ${openLibDetails.pages}`);
      }
      if (openLibDetails.language && !enriched.language) {
        const langMap = {
          eng: 'English',
          spa: 'Spanish',
          fre: 'French',
          ger: 'German',
        };
        enriched.language = langMap[openLibDetails.language] || openLibDetails.language;
        console.log(`  ✓ Got language: ${enriched.language}`);
      }
      if (openLibDetails.isbn && !enriched.isbn) {
        enriched.isbn = openLibDetails.isbn;
        console.log(`  ✓ Got ISBN: ${openLibDetails.isbn}`);
      }
    }
  }

  await delay(300);

  if (!enriched.description) {
    const wikiDetails = await fetchBookDetailsFromWikipedia(book.title);
    if (wikiDetails?.description) {
      enriched.description = wikiDetails.description;
      console.log(`  ✓ Got description from Wikipedia`);
    }
  }

  await delay(300);

  if (book.coverImage && book.coverImage.includes('wikimedia.org')) {
    console.log(`  ✓ Already has Wikipedia image, skipping...`);
    enriched.coverImage = book.coverImage;
  } else {
    const wikipediaImage = await fetchWikipediaCoverImage(book.title, book.author);
    if (wikipediaImage) {
      enriched.coverImage = wikipediaImage;
      console.log(`  ✓ Got cover image from Wikipedia`);
    } else {
      enriched.coverImage = book.coverImage || '';
      console.log(`  → Using fallback image: ${book.coverImage || 'none'}`);
    }
  }

  return enriched;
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
  {
    name: 'Sarah Johnson',
    email: 'sarah@bookhub.com',
    password: 'password123',
    role: 'user',
  },
  {
    name: 'Michael Chen',
    email: 'michael@bookhub.com',
    password: 'password123',
    role: 'user',
  },
  {
    name: 'Emma Williams',
    email: 'emma@bookhub.com',
    password: 'password123',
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
  {
    title: 'The Seven Husbands of Evelyn Hugo',
    author: 'Taylor Jenkins Reid',
    genre: ['Fiction', 'Romance', 'Historical Fiction'],
    description:
      'A reclusive Hollywood icon finally decides to tell her story to an unknown journalist.',
    coverImage: '',
    publishedDate: new Date('2017-06-13'),
    rating: 4.6,
    readCount: 678,
    isbn: '9781501139239',
    pages: 400,
    language: 'English',
  },
  {
    title: 'Project Hail Mary',
    author: 'Andy Weir',
    genre: ['Science Fiction', 'Fiction', 'Adventure'],
    description:
      'A lone astronaut must save the Earth from disaster in this thrilling space adventure.',
    coverImage: '',
    publishedDate: new Date('2021-05-04'),
    rating: 4.7,
    readCount: 523,
    isbn: '9780593135204',
    pages: 496,
    language: 'English',
  },
  {
    title: 'The Silent Patient',
    author: 'Alex Michaelides',
    genre: ['Mystery', 'Thriller', 'Psychological Fiction'],
    description:
      'A psychotherapist becomes obsessed with understanding why his patient refuses to speak.',
    coverImage: '',
    publishedDate: new Date('2019-02-05'),
    rating: 4.2,
    readCount: 412,
    isbn: '9781250301697',
    pages: 336,
    language: 'English',
  },
  {
    title: 'Circe',
    author: 'Madeline Miller',
    genre: ['Fantasy', 'Historical Fiction', 'Mythology'],
    description:
      'A reimagining of the Greek myth of Circe, the witch who turned Odysseus men into pigs.',
    coverImage: '',
    publishedDate: new Date('2018-04-10'),
    rating: 4.5,
    readCount: 389,
    isbn: '9780316556347',
    pages: 393,
    language: 'English',
  },
  {
    title: 'The Song of Achilles',
    author: 'Madeline Miller',
    genre: ['Historical Fiction', 'Mythology', 'Romance'],
    description:
      'A retelling of the Iliad from the perspective of Patroclus and his relationship with Achilles.',
    coverImage: '',
    publishedDate: new Date('2011-09-20'),
    rating: 4.6,
    readCount: 456,
    isbn: '9780062060624',
    pages: 378,
    language: 'English',
  },
  {
    title: 'Klara and the Sun',
    author: 'Kazuo Ishiguro',
    genre: ['Science Fiction', 'Literary Fiction', 'Dystopia'],
    description:
      'An artificial friend observes human behavior and questions what it means to love.',
    coverImage: '',
    publishedDate: new Date('2021-03-02'),
    rating: 4.1,
    readCount: 234,
    isbn: '9780593318171',
    pages: 320,
    language: 'English',
  },
  {
    title: 'The Invisible Man',
    author: 'Ralph Ellison',
    genre: ['Fiction', 'Classic', 'Social Commentary'],
    description:
      'An African American man struggles to find his identity in a society that refuses to see him.',
    coverImage: '',
    publishedDate: new Date('1952-04-14'),
    rating: 4.3,
    readCount: 156,
    isbn: '9780679601395',
    pages: 581,
    language: 'English',
  },
  {
    title: 'The Handmaids Tale',
    author: 'Margaret Atwood',
    genre: ['Dystopia', 'Fiction', 'Science Fiction'],
    description: 'In a totalitarian society, fertile women are forced into reproductive servitude.',
    coverImage: '',
    publishedDate: new Date('1985-08-17'),
    rating: 4.4,
    readCount: 567,
    isbn: '9780385490818',
    pages: 311,
    language: 'English',
  },
  {
    title: 'The Kite Runner',
    author: 'Khaled Hosseini',
    genre: ['Fiction', 'Historical Fiction', 'Drama'],
    description:
      'A story of friendship, betrayal, and redemption set against the backdrop of Afghanistan.',
    coverImage: '',
    publishedDate: new Date('2003-05-29'),
    rating: 4.3,
    readCount: 445,
    isbn: '9781594631931',
    pages: 371,
    language: 'English',
  },
  {
    title: 'The Book Thief',
    author: 'Markus Zusak',
    genre: ['Historical Fiction', 'Young Adult', 'Drama'],
    description:
      'A young girl in Nazi Germany steals books and shares them with others during WWII.',
    coverImage: '',
    publishedDate: new Date('2005-09-01'),
    rating: 4.7,
    readCount: 612,
    isbn: '9780375831003',
    pages: 552,
    language: 'English',
  },
  {
    title: 'Where the Crawdads Sing',
    author: 'Delia Owens',
    genre: ['Fiction', 'Mystery', 'Literary Fiction'],
    description:
      'A coming-of-age story about a young woman who grows up isolated in the marshes of North Carolina.',
    coverImage: '',
    publishedDate: new Date('2018-08-14'),
    rating: 4.5,
    readCount: 789,
    isbn: '9780735219090',
    pages: 384,
    language: 'English',
  },
  {
    title: 'The Girl with the Dragon Tattoo',
    author: 'Stieg Larsson',
    genre: ['Mystery', 'Thriller', 'Crime Fiction'],
    description: 'A journalist and a hacker investigate a decades-old disappearance.',
    coverImage: '',
    publishedDate: new Date('2005-08-01'),
    rating: 4.2,
    readCount: 334,
    isbn: '9780307269751',
    pages: 465,
    language: 'English',
  },
  {
    title: 'The Road',
    author: 'Cormac McCarthy',
    genre: ['Post-Apocalyptic', 'Fiction', 'Literary Fiction'],
    description: 'A father and son journey through a post-apocalyptic wasteland.',
    coverImage: '',
    publishedDate: new Date('2006-09-26'),
    rating: 4.0,
    readCount: 278,
    isbn: '9780307387899',
    pages: 287,
    language: 'English',
  },
  {
    title: 'The Catcher in the Rye',
    author: 'J.D. Salinger',
    genre: ['Fiction', 'Classic', 'Coming of Age'],
    description: 'A teenager recounts his experiences after being expelled from prep school.',
    coverImage: '',
    publishedDate: new Date('1951-07-16'),
    rating: 3.8,
    readCount: 892,
    isbn: '9780316769174',
    pages: 234,
    language: 'English',
  },
  {
    title: 'The Fault in Our Stars',
    author: 'John Green',
    genre: ['Young Adult', 'Fiction', 'Romance'],
    description: 'Two teenagers with cancer meet and fall in love at a support group.',
    coverImage: '',
    publishedDate: new Date('2012-01-10'),
    rating: 4.3,
    readCount: 1023,
    isbn: '9780525478812',
    pages: 313,
    language: 'English',
  },
  {
    title: 'The Shining',
    author: 'Stephen King',
    genre: ['Horror', 'Thriller', 'Fiction'],
    description:
      'A writer becomes the winter caretaker of an isolated hotel where supernatural forces reside.',
    coverImage: '',
    publishedDate: new Date('1977-01-28'),
    rating: 4.3,
    readCount: 567,
    isbn: '9780307743657',
    pages: 447,
    language: 'English',
  },
  {
    title: 'The Lord of the Rings',
    author: 'J.R.R. Tolkien',
    genre: ['Fantasy', 'Fiction', 'Adventure'],
    description: 'A hobbit must destroy a powerful ring to save Middle-earth from darkness.',
    coverImage: '',
    publishedDate: new Date('1954-07-29'),
    rating: 4.9,
    readCount: 1234,
    isbn: '9780544003415',
    pages: 1178,
    language: 'English',
  },
  {
    title: 'The Chronicles of Narnia',
    author: 'C.S. Lewis',
    genre: ['Fantasy', 'Fiction', 'Children Literature'],
    description: 'Four children discover a magical world through a wardrobe.',
    coverImage: '',
    publishedDate: new Date('1950-10-16'),
    rating: 4.2,
    readCount: 789,
    isbn: '9780064471190',
    pages: 767,
    language: 'English',
  },
  {
    title: 'The Picture of Dorian Gray',
    author: 'Oscar Wilde',
    genre: ['Fiction', 'Classic', 'Gothic Fiction'],
    description: 'A man remains young while his portrait ages and shows his moral decay.',
    coverImage: '',
    publishedDate: new Date('1890-07-01'),
    rating: 4.1,
    readCount: 234,
    isbn: '9780141439570',
    pages: 254,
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
  console.log(`Seeded ${users.length} users:`);
  console.log('  - admin@bookhub.com / admin123 (admin)');
  console.log('  - user@bookhub.com / user123 (user)');
  console.log('  - sarah@bookhub.com / password123 (user)');
  console.log('  - michael@bookhub.com / password123 (user)');
  console.log('  - emma@bookhub.com / password123 (user)');

  // Enrich book data with details from multiple APIs
  console.log('\nEnriching book data from multiple sources...\n');
  console.log('  Sources: Google Books API, Open Library API, Wikipedia API\n');

  const enrichedBooks = [];
  for (let i = 0; i < books.length; i++) {
    const enriched = await enrichBookData(books[i], i, books.length);
    enrichedBooks.push(enriched);
    await delay(500);
  }

  console.log('\nSeeding enriched books...\n');

  // Seed books
  await Book.insertMany(enrichedBooks);
  console.log(`\nSeeded ${enrichedBooks.length} books with enriched data:`);
  console.log('   - Cover images from Wikipedia');
  console.log('   - Descriptions from Google Books / Open Library / Wikipedia');
  console.log('   - ISBN numbers from Google Books / Open Library');
  console.log('   - Page counts from Google Books / Open Library');
  console.log('   - Language information from Google Books / Open Library');
  console.log('   - Ratings from Google Books (where available)');

  await mongoose.disconnect();
  console.log('Done. Database seeded successfully.');
};

seed().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
