'use client';

import { useState, useMemo, use } from 'react';
import { notFound } from 'next/navigation';
import { news, NewsArticle } from '../../mockData';
import Header from '../../../components/Header';
import Footer from '../../../components/Footer';
import { useTheme } from '@/lib/theme-context';
import Image from 'next/image';
import Link from 'next/link';

// Comment type for the comments system
type Comment = {
  id: number;
  author: string;
  avatar: string;
  content: string;
  date: string;
  likes: number;
  replies?: Comment[];
};

type SortOption = 'Newest' | 'Oldest' | 'Most Liked';

// Mock comments data
const mockComments: Comment[] = [
  {
    id: 1,
    author: "Tech Fan",
    avatar: "https://via.placeholder.com/40x40.jpg?text=TF",
    content: "Really interesting analysis! I agree that battery life will be crucial for the success of foldable phones.",
    date: "2024-10-15T10:30:00Z",
    likes: 12,
    replies: [
      {
        id: 2,
        author: "Battery Expert",
        avatar: "https://via.placeholder.com/40x40.jpg?text=BE",
        content: "Agree, but the flexible battery technology is improving rapidly.",
        date: "2024-10-15T11:15:00Z",
        likes: 5
      }
    ]
  },
  {
    id: 3,
    author: "Mobile User",
    avatar: "https://via.placeholder.com/40x40.jpg?text=MU",
    content: "Quality article as always. The future looks bright for foldable technology!",
    date: "2024-10-15T09:45:00Z",
    likes: 8
  },
  {
    id: 4,
    author: "Industry Analyst",
    avatar: "https://via.placeholder.com/40x40.jpg?text=IA",
    content: "Great insights into the challenges ahead. Material durability and hinge mechanisms are still major pain points.",
    date: "2024-10-14T18:20:00Z",
    likes: 15
  }
];

