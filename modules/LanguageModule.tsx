import React, { useState, useRef, useEffect } from 'react';
import { MOCK_VOCABULARY, MOCK_COURSES, MOCK_CHAT } from '../constants';
import { AdminProps, VocabularyItem, ScrambleSentence, ChatMessage } from '../types';
import { UI_TEXT } from '../translations';
import { Search, Book, Layers, Volume2, Plus, ChevronLeft, ChevronRight, GraduationCap, Users, Clock, Star, Mic, Square, Play, Brain, CheckCircle2, XCircle, RotateCcw, Puzzle, Check, MessageSquare, LayoutGrid, Globe } from 'lucide-react';

type ViewMode = 'COURSES' | 'DICTIONARY' | 'FLASHCARDS' | 'QUIZ' | 'PRACTICE' | 'CHAT' | 'MEMORY';

// Defining available languages
const TARGET_LANGUAGES = [
    { code: 'slovak', label: '🇸🇰 Slovak' },
    { code: 'hungarian', label: '🇭🇺 Hungarian' },
    { code: 'czech', label: '🇨🇿 Czech' },
    { code: 'german', label: '🇩🇪 German' },
    { code: 'french', label: '🇫🇷 French' },
    { code: 'english', label: '🇬🇧 English' },
] as const;

type TargetLang = typeof TARGET_LANGUAGES[number]['code'];

