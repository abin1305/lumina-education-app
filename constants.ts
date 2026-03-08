import { Course, CourseLevel, User, UserRole } from './types';

export const MOCK_USERS: User[] = [
  {
    id: 'u1',
    name: 'Admin User',
    email: 'admin@lumina.com',
    role: UserRole.ADMIN,
    avatar: 'https://picsum.photos/200'
  },
  {
    id: 'u2',
    name: 'Jane Student',
    email: 'jane@student.com',
    role: UserRole.STUDENT,
    avatar: 'https://picsum.photos/201'
  }
];

export const MOCK_COURSES: Course[] = [
  {
    id: 'c1',
    title: 'Complete React Native Bootcamp',
    description: 'Master React Native and build mobile apps for iOS and Android using JavaScript.',
    instructor: 'Sarah Jenkins',
    thumbnail: 'https://picsum.photos/800/600?random=1',
    price: 99.99,
    discountPrice: 19.99,
    category: 'Development',
    level: CourseLevel.BEGINNER,
    language: 'English',
    rating: 4.8,
    totalStudents: 1240,
    isPublished: true,
    reviews: [
      { id: 'r1', userId: 'u3', userName: 'Mike T.', rating: 5, comment: 'Excellent course!', date: '2023-10-10' }
    ],
    modules: [
      {
        id: 'm1',
        title: 'Introduction to React Native',
        lessons: [
          { id: 'l1', title: 'Setup Environment', duration: '15:00', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', type: 'video' },
          { id: 'l2', title: 'Hello World', duration: '10:30', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', type: 'video' }
        ]
      },
      {
        id: 'm2',
        title: 'Components & Styling',
        lessons: [
          { id: 'l3', title: 'View & Text', duration: '12:00', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', type: 'video' },
          { id: 'l4', title: 'Flexbox Layouts', duration: '20:00', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', type: 'video' }
        ]
      }
    ]
  },
  {
    id: 'c2',
    title: 'Advanced Data Science with Python',
    description: 'Deep dive into Machine Learning, AI, and Data Visualization with Python libraries.',
    instructor: 'Dr. Alan Grant',
    thumbnail: 'https://picsum.photos/800/600?random=2',
    price: 129.99,
    category: 'Data Science',
    level: CourseLevel.ADVANCED,
    language: 'English',
    rating: 4.6,
    totalStudents: 850,
    isPublished: true,
    reviews: [],
    modules: [
      {
        id: 'm1',
        title: 'Pandas & NumPy',
        lessons: [
          { id: 'l1', title: 'Dataframes', duration: '25:00', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', type: 'video' }
        ]
      }
    ]
  },
  {
    id: 'c3',
    title: 'UI/UX Design Masterclass',
    description: 'Learn to design beautiful interfaces and user experiences using Figma.',
    instructor: 'Emily Chen',
    thumbnail: 'https://picsum.photos/800/600?random=3',
    price: 89.99,
    discountPrice: 14.99,
    category: 'Design',
    level: CourseLevel.BEGINNER,
    language: 'English',
    rating: 4.9,
    totalStudents: 3200,
    isPublished: true,
    reviews: [],
    modules: [
       {
        id: 'm1',
        title: 'Design Principles',
        lessons: [
          { id: 'l1', title: 'Color Theory', duration: '15:00', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', type: 'video' }
        ]
      }
    ]
  },
   {
    id: 'c4',
    title: 'Digital Marketing 101',
    description: 'Grow your business with SEO, SEM, and Social Media Marketing strategies.',
    instructor: 'Gary V.',
    thumbnail: 'https://picsum.photos/800/600?random=4',
    price: 0,
    category: 'Marketing',
    level: CourseLevel.BEGINNER,
    language: 'English',
    rating: 4.5,
    totalStudents: 5000,
    isPublished: true,
    reviews: [],
    modules: [
       {
        id: 'm1',
        title: 'SEO Basics',
        lessons: [
          { id: 'l1', title: 'Keywords', duration: '15:00', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', type: 'video' }
        ]
      }
    ]
  }
];

export const CATEGORIES = ['Development', 'Business', 'Finance', 'Design', 'Marketing', 'Data Science', 'Personal Growth'];
