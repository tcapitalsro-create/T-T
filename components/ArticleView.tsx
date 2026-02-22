import React, { useState, useEffect } from 'react';
import { Article, Comment } from '../types';
import { Printer, ArrowLeft, Share2, Bookmark, MessageCircle, Send, Volume2, StopCircle, Type } from 'lucide-react';

interface ArticleViewProps {
  article: Article;
  onBack: () => void;
  onPrintPreview: () => void;
}

export const ArticleView: React.FC<ArticleViewProps> = ({ article, onBack, onPrintPreview }) => {
  const [comments, setComments] = useState<Comment[]>(article.comments || []);
  const [newComment, setNewComment] = useState('');
  const [isReading, setIsReading] = useState(false);
  const [speechSynthesisInstance, setSpeechSynthesisInstance] = useState<SpeechSynthesisUtterance | null>(null);

  // Feature: Font Size Adjustment
  const [fontSize, setFontSize] = useState(18); // Default px

  // Stop speaking when unmounting or leaving view
  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  const handlePostComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    const comment: Comment = {
      id: `nc-${Date.now()}`,
      author: 'You', // In a real app, this would be current user
      content: newComment,
      date: 'Just now',
      avatar: 'ME'
    };

    setComments([...comments, comment]);
    setNewComment('');
  };

  const handleSpeak = () => {
    if (isReading) {
      window.speechSynthesis.cancel();
      setIsReading(false);
      return;
    }

    const tempDiv = document.createElement("div");
    tempDiv.innerHTML = article.content;
    const textToRead = `${article.title}. ${article.excerpt}. ${tempDiv.textContent || tempDiv.innerText || ""}`;

    const utterance = new SpeechSynthesisUtterance(textToRead);
    utterance.lang = 'en-US'; // Defaulting to EN for demo, ideally detect content lang
    utterance.rate = 0.9;
    
    utterance.onend = () => setIsReading(false);
    
    setSpeechSynthesisInstance(utterance);
    window.speechSynthesis.speak(utterance);
    setIsReading(true);
  };

  const adjustFontSize = (delta: number) => {
      setFontSize(prev => Math.min(Math.max(prev + delta, 14), 28));
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white min-h-screen border-x border-gray-100 shadow-sm">
      {/* Navigation Toolbar */}
      <div className="flex justify-between items-center mb-8 sticky top-0 bg-white/95 backdrop-blur py-4 border-b border-gray-100 z-10">
        <button onClick={onBack} className="flex items-center text-gray-500 hover:text-black transition-colors">
          <ArrowLeft className="w-5 h-5 mr-2" />
          <span className="font-medium">Back to News</span>
        </button>
        
        <div className="flex gap-3">
          {/* Feature: Font Size Controls */}
          <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1 mr-2">
              <button 
                onClick={() => adjustFontSize(-2)} 
                className="p-1 hover:bg-white rounded text-gray-600 font-serif text-xs px-2"
                title="Decrease Font"
              >
                  A-
              </button>
              <Type className="w-4 h-4 text-gray-400" />
              <button 
                onClick={() => adjustFontSize(2)} 
                className="p-1 hover:bg-white rounded text-gray-600 font-serif text-lg px-2"
                title="Increase Font"
              >
                  A+
              </button>
          </div>

          <button 
             onClick={handleSpeak}
             className={`p-2 rounded-full transition-colors flex items-center gap-2 ${isReading ? 'bg-editorial-accent text-white animate-pulse' : 'hover:bg-gray-100 text-gray-600'}`}
             title={isReading ? "Stop Reading" : "Listen to Article"}
          >
            {isReading ? <StopCircle className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
            {isReading && <span className="text-xs font-bold pr-2">Playing...</span>}
          </button>
          <button className="p-2 hover:bg-gray-100 rounded-full text-gray-600">
            <Bookmark className="w-5 h-5" />
          </button>
          <button className="p-2 hover:bg-gray-100 rounded-full text-gray-600">
            <Share2 className="w-5 h-5" />
          </button>
          <button 
            onClick={onPrintPreview}
            className="flex items-center gap-2 bg-editorial-black text-white px-4 py-2 rounded-md hover:bg-gray-800 transition-colors shadow-lg"
          >
            <Printer className="w-4 h-4" />
            <span className="text-sm font-medium">Magazine PDF</span>
          </button>
        </div>
      </div>

      {/* Article Content */}
      <article>
        <div className="flex items-center gap-3 text-sm text-editorial-accent font-bold tracking-widest uppercase mb-4">
          <span>{article.category}</span>
          <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
          <span className="text-gray-500 font-normal normal-case">{article.readTime} read</span>
        </div>

        <h1 className="text-4xl md:text-5xl font-display font-bold text-gray-900 leading-tight mb-6">
          {article.title}
        </h1>

        <div className="flex items-center justify-between border-y border-gray-200 py-4 mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gray-200 rounded-full overflow-hidden">
               <img src={`https://ui-avatars.com/api/?name=${article.author}&background=random`} alt={article.author} />
            </div>
            <div>
              <p className="font-medium text-gray-900 font-serif italic">{article.author}</p>
              <p className="text-xs text-gray-500">{article.date}</p>
            </div>
          </div>
        </div>

        <div className="w-full h-64 md:h-96 mb-10 overflow-hidden rounded-sm bg-gray-100">
          <img src={article.coverImage} alt={article.title} className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-700" />
        </div>

        <div 
          className="prose prose-lg prose-headings:font-display prose-p:font-serif prose-blockquote:border-l-editorial-accent max-w-none text-gray-800 transition-all duration-200"
          style={{ fontSize: `${fontSize}px` }}
          dangerouslySetInnerHTML={{ __html: article.content }} 
        />
      </article>

      {/* Footer Area */}
      <div className="mt-16 pt-8 border-t border-gray-200">
        <h3 className="font-sans font-bold text-gray-900 mb-4">About the Platform</h3>
        <p className="text-gray-600 text-sm leading-relaxed max-w-md">
          T&T News provides independent, high-quality journalism for the Vietnamese diaspora in Europe. 
          We bridge cultures through insightful analysis and community stories.
        </p>
      </div>

      {/* COMMENTS SECTION */}
      <div className="mt-16 bg-gray-50 p-6 md:p-10 rounded-xl">
          <div className="flex items-center gap-2 mb-8">
              <MessageCircle className="w-6 h-6 text-editorial-accent" />
              <h3 className="font-bold text-xl font-display">Community Discussion</h3>
              <span className="bg-gray-200 text-gray-600 text-xs font-bold px-2 py-0.5 rounded-full">{comments.length}</span>
          </div>

          <form onSubmit={handlePostComment} className="mb-10 relative">
              <textarea 
                  className="w-full p-4 pr-12 rounded-lg border border-gray-200 focus:border-editorial-accent focus:ring-0 resize-none min-h-[100px] text-sm"
                  placeholder="Share your thoughts on this topic..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
              />
              <button 
                type="submit"
                disabled={!newComment.trim()}
                className="absolute bottom-3 right-3 p-2 bg-editorial-black text-white rounded-full hover:bg-gray-800 disabled:bg-gray-300 transition-colors"
              >
                  <Send className="w-4 h-4" />
              </button>
          </form>

          <div className="space-y-6">
              {comments.length === 0 ? (
                  <p className="text-center text-gray-400 italic text-sm py-4">No comments yet. Be the first to start the conversation!</p>
              ) : (
                  comments.map(comment => (
                      <div key={comment.id} className="flex gap-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
                          <div className="w-10 h-10 rounded-full bg-editorial-accent/10 flex items-center justify-center text-editorial-accent font-bold text-sm shrink-0 border border-editorial-accent/20">
                              {comment.avatar || comment.author.substring(0,2).toUpperCase()}
                          </div>
                          <div className="flex-1 bg-white p-4 rounded-lg shadow-sm border border-gray-100">
                              <div className="flex justify-between items-start mb-2">
                                  <span className="font-bold text-sm text-gray-900">{comment.author}</span>
                                  <span className="text-xs text-gray-400">{comment.date}</span>
                              </div>
                              <p className="text-sm text-gray-700 leading-relaxed font-serif">{comment.content}</p>
                          </div>
                      </div>
                  ))
              )}
          </div>
      </div>
    </div>
  );
};