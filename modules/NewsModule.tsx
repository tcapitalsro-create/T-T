import React, { useState, useEffect } from 'react';
import { MOCK_ARTICLES, MOCK_EVENTS, MOCK_DIRECTORY, MOCK_RIDES } from '../constants';
import { Article, AdminProps, DirectoryItem } from '../types';
import { ArticleView } from '../components/ArticleView';
import { PDFTemplate } from '../components/PDFTemplate';
import { Eye, Clock, Plus, Edit2, Trash2, Calendar, MapPin, CloudSun, BarChart2, Radio, Moon, Store, Star, Phone, CheckCircle2, XCircle, Car, User, Box, ChevronLeft, ChevronRight, LayoutGrid } from 'lucide-react';

export const NewsModule: React.FC<AdminProps> = ({ isAdmin }) => {
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [showPDF, setShowPDF] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  
  // Feature: Directory & Rideshare State
  const [activeView, setActiveView] = useState<'NEWS' | 'DIRECTORY' | 'RIDES' | 'CALENDAR'>('NEWS');
  const [directoryFilter, setDirectoryFilter] = useState<'All' | 'Bistro' | 'Grocery' | 'Service'>('All');

  // Feature: Calendar State
  const [calendarDate, setCalendarDate] = useState(new Date());
  const [selectedDateEvents, setSelectedDateEvents] = useState<string | null>(null);

  // Poll State
  const [hasVoted, setHasVoted] = useState(false);
  const [pollResults, setPollResults] = useState([
      { id: 'pho', label: 'Phở Bò', votes: 45 },
      { id: 'bun', label: 'Bún Bò Huế', votes: 30 },
      { id: 'mi', label: 'Bánh Mì', votes: 25 },
  ]);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Time formatters
  const formatTime = (date: Date, timeZone: string) => {
      return date.toLocaleTimeString('en-GB', { timeZone, hour: '2-digit', minute: '2-digit' });
  };

  const handleVote = (id: string) => {
      if (hasVoted) return;
      setPollResults(prev => prev.map(item => 
          item.id === id ? { ...item, votes: item.votes + 1 } : item
      ));
      setHasVoted(true);
  };

  const totalVotes = pollResults.reduce((acc, item) => acc + item.votes, 0);

  // Feature: Mock Lunar Calendar Data
  const getLunarDate = () => {
      const day = currentTime.getDate();
      // Simple mock offset for demo purposes (usually Lunar is ~1 month behind)
      const lunarDay = (day > 15) ? day - 15 : day + 15; 
      const lunarMonth = currentTime.getMonth() + 1; // Keeping month simple for demo
      return { day: lunarDay, month: lunarMonth, year: 'Giáp Thìn (Dragon)' };
  };
  const lunar = getLunarDate();

  const filteredDirectory = MOCK_DIRECTORY.filter(item => directoryFilter === 'All' || item.type === directoryFilter);

  // Calendar Logic
  const getDaysInMonth = (date: Date) => {
      const year = date.getFullYear();
      const month = date.getMonth();
      const days = new Date(year, month + 1, 0).getDate();
      const firstDay = new Date(year, month, 1).getDay();
      return { days, firstDay: firstDay === 0 ? 6 : firstDay - 1 }; // Adjust for Monday start
  };

  const changeMonth = (delta: number) => {
      setCalendarDate(new Date(calendarDate.getFullYear(), calendarDate.getMonth() + delta, 1));
  };

  const { days: daysInMonth, firstDay: startDay } = getDaysInMonth(calendarDate);
  const monthName = calendarDate.toLocaleString('default', { month: 'long', year: 'numeric' });

  // Mock checking if event exists on a day (simplified matching)
  const hasEvent = (day: number) => {
      // Mock logic: Matches if event date string starts with month short name (e.g. 'Feb')
      // and day matches. Very simplified for demo.
      const currentMonthShort = calendarDate.toLocaleString('default', { month: 'short' });
      return MOCK_EVENTS.some(e => e.date.startsWith(`${currentMonthShort} ${day}`));
  };

  if (showPDF && selectedArticle) {
    return <PDFTemplate article={selectedArticle} onClose={() => setShowPDF(false)} />;
  }

  if (selectedArticle) {
    return (
      <ArticleView 
        article={selectedArticle} 
        onBack={() => setSelectedArticle(null)} 
        onPrintPreview={() => setShowPDF(true)}
      />
    );
  }

  return (
    <div className="flex flex-col min-h-full">
      {/* Feature: Breaking News Ticker */}
      <div className="bg-red-600 text-white text-sm font-bold py-2 overflow-hidden whitespace-nowrap relative flex items-center">
          <div className="bg-red-800 px-4 py-2 absolute left-0 z-10 flex items-center gap-2 uppercase tracking-wider text-xs">
              <Radio className="w-3 h-3 animate-pulse" /> Breaking
          </div>
          <div className="animate-marquee inline-block pl-32">
              <span className="mx-4">• New visa regulations effective immediately •</span>
              <span className="mx-4">• Cultural Festival in Košice postponed to next Saturday •</span>
              <span className="mx-4">• Vietnamese delegation visiting Bratislava next week •</span>
              <span className="mx-4">• Special Report: The rise of Pho Bistros in Europe •</span>
          </div>
      </div>

      <div className="p-8 max-w-7xl mx-auto w-full">
        {/* HEADER WITH DUAL CLOCK FEATURE */}
        <header className="mb-12 border-b border-black pb-4 flex flex-col md:flex-row justify-between items-end gap-6">
            <div>
            <h1 className="text-6xl font-display font-bold text-gray-900 mb-2 uppercase">T&T News</h1>
            <div className="flex flex-col md:flex-row md:items-end gap-2">
                <p className="text-xl font-serif italic text-gray-500">The premier source for the Vietnamese community in Europe.</p>
            </div>
            </div>
            
            <div className="flex gap-2 bg-gray-100 p-1 rounded-lg flex-wrap">
                <button 
                    onClick={() => setActiveView('NEWS')}
                    className={`px-4 py-2 rounded text-xs font-bold transition-all ${activeView === 'NEWS' ? 'bg-white shadow text-black' : 'text-gray-500 hover:text-black'}`}
                >
                    News
                </button>
                <button 
                    onClick={() => setActiveView('CALENDAR')}
                    className={`px-4 py-2 rounded text-xs font-bold transition-all flex items-center gap-2 ${activeView === 'CALENDAR' ? 'bg-white shadow text-black' : 'text-gray-500 hover:text-black'}`}
                >
                    <Calendar className="w-3 h-3" /> Events
                </button>
                <button 
                    onClick={() => setActiveView('DIRECTORY')}
                    className={`px-4 py-2 rounded text-xs font-bold transition-all flex items-center gap-2 ${activeView === 'DIRECTORY' ? 'bg-white shadow text-black' : 'text-gray-500 hover:text-black'}`}
                >
                    <Store className="w-3 h-3" /> Directory
                </button>
                <button 
                    onClick={() => setActiveView('RIDES')}
                    className={`px-4 py-2 rounded text-xs font-bold transition-all flex items-center gap-2 ${activeView === 'RIDES' ? 'bg-white shadow text-black' : 'text-gray-500 hover:text-black'}`}
                >
                    <Car className="w-3 h-3" /> Spolujazda
                </button>
            </div>
        </header>

        {/* Feature: Event Calendar */}
        {activeView === 'CALENDAR' && (
            <div className="mb-12 animate-in fade-in slide-in-from-top-4">
                <div className="bg-white p-8 rounded-lg border border-gray-200 shadow-sm flex flex-col md:flex-row gap-8">
                    <div className="flex-1">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-display font-bold uppercase">{monthName}</h2>
                            <div className="flex gap-2">
                                <button onClick={() => changeMonth(-1)} className="p-2 hover:bg-gray-100 rounded-full"><ChevronLeft className="w-5 h-5"/></button>
                                <button onClick={() => changeMonth(1)} className="p-2 hover:bg-gray-100 rounded-full"><ChevronRight className="w-5 h-5"/></button>
                            </div>
                        </div>
                        <div className="grid grid-cols-7 gap-2 text-center text-xs font-bold text-gray-400 uppercase mb-2">
                            <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
                        </div>
                        <div className="grid grid-cols-7 gap-2">
                            {Array.from({ length: startDay }).map((_, i) => (
                                <div key={`empty-${i}`} className="aspect-square"></div>
                            ))}
                            {Array.from({ length: daysInMonth }).map((_, i) => {
                                const day = i + 1;
                                const isEvent = hasEvent(day);
                                return (
                                    <button 
                                        key={day} 
                                        onClick={() => setSelectedDateEvents(isEvent ? `${monthName} ${day}` : null)}
                                        className={`aspect-square rounded-lg flex flex-col items-center justify-center relative transition-colors
                                            ${isEvent ? 'bg-editorial-accent text-white hover:bg-red-800' : 'bg-gray-50 text-gray-700 hover:bg-gray-100'}
                                        `}
                                    >
                                        <span className="text-sm font-bold">{day}</span>
                                        {isEvent && <span className="w-1.5 h-1.5 bg-white rounded-full mt-1"></span>}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                    
                    <div className="w-full md:w-80 bg-gray-50 rounded-lg p-6 border border-gray-100">
                        <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                            <Calendar className="w-5 h-5 text-gray-500" /> Upcoming Events
                        </h3>
                        <div className="space-y-4">
                            {MOCK_EVENTS.map(event => (
                                <div key={event.id} className="bg-white p-4 rounded border border-gray-200 shadow-sm">
                                    <div className="flex justify-between items-start mb-2">
                                        <span className="font-bold text-red-600 text-xs uppercase">{event.date}</span>
                                        <span className="bg-gray-100 text-gray-600 text-[10px] px-2 py-0.5 rounded-full">{event.type}</span>
                                    </div>
                                    <h4 className="font-bold text-sm mb-1">{event.title}</h4>
                                    <div className="flex items-center gap-1 text-xs text-gray-500">
                                        <MapPin className="w-3 h-3" /> {event.location}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        )}

        {/* Feature: Directory Section */}
        {activeView === 'DIRECTORY' && (
            <div className="mb-12 animate-in fade-in slide-in-from-top-4">
                <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-2xl font-display font-bold">Trusted Community Businesses</h2>
                        <div className="flex gap-2">
                            {(['All', 'Bistro', 'Grocery', 'Service'] as const).map(type => (
                                <button 
                                    key={type}
                                    onClick={() => setDirectoryFilter(type)}
                                    className={`px-3 py-1 rounded-full text-xs font-bold transition-colors ${directoryFilter === type ? 'bg-editorial-accent text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                                >
                                    {type}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        {filteredDirectory.map(item => (
                            <div key={item.id} className="border border-gray-200 p-4 rounded hover:border-editorial-accent transition-colors group">
                                <div className="flex justify-between items-start mb-2">
                                    <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">{item.type}</span>
                                    {item.isOpen ? (
                                        <span className="text-[10px] text-green-600 font-bold flex items-center gap-1"><CheckCircle2 className="w-3 h-3"/> Open</span>
                                    ) : (
                                        <span className="text-[10px] text-red-500 font-bold flex items-center gap-1"><XCircle className="w-3 h-3"/> Closed</span>
                                    )}
                                </div>
                                <h3 className="font-bold text-lg leading-tight mb-1">{item.name}</h3>
                                <p className="text-sm text-gray-500 mb-3 flex items-start gap-1"><MapPin className="w-3 h-3 mt-0.5 shrink-0" /> {item.address}</p>
                                <div className="flex justify-between items-center border-t border-gray-100 pt-3">
                                    <div className="flex text-yellow-400">
                                        <Star className="w-3 h-3 fill-current" />
                                        <span className="text-xs font-bold text-gray-600 ml-1">{item.rating}</span>
                                    </div>
                                    <a href={`tel:${item.phone}`} className="text-editorial-accent hover:bg-red-50 p-1.5 rounded-full transition-colors"><Phone className="w-4 h-4" /></a>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        )}

        {/* Feature: Rideshare Section */}
        {activeView === 'RIDES' && (
            <div className="mb-12 animate-in fade-in slide-in-from-top-4">
                <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-2xl font-display font-bold flex items-center gap-2">
                            <Car className="w-6 h-6 text-editorial-accent" /> Community Ride Share
                        </h2>
                        {isAdmin && <button className="bg-editorial-black text-white px-4 py-2 rounded text-sm font-bold">Post Ride</button>}
                    </div>
                    <div className="grid grid-cols-1 gap-4">
                        {MOCK_RIDES.map(ride => (
                            <div key={ride.id} className="border border-gray-200 p-4 rounded-lg flex items-center justify-between hover:bg-gray-50 transition-colors">
                                <div className="flex items-center gap-6">
                                    <div className="text-center w-16">
                                        <span className="block text-2xl font-bold font-display text-gray-900">{ride.date.split(' ')[1]}</span>
                                        <span className="block text-xs uppercase text-gray-500 font-bold">{ride.date.split(' ')[0]}</span>
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2 font-bold text-lg">
                                            {ride.from} <span className="text-gray-400 text-sm">➝</span> {ride.to}
                                        </div>
                                        <div className="flex items-center gap-3 text-xs text-gray-500 mt-1">
                                            <span className="flex items-center gap-1"><User className="w-3 h-3"/> {ride.driver}</span>
                                            <span className="flex items-center gap-1">
                                                {ride.type === 'Person' ? <User className="w-3 h-3"/> : <Box className="w-3 h-3"/>} 
                                                {ride.type}
                                            </span>
                                            <span className={`px-2 py-0.5 rounded ${ride.seats > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                                {ride.seats} seats left
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <span className="block text-xl font-bold text-editorial-accent">{ride.price}</span>
                                    <button className="text-xs border border-gray-300 px-3 py-1 rounded mt-1 hover:bg-gray-800 hover:text-white transition-colors">Contact</button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        )}

        {/* Featured Article - Layout imitation of NYT/Editorial style */}
        {activeView === 'NEWS' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
            
            {/* Main Content Column */}
            <div className="lg:col-span-8 space-y-16">
                {[
                  'News & Community',
                  'Careers & Business',
                  'Legal & Finance',
                  'Technology & Digital Services',
                  'Education & Personal Development'
                ].map((category) => {
                    const articles = MOCK_ARTICLES.filter(a => a.category === category);
                    if (articles.length === 0) return null;

                    return (
                        <div key={category} className="animate-in fade-in slide-in-from-bottom-4 duration-700">
                            <div className="flex items-center gap-3 mb-6 border-b border-black/10 pb-2">
                                <div className="w-1.5 h-6 bg-editorial-accent"></div>
                                <h2 className="text-2xl font-display font-bold uppercase tracking-wider text-gray-900">{category}</h2>
                            </div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-10">
                                {articles.map((article, idx) => (
                                    <div key={article.id} className="cursor-pointer group flex flex-col h-full" onClick={() => setSelectedArticle(article)}>
                                        <div className="overflow-hidden mb-4 rounded border border-gray-100 aspect-[3/2] relative">
                                            {isAdmin && (
                                                <button className="absolute top-2 right-2 p-1.5 bg-white/90 rounded-full shadow-sm hover:text-blue-600 z-10 opacity-0 group-hover:opacity-100 transition-opacity" onClick={(e) => e.stopPropagation()}>
                                                    <Edit2 className="w-3 h-3" />
                                                </button>
                                            )}
                                            <img src={article.coverImage} alt={article.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                                        </div>
                                        <div className="flex-1 flex flex-col">
                                            <h3 className="text-xl font-bold font-display leading-tight mb-3 group-hover:text-editorial-accent transition-colors">
                                                {article.title}
                                            </h3>
                                            <p className="font-serif text-gray-600 text-sm leading-relaxed mb-4 line-clamp-3 flex-1">
                                                {article.excerpt}
                                            </p>
                                            <div className="flex items-center justify-between text-xs text-gray-400 font-medium border-t border-gray-100 pt-3 mt-auto">
                                                <span className="text-gray-900">{article.author}</span>
                                                <div className="flex items-center gap-3">
                                                    <span>{article.date}</span>
                                                    <span>{article.readTime}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>
            
            {/* Sidebar Column: Events & Quick News */}
            <div className="lg:col-span-4 flex flex-col gap-8 border-l border-gray-200 pl-8">
                
                {/* Feature: Lunar Calendar Widget */}
                <div className="bg-editorial-black text-white p-6 rounded-lg relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-10">
                        <Moon className="w-24 h-24" />
                    </div>
                    <div className="relative z-10">
                        <div className="flex items-center gap-2 mb-4 text-yellow-500">
                            <Moon className="w-5 h-5" />
                            <h3 className="font-bold text-sm uppercase tracking-widest">Lịch Âm (Lunar)</h3>
                        </div>
                        <div className="flex items-end gap-2 mb-2">
                            <span className="text-5xl font-display font-bold">{lunar.day}</span>
                            <span className="text-xl font-serif text-gray-400 mb-2">/ {lunar.month}</span>
                        </div>
                        <div className="text-sm font-bold text-gray-300 mb-4">{lunar.year}</div>
                        <div className="border-t border-gray-700 pt-3 text-xs text-gray-400 space-y-1">
                            <div className="flex justify-between">
                                <span>Good Hours:</span>
                                <span className="text-white">7-9am, 1-3pm</span>
                            </div>
                            <div className="flex justify-between">
                                <span>Zodiac:</span>
                                <span className="text-white">Dragon</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Feature 2: Community Events Widget */}
                <div className="bg-editorial-paper p-6 rounded-lg border border-gray-200">
                    <div className="flex items-center gap-2 mb-4">
                        <Calendar className="w-5 h-5 text-editorial-accent" />
                        <h3 className="font-bold text-sm uppercase tracking-widest">Community Events</h3>
                    </div>
                    <div className="space-y-4">
                        {MOCK_EVENTS.map(event => (
                            <div key={event.id} className="flex gap-3 items-start group cursor-pointer">
                                <div className="bg-white border border-gray-200 rounded p-2 text-center min-w-[3.5rem] group-hover:border-editorial-accent transition-colors">
                                    <span className="block text-xs font-bold text-gray-400 uppercase">{event.date.split(' ')[0]}</span>
                                    <span className="block text-xl font-display font-bold text-gray-900">{event.date.split(' ')[1]}</span>
                                </div>
                                <div>
                                    <h4 className="font-bold text-sm leading-tight mb-1 group-hover:text-editorial-accent">{event.title}</h4>
                                    <div className="flex items-center gap-1 text-xs text-gray-500">
                                        <Clock className="w-3 h-3" /> {event.time}
                                    </div>
                                    <div className="flex items-center gap-1 text-xs text-gray-500">
                                        <MapPin className="w-3 h-3" /> {event.location}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                    <button className="w-full mt-4 text-xs font-bold text-center text-gray-400 hover:text-black uppercase tracking-wide border-t border-gray-200 pt-3">
                        View Calendar
                    </button>
                </div>

                {/* Feature: Community Poll */}
                <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
                    <div className="flex items-center gap-2 mb-4 text-editorial-accent">
                        <BarChart2 className="w-5 h-5" />
                        <h3 className="font-bold text-sm uppercase tracking-widest">Weekly Poll</h3>
                    </div>
                    <h4 className="font-bold font-display text-lg mb-4">Best Vietnamese Food in Winter?</h4>
                    <div className="space-y-3">
                        {pollResults.map(item => {
                            const percent = Math.round((item.votes / totalVotes) * 100) || 0;
                            return (
                                <div key={item.id} className="relative">
                                    {hasVoted ? (
                                        <div className="mb-1">
                                            <div className="flex justify-between text-sm mb-1">
                                                <span className="font-bold">{item.label}</span>
                                                <span className="text-gray-500">{percent}%</span>
                                            </div>
                                            <div className="w-full bg-gray-100 rounded-full h-2">
                                                <div className="bg-editorial-accent h-2 rounded-full transition-all duration-1000" style={{ width: `${percent}%` }}></div>
                                            </div>
                                        </div>
                                    ) : (
                                        <button 
                                            onClick={() => handleVote(item.id)}
                                            className="w-full text-left p-3 border border-gray-200 rounded hover:bg-gray-50 hover:border-editorial-accent transition-colors text-sm font-medium"
                                        >
                                            {item.label}
                                        </button>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                    <p className="text-xs text-gray-400 mt-4 text-center">
                        {totalVotes} votes • {hasVoted ? 'Thanks for voting!' : 'Click to vote'}
                    </p>
                </div>
            </div>
        </div>
        )}
      </div>
      <style>{`
        @keyframes marquee {
            0% { transform: translateX(0); }
            100% { transform: translateX(-100%); }
        }
        .animate-marquee {
            animation: marquee 20s linear infinite;
        }
      `}</style>
    </div>
  );
};