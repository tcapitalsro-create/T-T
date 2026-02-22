export enum ModuleType {
  NEWS = 'NEWS',
  IT = 'IT',
  WORK = 'WORK',
  ASSIST = 'ASSIST',
  FINANCE = 'FINANCE',
  LANGUAGE = 'LANGUAGE',
  PKM = 'PKM'
}

export type Role = 'ADMIN' | 'USER' | 'GUEST';
export type Language = 'EN' | 'SK' | 'VN';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatar?: string;
}

export interface AdminProps {
  isAdmin?: boolean;
  lang: Language;
  currentUser?: User | null;
}

export interface Comment {
  id: string;
  author: string;
  content: string;
  date: string;
  avatar?: string;
}

export interface Article {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  author: string;
  date: string;
  category: string;
  readTime: string;
  coverImage?: string;
  isPremium?: boolean;
  comments?: Comment[];
}

export interface CommunityEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  location: string;
  type: 'Festival' | 'Embassy' | 'Meetup';
}

export interface DirectoryItem {
    id: string;
    name: string;
    type: 'Bistro' | 'Grocery' | 'Service';
    address: string;
    phone: string;
    rating: number;
    isOpen: boolean;
}

export interface RideOffer {
    id: string;
    from: string;
    to: string;
    date: string;
    price: string;
    driver: string;
    seats: number;
    type: 'Person' | 'Goods';
}

export type BlockType = 'text' | 'h1' | 'h2' | 'h3' | 'todo' | 'bullet' | 'table';

export interface NoteBlock {
  id: string;
  type: BlockType;
  content: string;
  checked?: boolean;
}

export interface Note {
  id: string;
  userId: string;
  title: string;
  icon?: string;
  folder: 'Personal' | 'Work' | 'Ideas' | 'Archive';
  updatedAt: string;
  blocks: NoteBlock[];
  isPrivate: boolean;
  coverImage?: string;
}

export interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  type: 'Full-time' | 'Part-time' | 'Contract';
  salary: string;
  postedAt: string;
  description: string;
  requirements: string[];
  isFeatured?: boolean;
}

export type JobStatus = 'SAVED' | 'APPLIED' | 'INTERVIEW' | 'OFFER';
export interface TrackedJob {
    id: string;
    title: string;
    company: string;
    status: JobStatus;
    dateAdded: string;
}

export interface WorkShift {
    day: string;
    type: 'Morning' | 'Evening' | 'Full' | 'Off';
    hours: number;
}

export interface MarketItem {
  id: string;
  title: string;
  price: string;
  seller: string;
  location: string;
  image: string;
  category: 'Housing' | 'Electronics' | 'Services' | 'Food';
  postedAt: string;
}

export interface ServicePackage {
  id: string;
  title: string;
  description: string;
  price: string;
  features: string[];
  icon: string;
  idealFor?: string[];
  color?: string;
}

export interface AssistGuide {
  id: string;
  title: string;
  category: 'Residency' | 'Business' | 'Civil';
  description: string;
  isDownloadable: boolean;
}

export interface ExchangeRate {
  pair: string;
  rate: number;
  change: number;
  trend: 'up' | 'down' | 'neutral';
}

export interface Expense {
    id: string;
    label: string;
    amount: number;
    category: 'Housing' | 'Food' | 'Transport' | 'Leisure';
}

export interface PortfolioItem {
    id: string;
    symbol: string;
    amount: number;
}

export interface InvoiceItem {
    desc: string;
    qty: number;
    price: number;
}

// VŠETKY JAZYKY A VÝSLOVNOSTI BOLI PRIDANÉ SEM:
export interface VocabularyItem {
  id: string;
  vietnamese: string;
  slovak: string;
  hungarian: string;
  czech: string;
  german: string;
  french: string;
  english: string;
  pronunciation_slovak: string;
  pronunciation_hungarian: string;
  pronunciation_czech: string;
  pronunciation_german: string;
  pronunciation_french: string;
  pronunciation_english: string;
  category: 'Basic' | 'Development' | 'Growth' | 'Academic' | 'Master';
  difficulty: 'Easy' | 'Medium' | 'Hard';
}

export interface ScrambleSentence {
    id: string;
    slovak: string;
    vietnamese: string;
    words: string[];
}

export interface ChatMessage {
    id: string;
    sender: 'BOT' | 'USER';
    text: string;
    options?: string[];
    isCorrect?: boolean;
}

export interface LanguageCourse {
  id: string;
  title: string;
  level: string;
  description: string;
  price: string;
  duration: string;
  studentsCount: number;
  image: string;
  targetAudience: 'VN_TO_SK' | 'SK_TO_VN';
  color?: string;
}

export type ViewState = 'LIST' | 'READ' | 'PDF_PREVIEW';