export const LanguageModule: React.FC<AdminProps> = ({ isAdmin, lang }) => {
  const [viewMode, setViewMode] = useState<ViewMode>('COURSES');
  const [searchTerm, setSearchTerm] = useState('');
  
  // Target Language Switcher State
  const [targetLang, setTargetLang] = useState<TargetLang>('slovak');

  // Filtering Categories
  const [filterCategory, setFilterCategory] = useState<string>('All');
  const categories = ['All', 'Basic', 'Development', 'Growth', 'Academic', 'Master'];

  // Flashcard state
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  // Saved Words State
  const [savedWordIds, setSavedWordIds] = useState<string[]>([]);
  const [showSavedOnly, setShowSavedOnly] = useState(false);

  // Voice Recorder
  const [isRecording, setIsRecording] = useState(false);
  const [audioURL, setAudioURL] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  // Quiz Mode
  const [quizScore, setQuizScore] = useState(0);
  const [quizQuestionIndex, setQuizQuestionIndex] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);

  // Scramble Game State (Multilingual support added)
  const SCRAMBLE_SENTENCES: Record<TargetLang, { s: string, v: string, words: string[] }> = {
      slovak: { s: 'Ako sa máš?', v: 'Bạn có khỏe không', words: ['không', 'Bạn', 'khỏe', 'có'] },
      hungarian: { s: 'Hogy vagy?', v: 'Bạn có khỏe không', words: ['không', 'Bạn', 'khỏe', 'có'] },
      czech: { s: 'Jak se máš?', v: 'Bạn có khỏe không', words: ['không', 'Bạn', 'khỏe', 'có'] },
      german: { s: 'Wie geht es dir?', v: 'Bạn có khỏe không', words: ['không', 'Bạn', 'khỏe', 'có'] },
      french: { s: 'Comment ça va?', v: 'Bạn có khỏe không', words: ['không', 'Bạn', 'khỏe', 'có'] },
      english: { s: 'How are you?', v: 'Bạn có khỏe không', words: ['không', 'Bạn', 'khỏe', 'có'] }
  };
  const scrambleData = SCRAMBLE_SENTENCES[targetLang];
  const [userSentence, setUserSentence] = useState<string[]>([]);
  const [isSentenceCorrect, setIsSentenceCorrect] = useState<boolean | null>(null);

  // Chat Simulator State
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>(MOCK_CHAT);

  // Memory Game State
  const [memoryCards, setMemoryCards] = useState<{ id: string; content: string; pairId: string; isFlipped: boolean; isMatched: boolean }[]>([]);
  const [flippedCards, setFlippedCards] = useState<number[]>([]);
  
  const handleChatReply = (text: string) => {
      const newUserMsg: ChatMessage = { id: `u-${Date.now()}`, sender: 'USER', text };
      setChatHistory(prev => [...prev, newUserMsg]);
      
      // Simulate bot reply
      setTimeout(() => {
          let botText = "Rozumiem. (I understand.)";
          if (text.includes('lekár')) botText = "Máte kartičku poistenca? (Do you have insurance card?)";
          else if (text.includes('prác')) botText = "Aké máte skúsenosti? (What experience do you have?)";
          
          const newBotMsg: ChatMessage = { 
              id: `b-${Date.now()}`, 
              sender: 'BOT', 
              text: botText,
              options: ['Áno, mám.', 'Nie, nemám.', 'Čo to je?']
          };
          setChatHistory(prev => [...prev, newBotMsg]);
      }, 1000);
  };

  const t = UI_TEXT[lang].language;

  const filteredVocab = MOCK_VOCABULARY.filter(item => {
    // Dynamically search in Vietnamese AND the selected Target Language
    const targetWord = item[targetLang as keyof VocabularyItem] as string;
    const matchesSearch = item.vietnamese.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          (targetWord && targetWord.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = filterCategory === 'All' || item.category === filterCategory;
    const matchesSaved = !showSavedOnly || savedWordIds.includes(item.id);

    return matchesSearch && matchesCategory && matchesSaved;
  });

  const toggleSaveWord = (id: string) => {
      if (savedWordIds.includes(id)) {
          setSavedWordIds(prev => prev.filter(wId => wId !== id));
      } else {
          setSavedWordIds(prev => [...prev, id]);
      }
  };

  const handleNextCard = () => {
    setIsFlipped(false);
    setCurrentCardIndex((prev) => (prev + 1) % filteredVocab.length);
    setAudioURL(null);
  };

  const handlePrevCard = () => {
    setIsFlipped(false);
    setCurrentCardIndex((prev) => (prev - 1 + filteredVocab.length) % filteredVocab.length);
    setAudioURL(null);
  };

  const startRecording = async () => {
      try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          mediaRecorderRef.current = new MediaRecorder(stream);
          chunksRef.current = [];

          mediaRecorderRef.current.ondataavailable = (e) => {
              chunksRef.current.push(e.data);
          };

          mediaRecorderRef.current.onstop = () => {
              const blob = new Blob(chunksRef.current, { type: 'audio/ogg; codecs=opus' });
              const url = window.URL.createObjectURL(blob);
              setAudioURL(url);
          };

          mediaRecorderRef.current.start();
          setIsRecording(true);
      } catch (err) {
          console.error("Mic access denied", err);
          alert("Could not access microphone.");
      }
  };

  const stopRecording = () => {
      if (mediaRecorderRef.current && isRecording) {
          mediaRecorderRef.current.stop();
          setIsRecording(false);
      }
  };

  // Quiz Logic
  const getQuizOptions = (correctItem: VocabularyItem) => {
      const otherItems = MOCK_VOCABULARY.filter(i => i.id !== correctItem.id);
      const shuffled = otherItems.sort(() => 0.5 - Math.random()).slice(0, 3);
      return [...shuffled, correctItem].sort(() => 0.5 - Math.random());
  };

  const handleQuizAnswer = (answer: string) => {
      if (selectedAnswer) return; 
      setSelectedAnswer(answer);
      
      const isCorrect = answer === filteredVocab[quizQuestionIndex].vietnamese;
      if (isCorrect) setQuizScore(prev => prev + 1);

      setTimeout(() => {
          if (quizQuestionIndex < Math.min(filteredVocab.length, 5) - 1) {
              setQuizQuestionIndex(prev => prev + 1);
              setSelectedAnswer(null);
          } else {
              setQuizFinished(true);
          }
      }, 1500);
  };

  const restartQuiz = () => {
      setQuizScore(0);
      setQuizQuestionIndex(0);
      setQuizFinished(false);
      setSelectedAnswer(null);
  }

  // Scramble Game Logic
  const handleWordClick = (word: string) => {
      if (isSentenceCorrect !== null) return;
      if (userSentence.includes(word)) {
          setUserSentence(prev => prev.filter(w => w !== word));
      } else {
          setUserSentence(prev => [...prev, word]);
      }
  };

  const checkSentence = () => {
      const built = userSentence.join(' ');
      if (built === scrambleData.v) {
          setIsSentenceCorrect(true);
      } else {
          setIsSentenceCorrect(false);
          setTimeout(() => setIsSentenceCorrect(null), 1000); 
      }
  };

  const resetScramble = () => {
      setUserSentence([]);
      setIsSentenceCorrect(null);
  };

  // Memory Game Logic
  const startMemoryGame = () => {
      const items = filteredVocab.length >= 6 ? filteredVocab.slice(0, 6) : MOCK_VOCABULARY.slice(0, 6); 
      const cards: any[] = [];
      items.forEach(item => {
          cards.push({ id: item.id + '-vn', content: item.vietnamese, pairId: item.id, isFlipped: false, isMatched: false });
          // DYNAMIC TARGET LANGUAGE
          cards.push({ id: item.id + '-target', content: item[targetLang as keyof VocabularyItem] as string, pairId: item.id, isFlipped: false, isMatched: false });
      });
      // Shuffle
      setMemoryCards(cards.sort(() => Math.random() - 0.5));
      setFlippedCards([]);
  };

  const handleCardClick = (index: number) => {
      if (flippedCards.length === 2 || memoryCards[index].isFlipped || memoryCards[index].isMatched) return;

      const newCards = [...memoryCards];
      newCards[index].isFlipped = true;
      setMemoryCards(newCards);
      
      const newFlipped = [...flippedCards, index];
      setFlippedCards(newFlipped);

      if (newFlipped.length === 2) {
          const card1 = newCards[newFlipped[0]];
          const card2 = newCards[newFlipped[1]];

          if (card1.pairId === card2.pairId) {
              // Match
              setTimeout(() => {
                  setMemoryCards(prev => prev.map(c => 
                      c.id === card1.id || c.id === card2.id ? { ...c, isMatched: true } : c
                  ));
                  setFlippedCards([]);
              }, 500);
          } else {
              // No Match
              setTimeout(() => {
                  setMemoryCards(prev => prev.map((c, i) => 
                      i === newFlipped[0] || i === newFlipped[1] ? { ...c, isFlipped: false } : c
                  ));
                  setFlippedCards([]);
              }, 1000);
          }
      }
  };

  return (
    <div className="flex flex-col min-h-full bg-editorial-paper">
      {/* Hero Header */}
      <header className="px-8 py-10 bg-editorial-black text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-editorial-accent rounded-full blur-[80px] opacity-20 transform translate-x-1/2 -translate-y-1/2"></div>
        
        <div className="relative z-10 flex justify-between items-end">
          <div className="max-w-2xl">
            <h1 className="text-5xl font-display font-bold mb-4 uppercase">T&T LANGUAGES</h1>
            <p className="text-xl text-gray-300 font-serif leading-relaxed">
              {t.heroSubtitle}
            </p>
          </div>
          <div className="hidden md:block">
             <div className="bg-white/10 backdrop-blur-md p-4 rounded-lg border border-white/10 flex items-center gap-4">
                <img src={`https://ui-avatars.com/api/?name=Tien+Tien&background=c0392b&color=fff`} alt="Instructor" className="w-12 h-12 rounded-full border-2 border-editorial-accent" />
                <div>
                   <div className="text-xs text-gray-400 uppercase tracking-widest">Instructor</div>
                   <div className="font-bold">Tiến Tiền (CEO)</div>
                </div>
             </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex gap-4 mt-12">
           <button 
             onClick={() => setViewMode('COURSES')}
             className={`px-6 py-3 rounded-full text-sm font-bold flex items-center gap-2 transition-all ${viewMode === 'COURSES' ? 'bg-editorial-accent text-white shadow-lg shadow-red-900/50' : 'bg-white/10 text-white hover:bg-white/20'}`}
           >
             <GraduationCap className="w-4 h-4" /> {t.tabCourses}
           </button>
           <button 
             onClick={() => setViewMode('DICTIONARY')}
             className={`px-6 py-3 rounded-full text-sm font-bold flex items-center gap-2 transition-all ${viewMode !== 'COURSES' ? 'bg-white text-editorial-black' : 'bg-white/10 text-white hover:bg-white/20'}`}
           >
             <Book className="w-4 h-4" /> {t.tabTools}
           </button>
        </div>
      </header>

      {/* Content Area */}
      <div className="flex-1">
        
        {viewMode === 'COURSES' && (
          <div className="p-8 max-w-7xl mx-auto">
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {MOCK_COURSES.map(course => (
                  <div key={course.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-xl transition-shadow group">
                     <div className="h-48 overflow-hidden relative">
                        <img src={course.image} alt={course.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                        <div className="absolute top-4 left-4 bg-black/70 backdrop-blur text-white px-3 py-1 text-xs font-bold uppercase rounded">
                           {course.targetAudience === 'VN_TO_SK' ? 'Vietnamese ➝ Slovak' : 'Slovak ➝ Vietnamese'}
                        </div>
                     </div>
                     <div className="p-6">
                        <div className="flex justify-between items-start mb-2">
                           <span className={`text-xs font-bold uppercase tracking-widest ${course.color === 'green' ? 'text-green-600' : course.color === 'blue' ? 'text-blue-600' : course.color === 'yellow' ? 'text-yellow-600' : course.color === 'purple' ? 'text-purple-600' : course.color === 'red' ? 'text-red-600' : 'text-editorial-accent'}`}>{course.level}</span>
                           <div className="flex items-center gap-1 text-yellow-500">
                             <Star className="w-3 h-3 fill-current" />
                             <span className="text-xs font-bold text-gray-700">4.9</span>
                           </div>
                        </div>
                        <h3 className="text-2xl font-display font-bold text-gray-900 mb-3">{course.title}</h3>
                        <p className="text-gray-600 text-sm mb-6 leading-relaxed whitespace-pre-line">
                           {course.description}
                        </p>
                        
                        <div className="flex items-center gap-4 text-xs text-gray-500 mb-6 border-y border-gray-100 py-3">
                           <div className="flex items-center gap-1">
                              <Users className="w-4 h-4" /> 1-on-1
                           </div>
                           <div className="flex items-center gap-1">
                              <Clock className="w-4 h-4" /> {course.duration}
                           </div>
                        </div>

                        <div className="flex items-center justify-between">
                           <span className="text-2xl font-bold text-gray-900">{course.price}</span>
                           <button className="bg-editorial-black text-white px-6 py-2 rounded font-bold text-sm hover:bg-gray-800 transition-colors">
                              {t.bookNow}
                           </button>
                        </div>
                     </div>
                  </div>
                ))}
             </div>
          </div>
        )}

        {viewMode !== 'COURSES' && (
           <div className="flex flex-col h-full">
             {/* Tool Controls */}
             <div className="px-8 py-4 bg-gray-50 border-b border-gray-200 flex flex-col md:flex-row gap-4 items-center justify-between sticky top-0 bg-white z-10">
                <div className="flex gap-2 bg-white p-1 rounded-lg border border-gray-200 overflow-x-auto">
                   <button 
                     onClick={() => setViewMode('DICTIONARY')}
                     className={`px-3 py-1.5 rounded text-xs font-bold transition-colors whitespace-nowrap ${viewMode === 'DICTIONARY' ? 'bg-editorial-black text-white' : 'text-gray-500 hover:text-black'}`}
                   >
                     {t.dictionary}
                   </button>
                   <button 
                     onClick={() => setViewMode('FLASHCARDS')}
                     className={`px-3 py-1.5 rounded text-xs font-bold transition-colors whitespace-nowrap ${viewMode === 'FLASHCARDS' ? 'bg-editorial-black text-white' : 'text-gray-500 hover:text-black'}`}
                   >
                     {t.flashcards}
                   </button>
                   <button 
                     onClick={() => { setViewMode('QUIZ'); restartQuiz(); }}
                     className={`px-3 py-1.5 rounded text-xs font-bold transition-colors flex items-center gap-1 whitespace-nowrap ${viewMode === 'QUIZ' ? 'bg-editorial-black text-white' : 'text-gray-500 hover:text-black'}`}
                   >
                     <Brain className="w-3 h-3" /> Quiz
                   </button>
                   <button 
                     onClick={() => setViewMode('PRACTICE')}
                     className={`px-3 py-1.5 rounded text-xs font-bold transition-colors flex items-center gap-1 whitespace-nowrap ${viewMode === 'PRACTICE' ? 'bg-editorial-black text-white' : 'text-gray-500 hover:text-black'}`}
                   >
                     <Puzzle className="w-3 h-3" /> Practice
                   </button>
                   <button 
                     onClick={() => { setViewMode('MEMORY'); startMemoryGame(); }}
                     className={`px-3 py-1.5 rounded text-xs font-bold transition-colors flex items-center gap-1 whitespace-nowrap ${viewMode === 'MEMORY' ? 'bg-editorial-black text-white' : 'text-gray-500 hover:text-black'}`}
                   >
                     <LayoutGrid className="w-3 h-3" /> Memory
                   </button>
                   <button 
                     onClick={() => setViewMode('CHAT')}
                     className={`px-3 py-1.5 rounded text-xs font-bold transition-colors flex items-center gap-1 whitespace-nowrap ${viewMode === 'CHAT' ? 'bg-editorial-black text-white' : 'text-gray-500 hover:text-black'}`}
                   >
                     <MessageSquare className="w-3 h-3" /> Chat
                   </button>
                </div>

                <div className="flex gap-4 flex-1 justify-end items-center max-w-md w-full ml-auto">
                    {/* NEW TARGET LANGUAGE SWITCHER */}
                    <div className="relative shrink-0">
                        <select 
                            value={targetLang}
                            onChange={(e) => setTargetLang(e.target.value as TargetLang)}
                            className="bg-white border border-gray-200 rounded-md text-sm pl-8 pr-3 py-2 font-bold focus:outline-none focus:border-editorial-accent cursor-pointer hover:border-gray-300 transition-colors shadow-sm appearance-none"
                            style={{ backgroundImage: 'none' }}
                        >
                            {TARGET_LANGUAGES.map(lang => (
                                <option key={lang.code} value={lang.code}>{lang.label}</option>
                            ))}
                        </select>
                        <Globe className="w-4 h-4 text-gray-400 absolute left-2.5 top-2.5 pointer-events-none" />
                    </div>

                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                        <input 
                          type="text" 
                          placeholder={t.searchPlaceholder}
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          className="w-full pl-9 pr-3 py-2 bg-white border border-gray-200 rounded-md text-sm shadow-sm focus:outline-none focus:border-editorial-accent"
                        />
                    </div>
                </div>
                
             </div>
             
             {/* Sub Filters */}
             <div className="px-8 py-2 bg-white border-b border-gray-100 flex gap-4 items-center z-0">
                 <div className="flex gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 scrollbar-hide">
                     {categories.map(cat => (
                     <button 
                         key={cat}
                         onClick={() => { setFilterCategory(cat); setCurrentCardIndex(0); setIsFlipped(false); }}
                         className={`px-3 py-1 rounded-full text-[11px] uppercase tracking-wider font-bold border whitespace-nowrap transition-colors ${filterCategory === cat ? 'bg-editorial-accent text-white border-editorial-accent' : 'bg-gray-50 text-gray-500 border-gray-200 hover:border-gray-300'}`}
                     >
                         {cat}
                     </button>
                     ))}
                 </div>

                 <div className="ml-auto">
                     <button 
                         onClick={() => setShowSavedOnly(!showSavedOnly)}
                         className={`p-1.5 rounded-md border transition-colors flex items-center gap-1 text-xs font-bold ${showSavedOnly ? 'bg-yellow-100 border-yellow-200 text-yellow-700' : 'bg-white border-gray-200 text-gray-500 hover:bg-gray-50'}`}
                         title="Show Saved Only"
                     >
                         <Star className={`w-4 h-4 ${showSavedOnly ? 'fill-current' : ''}`} /> Saved
                     </button>
                 </div>
             </div>

             {/* Tool Content */}
             <div className="p-8 bg-gray-50/50 min-h-[500px]">
                {viewMode === 'DICTIONARY' ? (
                  <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-gray-50 border-b border-gray-200 text-xs uppercase tracking-wider text-gray-500">
                            {/* ACTION COLUMN COMPLETELY REMOVED */}
                            <th className="px-6 py-4 font-bold">Vietnamese</th>
                            <th className="px-6 py-4 font-bold">{TARGET_LANGUAGES.find(l => l.code === targetLang)?.label.replace(/[^a-zA-Z]/g, '').trim()}</th>
                            <th className="px-6 py-4 font-bold">Pronunciation</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {filteredVocab.map((item) => (
                            <tr key={item.id} className="hover:bg-gray-50 transition-colors group">
                              <td className="px-6 py-4 font-serif text-lg text-editorial-accent font-medium">
                                 <div className="flex items-center gap-3">
                                   <button onClick={() => toggleSaveWord(item.id)} className="text-gray-300 hover:text-yellow-400 transition-colors">
                                       <Star className={`w-4 h-4 ${savedWordIds.includes(item.id) ? 'text-yellow-400 fill-current' : ''}`} />
                                   </button>
                                   {item.vietnamese}
                                 </div>
                              </td>
                              <td className="px-6 py-4 font-medium text-gray-900">
                                {item[targetLang as keyof VocabularyItem] as string}
                              </td>
                              <td className="px-6 py-4 text-gray-500 font-mono text-sm">
                                {/* DYNAMIC PRONUNCIATION */}
                                /{item[`pronunciation_${targetLang}` as keyof VocabularyItem] as string}/
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    {filteredVocab.length === 0 && (
                      <div className="p-12 text-center text-gray-400">
                        {t.noWords}
                      </div>
                    )}
                  </div>
                ) : viewMode === 'FLASHCARDS' ? (
                  <div className="flex flex-col items-center justify-center h-full py-12">
                    {filteredVocab.length > 0 ? (
                      <div className="w-full max-w-2xl">
                        <div className="perspective-1000 w-full h-80 cursor-pointer group" onClick={() => setIsFlipped(!isFlipped)}>
                            <div className={`relative w-full h-full transition-all duration-500 preserve-3d shadow-xl rounded-xl border border-gray-200 ${isFlipped ? 'rotate-y-180' : ''}`}>
                                
                                {/* FRONT */}
                                <div className="absolute inset-0 backface-hidden bg-white rounded-xl flex flex-col items-center justify-center p-8">
                                    <span className="absolute top-6 left-6 text-xs font-bold uppercase tracking-widest text-gray-400">
                                      Vietnamese
                                    </span>
                                    <span className={`absolute top-6 right-6 px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wide bg-gray-100 text-gray-600`}>
                                      {filteredVocab[currentCardIndex].category}
                                    </span>
                                    <button 
                                        onClick={(e) => { e.stopPropagation(); toggleSaveWord(filteredVocab[currentCardIndex].id); }}
                                        className="absolute top-6 right-24 text-gray-300 hover:text-yellow-400"
                                    >
                                        <Star className={`w-5 h-5 ${savedWordIds.includes(filteredVocab[currentCardIndex].id) ? 'text-yellow-400 fill-current' : ''}`} />
                                    </button>

                                    <h2 className="text-6xl font-display font-bold text-editorial-accent text-center mb-4">
                                      {filteredVocab[currentCardIndex].vietnamese}
                                    </h2>
                                    <p className="text-gray-400 font-mono">Tap to flip</p>
                                </div>

                                {/* BACK (DYNAMIC LANGUAGE) */}
                                <div className="absolute inset-0 backface-hidden rotate-y-180 bg-editorial-black text-white rounded-xl flex flex-col items-center justify-center p-8">
                                    <span className="absolute top-6 left-6 text-xs font-bold uppercase tracking-widest text-gray-500">
                                      {TARGET_LANGUAGES.find(l => l.code === targetLang)?.label.replace(/[^a-zA-Z]/g, '').trim()}
                                    </span>
                                    <h2 className="text-5xl font-sans font-bold text-center mb-6">
                                      {filteredVocab[currentCardIndex][targetLang as keyof VocabularyItem] as string}
                                    </h2>
                                    <div className="flex items-center gap-2 text-editorial-accent font-mono text-xl bg-white/10 px-4 py-2 rounded-full">
                                      <Volume2 className="w-5 h-5" />
                                      {/* DYNAMIC PRONUNCIATION */}
                                      /{filteredVocab[currentCardIndex][`pronunciation_${targetLang}` as keyof VocabularyItem] as string}/
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Controls */}
                        <div className="flex justify-between items-center mt-8">
                            <button 
                              onClick={handlePrevCard}
                              className="p-4 bg-white border border-gray-200 rounded-full hover:bg-gray-100 text-gray-600 hover:text-black transition-colors"
                            >
                              <ChevronLeft className="w-6 h-6" />
                            </button>
                            
                            <div className="flex flex-col items-center gap-4">
                                <div className="text-gray-400 font-mono text-sm">
                                  {currentCardIndex + 1} / {filteredVocab.length}
                                </div>
                                <div className="flex gap-2">
                                   {!isRecording ? (
                                     <button onClick={startRecording} className="p-3 bg-red-100 text-red-600 rounded-full hover:bg-red-200" title="Record Pronunciation">
                                       <Mic className="w-5 h-5" />
                                     </button>
                                   ) : (
                                     <button onClick={stopRecording} className="p-3 bg-red-600 text-white rounded-full hover:bg-red-700 animate-pulse" title="Stop Recording">
                                       <Square className="w-5 h-5 fill-current" />
                                     </button>
                                   )}
                                   {audioURL && (
                                     <button onClick={() => new Audio(audioURL).play()} className="p-3 bg-green-100 text-green-600 rounded-full hover:bg-green-200" title="Play Recording">
                                       <Play className="w-5 h-5 fill-current" />
                                     </button>
                                   )}
                                </div>
                            </div>

                            <button 
                              onClick={handleNextCard}
                              className="p-4 bg-white border border-gray-200 rounded-full hover:bg-gray-100 text-gray-600 hover:text-black transition-colors"
                            >
                              <ChevronRight className="w-6 h-6" />
                            </button>
                        </div>
                      </div>
                    ) : (
                        <div className="text-gray-400">No flashcards match your filter.</div>
                    )}
                  </div>
                ) : viewMode === 'QUIZ' ? (
                    // FEATURE: QUIZ MODE (DYNAMIC LANGUAGE)
                    <div className="flex flex-col items-center justify-center h-full py-12">
                        {filteredVocab.length >= 4 ? (
                            <div className="bg-white rounded-xl shadow-xl border border-gray-200 p-8 max-w-lg w-full text-center relative overflow-hidden">
                                {quizFinished ? (
                                    <div className="animate-in fade-in zoom-in">
                                        <div className="mb-6 flex justify-center">
                                            <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center text-green-600">
                                                <Brain className="w-10 h-10" />
                                            </div>
                                        </div>
                                        <h3 className="text-2xl font-bold font-display mb-2">Quiz Complete!</h3>
                                        <p className="text-gray-500 mb-6">You scored <span className="font-bold text-black">{quizScore}</span> out of <span className="font-bold text-black">{Math.min(filteredVocab.length, 5)}</span></p>
                                        <button onClick={restartQuiz} className="bg-editorial-black text-white px-6 py-2 rounded font-bold flex items-center gap-2 mx-auto hover:bg-gray-800">
                                            <RotateCcw className="w-4 h-4" /> Restart
                                        </button>
                                    </div>
                                ) : (
                                    <>
                                        <div className="flex justify-between items-center mb-8">
                                            <span className="text-xs font-bold uppercase tracking-widest text-gray-400">Question {quizQuestionIndex + 1}</span>
                                            <span className="bg-gray-100 px-2 py-1 rounded text-xs font-bold text-gray-600">{quizScore} pts</span>
                                        </div>
                                        
                                        <h2 className="text-3xl font-display font-bold mb-8 text-gray-900">
                                            {filteredVocab[quizQuestionIndex][targetLang as keyof VocabularyItem] as string}
                                        </h2>

                                        <div className="grid grid-cols-2 gap-4">
                                            {getQuizOptions(filteredVocab[quizQuestionIndex]).map((option) => {
                                                const isSelected = selectedAnswer === option.vietnamese;
                                                const isCorrect = option.vietnamese === filteredVocab[quizQuestionIndex].vietnamese;
                                                let buttonStyle = "bg-gray-50 hover:bg-gray-100 border-gray-200 text-gray-700";
                                                
                                                if (selectedAnswer) {
                                                    if (isCorrect) buttonStyle = "bg-green-100 border-green-200 text-green-800";
                                                    else if (isSelected) buttonStyle = "bg-red-100 border-red-200 text-red-800";
                                                    else buttonStyle = "opacity-50 bg-gray-50";
                                                }

                                                return (
                                                    <button 
                                                        key={option.id}
                                                        onClick={() => handleQuizAnswer(option.vietnamese)}
                                                        disabled={!!selectedAnswer}
                                                        className={`p-4 rounded-lg border font-medium transition-all ${buttonStyle}`}
                                                    >
                                                        {option.vietnamese}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </>
                                )}
                            </div>
                        ) : (
                            <div className="text-gray-400">Need at least 4 words to start quiz.</div>
                        )}
                    </div>
                ) : viewMode === 'PRACTICE' ? (
                    // FEATURE: PRACTICE (SENTENCE SCRAMBLE - DYNAMIC)
                    <div className="flex flex-col items-center justify-center h-full py-12">
                        <div className="max-w-2xl w-full bg-white rounded-xl shadow-lg border border-gray-200 p-8">
                            <div className="flex justify-between items-center mb-8">
                                <h3 className="font-display font-bold text-xl">Sentence Scramble</h3>
                                <button onClick={resetScramble} className="text-gray-400 hover:text-black"><RotateCcw className="w-4 h-4"/></button>
                            </div>

                            <p className="text-center text-sm text-gray-500 mb-2">Translate this sentence:</p>
                            <h2 className="text-3xl font-bold text-center mb-8 text-indigo-900">{scrambleData.s}</h2>

                            {/* Drop Zone */}
                            <div className={`min-h-[80px] border-2 border-dashed rounded-xl p-4 flex flex-wrap gap-2 justify-center items-center mb-8 transition-colors ${isSentenceCorrect === true ? 'border-green-500 bg-green-50' : isSentenceCorrect === false ? 'border-red-500 bg-red-50' : 'border-gray-300 bg-gray-50'}`}>
                                {userSentence.length === 0 && <span className="text-gray-400 text-sm">Tap words below to build sentence...</span>}
                                {userSentence.map((word, idx) => (
                                    <button 
                                        key={`${word}-${idx}`} 
                                        onClick={() => handleWordClick(word)}
                                        className="bg-white px-4 py-2 rounded-lg shadow-sm font-bold text-gray-800 border border-gray-200 hover:bg-red-50"
                                    >
                                        {word}
                                    </button>
                                ))}
                            </div>

                            {/* Word Bank */}
                            <div className="flex flex-wrap gap-3 justify-center mb-8">
                                {scrambleData.words.map((word, idx) => (
                                    <button 
                                        key={idx}
                                        onClick={() => handleWordClick(word)}
                                        disabled={userSentence.includes(word)}
                                        className={`px-4 py-2 rounded-lg font-medium transition-all ${userSentence.includes(word) ? 'bg-gray-100 text-gray-300 cursor-default' : 'bg-indigo-100 text-indigo-800 hover:bg-indigo-200'}`}
                                    >
                                        {word}
                                    </button>
                                ))}
                            </div>

                            <div className="text-center">
                                {isSentenceCorrect === true ? (
                                    <div className="flex flex-col items-center text-green-600 animate-in zoom-in">
                                        <CheckCircle2 className="w-12 h-12 mb-2" />
                                        <span className="font-bold text-xl">Correct!</span>
                                    </div>
                                ) : (
                                    <button 
                                        onClick={checkSentence}
                                        disabled={userSentence.length === 0}
                                        className="bg-editorial-black text-white px-8 py-3 rounded-full font-bold shadow-lg hover:bg-gray-800 disabled:opacity-50 transition-all w-full md:w-auto"
                                    >
                                        Check Answer
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                ) : viewMode === 'MEMORY' ? (
                    // FEATURE: MEMORY GAME
                    <div className="flex flex-col items-center justify-center h-full py-12">
                        <div className="grid grid-cols-4 gap-4 max-w-2xl">
                            {memoryCards.map((card, index) => (
                                <button 
                                    key={card.id}
                                    onClick={() => handleCardClick(index)}
                                    className={`w-24 h-24 rounded-xl flex items-center justify-center text-sm font-bold transition-all duration-300 transform ${card.isFlipped || card.isMatched ? 'bg-white rotate-y-180 shadow-md border-editorial-accent border-2 text-black' : 'bg-editorial-black text-white'}`}
                                    disabled={card.isFlipped || card.isMatched}
                                >
                                    {card.isFlipped || card.isMatched ? card.content : <LayoutGrid className="w-6 h-6 opacity-20" />}
                                </button>
                            ))}
                        </div>
                        <button onClick={startMemoryGame} className="mt-8 text-sm font-bold text-gray-500 hover:text-black flex items-center gap-2">
                            <RotateCcw className="w-4 h-4"/> Reset Game
                        </button>
                    </div>
                ) : (
                    // FEATURE: CHAT SIMULATOR
                    <div className="flex flex-col items-center justify-center h-full py-8 px-4">
                        <div className="bg-white w-full max-w-md h-[600px] rounded-2xl shadow-xl border border-gray-200 flex flex-col overflow-hidden">
                            <div className="bg-editorial-black p-4 text-white flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-editorial-accent flex items-center justify-center font-bold">DR</div>
                                <div>
                                    <h3 className="font-bold text-sm">Dr. Novak (Simulation)</h3>
                                    <span className="text-xs text-gray-400">Online • Roleplay</span>
                                </div>
                            </div>
                            
                            <div className="flex-1 bg-gray-50 p-4 overflow-y-auto space-y-4">
                                {chatHistory.map(msg => (
                                    <div key={msg.id} className={`flex ${msg.sender === 'USER' ? 'justify-end' : 'justify-start'}`}>
                                        <div className={`max-w-[80%] p-3 rounded-2xl text-sm ${msg.sender === 'USER' ? 'bg-blue-600 text-white rounded-br-none' : 'bg-white border border-gray-200 text-gray-800 rounded-bl-none'}`}>
                                            {msg.text}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="p-4 bg-white border-t border-gray-100">
                                {chatHistory[chatHistory.length - 1].sender === 'BOT' && chatHistory[chatHistory.length - 1].options ? (
                                    <div className="flex flex-col gap-2">
                                        <p className="text-xs font-bold text-gray-400 uppercase text-center mb-1">Your reply:</p>
                                        {chatHistory[chatHistory.length - 1].options?.map((opt, i) => (
                                            <button 
                                                key={i}
                                                onClick={() => handleChatReply(opt)}
                                                className="w-full p-3 bg-gray-100 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 border border-transparent rounded-xl text-sm text-left transition-all"
                                            >
                                                {opt}
                                            </button>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center text-xs text-gray-400">Waiting for reply...</div>
                                )}
                            </div>
                        </div>
                    </div>
                )}
             </div>
           </div>
        )}
      </div>
    </div>
  );
};