interface NewsDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default function NewsDetail({ params }: NewsDetailPageProps) {
  const { isDark } = useTheme();
  const [comments, setComments] = useState(mockComments);
  const [sortBy, setSortBy] = useState<SortOption>('Newest');
  const [newComment, setNewComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { id } = use(params);
  const articleId = parseInt(id);

  // Find the article
  const article = useMemo(() => {
    return news.find(item => item.id === articleId);
  }, [articleId]);

  if (!article) {
    notFound();
  }

  // Get related articles (same category, different from current)
  const relatedArticles = useMemo(() => {
    return news
      .filter(item => item.id !== articleId && item.category === article.category)
      .slice(0, 4);
  }, [articleId, article.category]);

  // Get author's other articles
  const authorArticles = useMemo(() => {
    return news
      .filter(item => item.id !== articleId && item.author.name === article.author.name)
      .slice(0, 3);
  }, [articleId, article.author.name]);

  // Sort comments
  const sortedComments = useMemo(() => {
    const sorted = [...comments].sort((a, b) => {
      switch (sortBy) {
        case 'Oldest':
          return new Date(a.date).getTime() - new Date(b.date).getTime();
        case 'Most Liked':
          return b.likes - a.likes;
        case 'Newest':
        default:
          return new Date(b.date).getTime() - new Date(a.date).getTime();
      }
    });
    return sorted;
  }, [comments, sortBy]);

  // Handle new comment submission
  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    setIsSubmitting(true);

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));

    const comment: Comment = {
      id: comments.length + 1,
      author: "Anonymous User",
      avatar: "https://via.placeholder.com/40x40.jpg?text=AU",
      content: newComment,
      date: new Date().toISOString(),
      likes: 0
    };

    setComments(prev => [comment, ...prev]);
    setNewComment('');
    setIsSubmitting(false);
  };

  // Handle comment like
  const handleLike = (commentId: number) => {
    setComments(prev => prev.map(comment =>
      comment.id === commentId
        ? { ...comment, likes: comment.likes + 1 }
        : comment
    ));
  };

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  // Format read time
  const formatViews = (views: number) => {
    if (views >= 1000000) {
      return `${(views / 1000000).toFixed(1)}M`;
    } else if (views >= 1000) {
      return `${(views / 1000).toFixed(1)}K`;
    }
    return views.toString();
  };

  // Share functions
  const shareOnTwitter = () => {
    const url = encodeURIComponent(window.location.href);
    const text = encodeURIComponent(article.title);
    window.open(`https://twitter.com/intent/tweet?text=${text}&url=${url}`, '_blank');
  };

  const shareOnFacebook = () => {
    const url = encodeURIComponent(window.location.href);
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}`, '_blank');
  };

  const shareOnLinkedIn = () => {
    const url = encodeURIComponent(window.location.href);
    const title = encodeURIComponent(article.title);
    const summary = encodeURIComponent(article.excerpt);
    window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${url}&title=${title}&summary=${summary}`, '_blank');
  };

  // Render article content with rich formatting
  const renderContent = (content: string) => {
    const lines = content.split('\n\n');

    return lines.map((line, index) => {
      if (line.startsWith('**') && line.endsWith('**')) {
        // Pull quote
        return (
          <blockquote key={index} className={`border-l-4 pl-6 py-4 my-8 italic text-xl ${
            isDark
              ? 'border-blue-400 bg-blue-900/20 text-gray-300'
              : 'border-blue-500 bg-blue-50 text-gray-700'
          }`}>
            {line.replace(/\*\*/g, '')}
          </blockquote>
        );
      }

      if (line.trim() === '') {
        return null;
      }

      return (
        <p key={index} className={`mb-6 leading-8 text-lg ${isDark ? 'text-gray-200' : 'text-gray-700'}`}>
          {line}
        </p>
      );
    });
  };

  return (
    <div className={`min-h-screen ${isDark ? 'bg-slate-900' : 'bg-gradient-to-br from-white via-gray-50 to-gray-100'}`}>
      <Header />

      {/* Article Header with Breadcrumb */}
      <div className={`mt-20 border-b ${
        isDark
          ? 'bg-gray-900/98 backdrop-blur-2xl shadow-2xl shadow-black/30 border-gray-800/60'
          : 'bg-white/98 backdrop-blur-2xl shadow-2xl shadow-black/10 border-gray-200/60'
      }`}>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <nav className="text-sm mb-4">
            <Link
              href="/"
              className={`${isDark ? 'text-white hover:text-blue-300' : 'text-gray-400 hover:text-gray-700'} transition-colors`}
            >
              Home
            </Link>
            <span className={`mx-2 ${isDark ? 'text-white/70' : 'text-gray-500'}`}>/</span>
            <Link
              href="/news"
              className={`${isDark ? 'text-white hover:text-blue-300' : 'text-gray-400 hover:text-gray-700'} transition-colors`}
            >
              News
            </Link>
            <span className={`mx-2 ${isDark ? 'text-white/70' : 'text-gray-500'}`}>/</span>
            <span className={`${isDark ? 'text-white' : 'text-gray-900'} font-medium`}>
              {article.category}
            </span>
          </nav>

          <h1 className={`text-3xl md:text-4xl lg:text-5xl font-bold leading-tight mb-6 ${isDark ? 'text-white' : 'text-gray-900'}`}>
            {article.title}
          </h1>

          {/* Meta Information */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
            <div className="flex items-center space-x-6 mb-4 sm:mb-0">
              <div className="flex items-center space-x-3">
                <Image
                  src={article.author.avatar}
                  alt={article.author.name}
                  width={48}
                  height={48}
                  className="rounded-full"
                />
                <div>
                  <div className={`font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                    {article.author.name}
                  </div>
                  <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                    {formatDate(article.date)}
                  </div>
                </div>
              </div>

              <div className={`flex items-center space-x-4 text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                <span className="flex items-center">
                  <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" />
                  </svg>
                  {article.readTime} min read
                </span>
                <span className="flex items-center">
                  <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                    <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                  {formatViews(article.views)}
                </span>
                <span className="flex items-center">
                  <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10c0 3.866-3.582 7-8 7a8.841 8.841 0 01-4.083-.98L2 17l1.338-3.123C2.493 12.767 2 11.434 2 10c0-3.866 3.582-7 8-7s8 3.134 8 7zM7 9H5v2h2V9zm8 0h-2v2h2V9zM9 9h2v2H9V9z" />
                  </svg>
                  {article.comments}
                </span>
              </div>
            </div>

            {/* Social Share Buttons */}
            <div className="flex items-center space-x-3">
              <span className={`text-sm font-medium mr-3 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Share:</span>
              <button
                onClick={shareOnTwitter}
                className={`p-2 rounded-full transition-all duration-300 hover:scale-105 ${
                  isDark
                    ? 'bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 border border-blue-500/30'
                    : 'bg-blue-500 text-white hover:bg-blue-600'
                }`}
                title="Share on Twitter"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/>
                </svg>
              </button>
              <button
                onClick={shareOnFacebook}
                className={`p-2 rounded-full transition-all duration-300 hover:scale-105 ${
                  isDark
                    ? 'bg-blue-600/20 text-blue-400 hover:bg-blue-600/30 border border-blue-600/30'
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
                title="Share on Facebook"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
              </button>
              <button
                onClick={shareOnLinkedIn}
                className={`p-2 rounded-full transition-all duration-300 hover:scale-105 ${
                  isDark
                    ? 'bg-blue-700/20 text-blue-400 hover:bg-blue-700/30 border border-blue-700/30'
                    : 'bg-blue-700 text-white hover:bg-blue-800'
                }`}
                title="Share on LinkedIn"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Featured Image */}
      <div className="relative h-96 md:h-[500px] lg:h-[600px]">
        <Image
          src={article.image}
          alt={article.title}
          fill
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-8">
          <div className="max-w-4xl mx-auto text-center text-white">
            <span className={`inline-block text-sm font-semibold px-3 py-1 rounded-full mb-4 ${
              isDark
                ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                : 'bg-blue-500 text-white'
            }`}>
              {article.category} • {formatViews(article.views)} views
            </span>
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-4 text-shadow">
              {article.title}
            </h2>
            <p className="text-lg text-gray-200 max-w-3xl mx-auto">
              {article.excerpt}
            </p>
          </div>
        </div>
      </div>

      {/* Article Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <article className={`prose prose-lg max-w-none ${isDark ? 'prose-invert' : ''}`}>
          {renderContent(article.content)}

          {/* Content blocks with images, pull quotes, etc. */}
          {article.contentBlocks && article.contentBlocks.map((block, index) => {
            switch (block.type) {
              case 'pullquote':
                return (
                  <blockquote key={index} className={`border-l-4 pl-6 py-4 my-8 italic text-xl ${
                    isDark
                      ? 'border-blue-400 bg-blue-900/20 text-gray-300'
                      : 'border-blue-500 bg-blue-50 text-gray-700'
                  }`}>
                    {block.content}
                  </blockquote>
                );
              case 'image':
                return (
                  <figure key={index} className="my-8">
                    <Image
                      src={block.src}
                      alt={block.caption}
                      width={800}
                      height={400}
                      className="w-full rounded-lg"
                    />
                    <figcaption className={`text-center mt-2 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                      {block.caption}
                    </figcaption>
                  </figure>
                );
              default:
                return null;
            }
          })}
        </article>

        {/* Article Tags */}
        <div className={`mt-12 pt-8 border-t ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
          <div className="flex flex-wrap gap-2">
            {article.tags.map((tag, index) => (
              <span
                key={index}
                className={`inline-block px-3 py-1 rounded-full text-sm ${
                  isDark
                    ? 'bg-gray-700 text-gray-300'
                    : 'bg-gray-100 text-gray-700'
                }`}
              >
                #{tag}
              </span>
            ))}
          </div>
        </div>

        {/* Author Box */}
        <div className={`mt-12 rounded-lg p-8 ${isDark ? 'bg-gray-800' : 'bg-gray-50'}`}>
          <div className="flex items-start space-x-6">
            <Image
              src={article.author.avatar}
              alt={article.author.name}
              width={80}
              height={80}
              className="rounded-full"
            />
            <div className="flex-1">
              <div className="mb-4">
                <h3 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{article.author.name}</h3>
                <p className={`mt-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>{article.author.bio}</p>
              </div>

              {/* Social Links */}
              {(article.author.social.twitter || article.author.social.linkedin || article.author.social.website) && (
                <div className="flex space-x-4 mb-4">
                  {article.author.social.twitter && (
                    <a
                      href={`https://twitter.com/${article.author.social.twitter}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`transition-colors ${isDark ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-700'}`}
                    >
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/>
                      </svg>
                    </a>
                  )}
                  {article.author.social.linkedin && (
                    <a
                      href={`https://linkedin.com/in/${article.author.social.linkedin}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`transition-colors ${isDark ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-700'}`}
                    >
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                      </svg>
                    </a>
                  )}
                  {article.author.social.website && (
                    <a
                      href={`https://${article.author.social.website}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`transition-colors ${isDark ? 'text-gray-400 hover:text-gray-300' : 'text-gray-600 hover:text-gray-700'}`}
                    >
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M4.083 9h1.946c.089-1.546.383-2.97.837-4.118A6.004 6.004 0 004.083 9zM10 2a8 8 0 100 16 8 8 0 000-16zm0 2c-.076 0-.232.032-.465.262-.238.234-.497.623-.737 1.182-.389.907-.673 2.142-.766 3.556h3.936c-.093-1.414-.377-2.649-.766-3.556-.24-.56-.5-.948-.737-1.182C10.232 4.032 10.076 4 10 4zm3.971 5c-.089-1.546-.383-2.97-.837-4.118A6.004 6.004 0 0115.917 9h-1.946zm-2.003 2H8.032c.093 1.414.377 2.649.766 3.556.24.56.5.948.737 1.182.233.23.389.262.465.262.076 0 .232-.032.465-.262.238-.234.498-.623.737-1.182.389-.907.673-2.142.766-3.556zm1.166 4.118c.454-1.147.748-2.572.837-4.118h1.946a6.004 6.004 0 01-2.783 4.118zm-6.268 0C6.412 13.97 6.118 12.546 6.03 11H4.083a6.004 6.004 0 002.783 4.118z" />
                      </svg>
                    </a>
                  )}
                </div>
              )}

              {/* More articles from this author */}
              {authorArticles.length > 0 && (
                <div>
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-3">More from {article.author.name}</h4>
                  <div className="space-y-2">
                    {authorArticles.map(item => (
                      <Link
                        key={item.id}
                        href={`/news/${item.id}`}
                        className={`block transition-colors ${isDark ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-700'}`}
                      >
                        {item.title}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Related News */}
        {relatedArticles.length > 0 && (
          <div className="mt-12">
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Related Articles</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedArticles.map(item => (
                <div key={item.id} className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
                  <Link href={`/news/${item.id}`}>
                    <div className="relative h-32">
                      <Image
                        src={item.image}
                        alt={item.title}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="p-4">
                      <h4 className="font-semibold text-sm text-gray-900 dark:text-white line-clamp-2 mb-2">
                        {item.title}
                      </h4>
                      <span className="bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-300 text-xs font-semibold px-2 py-1 rounded-full">
                        {item.category}
                      </span>
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Comments Section */}
        <div className={`mt-12 pt-8 border-t ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
          <div className="flex items-center justify-between mb-6">
            <h3 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
              Comments ({sortedComments.length})
            </h3>

            {/* Sort Options */}
            <div className="flex gap-2">
              {(['Newest', 'Oldest', 'Most Liked'] as const).map(option => (
                <button
                  key={option}
                  onClick={() => setSortBy(option)}
                  className={`px-3 py-1 text-sm font-medium rounded-full transition-colors ${
                    sortBy === option
                      ? 'bg-blue-500 text-white'
                      : isDark
                        ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          {/* Add Comment Form */}
          <form onSubmit={handleCommentSubmit} className="mb-8">
            <div className="space-y-4">
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Share your thoughts..."
                className={`w-full p-4 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none ${
                  isDark
                    ? 'border-gray-700 bg-gray-800 text-white placeholder-gray-500'
                    : 'border-gray-300 bg-white text-gray-900 placeholder-gray-500'
                }`}
                rows={4}
                maxLength={500}
              />
              <div className="flex justify-between items-center">
                <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                  {newComment.length}/500 characters
                </span>
                <button
                  type="submit"
                  disabled={isSubmitting || !newComment.trim()}
                  className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {isSubmitting ? 'Posting...' : 'Post Comment'}
                </button>
              </div>
            </div>
          </form>

          {/* Comments List */}
          <div className="space-y-6">
            {sortedComments.map(comment => (
              <div key={comment.id} className={`rounded-lg p-6 ${isDark ? 'bg-gray-800' : 'bg-gray-50'}`}>
                <div className="flex items-start space-x-4">
                  <Image
                    src={comment.avatar}
                    alt={comment.author}
                    width={40}
                    height={40}
                    className="rounded-full"
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        <span className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                          {comment.author}
                        </span>
                        <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                          {new Date(comment.date).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            hour: 'numeric',
                            minute: '2-digit'
                          })}
                        </span>
                      </div>
                      <button
                        onClick={() => handleLike(comment.id)}
                        className={`flex items-center space-x-1 transition-colors ${isDark ? 'text-gray-400 hover:text-red-400' : 'text-gray-500 hover:text-red-500'}`}
                      >
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" />
                        </svg>
                        <span className="text-xs">{comment.likes}</span>
                      </button>
                    </div>
                    <p className={`leading-8 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>{comment.content}</p>

                    {/* Replies */}
                    {comment.replies && comment.replies.map(reply => (
                      <div key={reply.id} className={`mt-4 ml-8 rounded-lg p-4 ${isDark ? 'bg-gray-700' : 'bg-white'}`}>
                        <div className="flex items-start space-x-3">
                          <Image
                            src={reply.avatar}
                            alt={reply.author}
                            width={32}
                            height={32}
                            className="rounded-full"
                          />
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-1">
                              <div className="flex items-center space-x-2">
                                <span className={`font-semibold text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>
                                  {reply.author}
                                </span>
                                <span className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                                  {new Date(reply.date).toLocaleDateString('en-US', {
                                    month: 'short',
                                    day: 'numeric',
                                    hour: 'numeric',
                                    minute: '2-digit'
                                  })}
                                </span>
                              </div>
                            </div>
                            <p className={`text-sm leading-8 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>{reply.content}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
