import React, { useState, useEffect } from 'react';
import { ModuleType, User, Language } from './types';
import { UI_TEXT } from './translations';
import { NewsModule } from './modules/NewsModule';
import { PKMModule } from './modules/PKMModule';
import { WorkModule } from './modules/WorkModule';
import { ITModule } from './modules/ITModule';
import { AssistModule } from './modules/AssistModule';
import { FinanceModule } from './modules/FinanceModule';
import { LanguageModule } from './modules/LanguageModule';
import { LoginModal } from './components/LoginModal';
import { Footer } from './components/Footer';
import { 
  Newspaper, 
  Monitor, 
  Briefcase, 
  Scale, 
  TrendingUp, 
  Languages, 
  Book, 
  Server,
  Menu,
  X,
  LogOut,
  User as UserIcon,
  LogIn,
  AlertTriangle,
  Phone,
  Plus,
  Bell,
  Check,
  Search,
  ArrowRight
} from 'lucide-react';

const App: React.FC = () => {
  const [activeModule, setActiveModule] = useState<ModuleType>(ModuleType.NEWS);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  
  // Auth State with Persistence
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
      const savedUser = localStorage.getItem('tt_current_user');
      return savedUser ? JSON.parse(savedUser) : null;
  });

  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isSOSOpen, setIsSOSOpen] = useState(false);
  
  // Feature: Notifications
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState([
      { id: 1, title: 'New Job Alert', text: 'Chef position at Golden Lotus', time: '10m ago', read: false },
      { id: 2, title: 'System Update', text: 'T&T Platform v2.0 is live', time: '1h ago', read: false },
      { id: 3, title: 'Comment Reply', text: 'Admin replied to your comment', time: '2h ago', read: true },
  ]);

  // Feature: Global Search
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [globalSearchTerm, setGlobalSearchTerm] = useState('');

  const unreadCount = notifications.filter(n => !n.read).length;
  
  // Database of Users with Persistence
  const [users, setUsers] = useState<User[]>(() => {
      const savedUsers = localStorage.getItem('tt_users');
      if (savedUsers) {
          return JSON.parse(savedUsers);
      }
      return [
          { id: '1', name: 'Tiến Tiền (CEO)', email: 'admin@tt.sk', role: 'ADMIN', avatar: 'TT' },
          { id: '2', name: 'Demo User', email: 'user@tt.sk', role: 'USER', avatar: 'DU' }
      ];
  });

  const [currentLang, setCurrentLang] = useState<Language>('EN');

  const isAdmin = currentUser?.role === 'ADMIN';
  const t = UI_TEXT[currentLang];

  // Save Current User on change
  useEffect(() => {
      if (currentUser) {
          localStorage.setItem('tt_current_user', JSON.stringify(currentUser));
      } else {
          localStorage.removeItem('tt_current_user');
      }
  }, [currentUser]);

  // Save Users DB on change
  useEffect(() => {
      localStorage.setItem('tt_users', JSON.stringify(users));
  }, [users]);

  const handleLogout = () => {
    setCurrentUser(null);
    setActiveModule(ModuleType.NEWS);
  };

  const handleRegister = (newUser: User) => {
      setUsers(prev => [...prev, newUser]);
  };

  const markAsRead = (id: number) => {
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  // Modules that behave like full-screen applications
  const isAppModule = [ModuleType.WORK, ModuleType.PKM].includes(activeModule);

  const renderModule = () => {
    switch (activeModule) {
      case ModuleType.NEWS:
        return <NewsModule isAdmin={isAdmin} lang={currentLang} />;
      case ModuleType.ASSIST:
        return <AssistModule isAdmin={isAdmin} lang={currentLang} />;
      case ModuleType.WORK:
        return <WorkModule isAdmin={isAdmin} lang={currentLang} />;
      case ModuleType.FINANCE:
        return <FinanceModule isAdmin={isAdmin} lang={currentLang} />;
      case ModuleType.IT:
        return <ITModule isAdmin={isAdmin} lang={currentLang} />;
      case ModuleType.LANGUAGE:
        return <LanguageModule isAdmin={isAdmin} lang={currentLang} />;
      case ModuleType.PKM:
        return <PKMModule currentUser={currentUser} lang={currentLang} />;
      default:
        return null;
    }
  };

  return (
    <div className="flex h-screen bg-white overflow-hidden font-sans relative">
      <LoginModal 
        isOpen={isLoginOpen} 
        onClose={() => setIsLoginOpen(false)} 
        onLogin={(user) => setCurrentUser(user)} 
        onRegister={handleRegister}
        users={users}
      />

      {/* Feature: Global Search Modal */}
      {isSearchOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-start justify-center pt-24 px-4">
            <div className="bg-white w-full max-w-2xl rounded-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                <div className="p-4 border-b border-gray-100 flex items-center gap-3">
                    <Search className="w-5 h-5 text-gray-400" />
                    <input 
                        autoFocus
                        type="text" 
                        placeholder="Quick Find (Jobs, Articles, Services)..." 
                        className="flex-1 text-lg outline-none placeholder-gray-400"
                        value={globalSearchTerm}
                        onChange={(e) => setGlobalSearchTerm(e.target.value)}
                    />
                    <button onClick={() => setIsSearchOpen(false)} className="bg-gray-100 p-1 rounded text-gray-500 text-xs font-bold uppercase">ESC</button>
                </div>
                <div className="bg-gray-50 p-2 max-h-96 overflow-y-auto">
                    {globalSearchTerm.length > 0 ? (
                        <div className="space-y-1">
                            <div className="px-3 py-2 text-xs font-bold text-gray-400 uppercase tracking-wider">Best Matches</div>
                            {/* Mock Results */}
                            <button className="w-full text-left px-3 py-3 bg-white border border-gray-200 rounded-lg hover:border-editorial-accent flex justify-between items-center group transition-colors">
                                <div>
                                    <span className="block font-bold text-sm text-gray-800">Job: Head Chef</span>
                                    <span className="block text-xs text-gray-500">T&T Work &bull; Bratislava</span>
                                </div>
                                <ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-editorial-accent" />
                            </button>
                            <button className="w-full text-left px-3 py-3 bg-white border border-gray-200 rounded-lg hover:border-editorial-accent flex justify-between items-center group transition-colors">
                                <div>
                                    <span className="block font-bold text-sm text-gray-800">Guide: Residency Renewal</span>
                                    <span className="block text-xs text-gray-500">T&T Assist &bull; Legal</span>
                                </div>
                                <ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-editorial-accent" />
                            </button>
                        </div>
                    ) : (
                        <div className="text-center py-12 text-gray-400">
                            <p className="text-sm">Type to search across the entire platform.</p>
                        </div>
                    )}
                </div>
                <div className="p-2 bg-gray-100 border-t border-gray-200 flex justify-between text-[10px] text-gray-500 px-4">
                    <span>Search powered by T&T Engine</span>
                    <span>{notifications.length} updates pending</span>
                </div>
            </div>
        </div>
      )}

      {/* SOS / Emergency Widget */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2">
         {isSOSOpen && (
             <div className="bg-white p-4 rounded-lg shadow-2xl border border-red-100 mb-2 animate-in fade-in slide-in-from-bottom-5 w-64">
                 <h4 className="font-bold text-red-600 mb-3 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4" /> Emergency
                 </h4>
                 <ul className="space-y-2 text-sm">
                     <li className="flex justify-between items-center border-b border-gray-100 pb-2">
                         <span>Police</span>
                         <a href="tel:158" className="font-bold text-gray-900 bg-gray-100 px-2 rounded">158</a>
                     </li>
                     <li className="flex justify-between items-center border-b border-gray-100 pb-2">
                         <span>Ambulance</span>
                         <a href="tel:155" className="font-bold text-gray-900 bg-gray-100 px-2 rounded">155</a>
                     </li>
                     <li className="flex justify-between items-center pt-1">
                         <span>VN Embassy</span>
                         <a href="tel:+421252451263" className="font-bold text-gray-900 bg-gray-100 px-2 rounded truncate max-w-[100px]">+421 2 5245 1263</a>
                     </li>
                 </ul>
             </div>
         )}
         <button 
            onClick={() => setIsSOSOpen(!isSOSOpen)}
            className={`shadow-xl transition-all duration-300 flex items-center justify-center rounded-full
                ${isSOSOpen ? 'w-10 h-10 bg-gray-200 text-gray-600 rotate-45' : 'w-14 h-14 bg-red-600 text-white hover:bg-red-700 hover:scale-105'}
            `}
         >
             {isSOSOpen ? <Plus className="w-6 h-6" /> : <Phone className="w-6 h-6 animate-pulse" />}
         </button>
      </div>

      {/* Sidebar Navigation */}
      <aside 
        className={`${isSidebarOpen ? 'w-64' : 'w-20'} bg-editorial-black text-white transition-all duration-300 flex flex-col border-r border-gray-800 z-20 flex-shrink-0 relative`}
      >
        {/* Header */}
        <div className={`h-16 flex items-center border-b border-gray-800 transition-all ${isSidebarOpen ? 'justify-between px-6' : 'justify-center'}`}>
           {isSidebarOpen ? (
               <span className="font-display font-bold text-xl tracking-wider">T&T</span>
           ) : null}
           <div className="flex items-center gap-2">
                {/* Feature: Notifications Bell */}
                <div className="relative">
                    <button 
                        onClick={() => setIsNotificationsOpen(!isNotificationsOpen)} 
                        className="text-gray-400 hover:text-white p-1 rounded-md hover:bg-gray-800 transition-colors relative"
                    >
                        <Bell className="w-5 h-5" />
                        {unreadCount > 0 && (
                            <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-editorial-black"></span>
                        )}
                    </button>
                    
                    {/* Notifications Dropdown */}
                    {isNotificationsOpen && (
                        <div className="absolute top-full left-0 mt-2 w-64 bg-white text-black rounded-lg shadow-xl overflow-hidden z-50 border border-gray-200 animate-in fade-in zoom-in-95 origin-top-left">
                            <div className="p-3 border-b border-gray-100 font-bold text-xs uppercase tracking-wider text-gray-500 flex justify-between items-center">
                                <span>Notifications</span>
                                {unreadCount > 0 && <span className="bg-red-100 text-red-600 px-1.5 py-0.5 rounded text-[10px]">{unreadCount} new</span>}
                            </div>
                            <div className="max-h-60 overflow-y-auto">
                                {notifications.map(note => (
                                    <div 
                                        key={note.id} 
                                        onClick={() => markAsRead(note.id)}
                                        className={`p-3 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors ${note.read ? 'opacity-60' : 'bg-blue-50/30'}`}
                                    >
                                        <div className="flex justify-between items-start mb-1">
                                            <span className="font-bold text-sm text-gray-800">{note.title}</span>
                                            {!note.read && <div className="w-2 h-2 bg-blue-500 rounded-full"></div>}
                                        </div>
                                        <p className="text-xs text-gray-600 leading-tight mb-1">{note.text}</p>
                                        <span className="text-[10px] text-gray-400">{note.time}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="text-gray-400 hover:text-white p-1 rounded-md hover:bg-gray-800 transition-colors">
                    {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </button>
           </div>
        </div>

        {/* Global Search Button */}
        <div className="px-4 py-4">
            <button 
                onClick={() => setIsSearchOpen(true)}
                className={`w-full bg-gray-800 hover:bg-gray-700 text-gray-400 rounded-lg py-2 px-3 flex items-center gap-3 transition-colors border border-gray-700 ${!isSidebarOpen && 'justify-center px-0'}`}
            >
                <Search className="w-4 h-4" />
                {isSidebarOpen && <span className="text-sm">Quick Find...</span>}
            </button>
        </div>

        {/* Language Switcher */}
        <div className={`border-b border-gray-800 py-2 ${isSidebarOpen ? 'px-6' : 'px-2 flex justify-center'}`}>
           <div className={`flex bg-gray-900 rounded-lg p-1 ${isSidebarOpen ? 'w-full' : 'flex-col gap-1'}`}>
              {(['EN', 'SK', 'VN'] as Language[]).map(lang => (
                <button
                  key={lang}
                  onClick={() => setCurrentLang(lang)}
                  className={`text-xs font-bold py-1.5 rounded transition-all flex-1 text-center
                    ${currentLang === lang ? 'bg-editorial-accent text-white' : 'text-gray-500 hover:text-white hover:bg-gray-800'}
                  `}
                >
                  {lang}
                </button>
              ))}
           </div>
        </div>

        {/* Nav Items */}
        <nav className="flex-1 py-6 space-y-2 overflow-y-auto">
           <NavItem icon={<Newspaper />} label={t.nav[ModuleType.NEWS]} isActive={activeModule === ModuleType.NEWS} onClick={() => setActiveModule(ModuleType.NEWS)} isOpen={isSidebarOpen} />
           <NavItem icon={<Scale />} label={t.nav[ModuleType.ASSIST]} isActive={activeModule === ModuleType.ASSIST} onClick={() => setActiveModule(ModuleType.ASSIST)} isOpen={isSidebarOpen} />
           <NavItem icon={<Languages />} label={t.nav[ModuleType.LANGUAGE]} isActive={activeModule === ModuleType.LANGUAGE} onClick={() => setActiveModule(ModuleType.LANGUAGE)} isOpen={isSidebarOpen} />
           <NavItem icon={<Briefcase />} label={t.nav[ModuleType.WORK]} isActive={activeModule === ModuleType.WORK} onClick={() => setActiveModule(ModuleType.WORK)} isOpen={isSidebarOpen} />
           <NavItem icon={<TrendingUp />} label={t.nav[ModuleType.FINANCE]} isActive={activeModule === ModuleType.FINANCE} onClick={() => setActiveModule(ModuleType.FINANCE)} isOpen={isSidebarOpen} />
           <NavItem icon={<Monitor />} label={t.nav[ModuleType.IT]} isActive={activeModule === ModuleType.IT} onClick={() => setActiveModule(ModuleType.IT)} isOpen={isSidebarOpen} />
           
           <div className="my-4 border-t border-gray-800 pt-4">
              <NavItem icon={<Book />} label={t.nav[ModuleType.PKM]} isActive={activeModule === ModuleType.PKM} onClick={() => setActiveModule(ModuleType.PKM)} isOpen={isSidebarOpen} />
           </div>
        </nav>

        {/* User Profile Footer */}
        <div className="p-4 border-t border-gray-800">
            {currentUser ? (
              <div className={`flex items-center gap-3 ${!isSidebarOpen && 'justify-center'}`}>
                  <div className="w-8 h-8 rounded-full bg-editorial-accent flex items-center justify-center text-xs font-bold shrink-0 text-white border border-white/20">
                    {currentUser.avatar || currentUser.name.substring(0,2).toUpperCase()}
                  </div>
                  {isSidebarOpen && (
                    <div className="flex-1 overflow-hidden">
                        <p className="font-medium text-white text-sm truncate">{currentUser.name}</p>
                        <button onClick={handleLogout} className="text-xs text-gray-400 hover:text-white flex items-center gap-1 mt-0.5">
                           <LogOut className="w-3 h-3" /> {t.auth.logout}
                        </button>
                    </div>
                  )}
              </div>
            ) : (
              <button 
                onClick={() => setIsLoginOpen(true)}
                className={`flex items-center gap-3 w-full hover:bg-gray-800 p-2 rounded transition-colors ${!isSidebarOpen && 'justify-center'}`}
              >
                  <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center text-xs font-bold shrink-0 text-gray-400">
                    <UserIcon className="w-4 h-4" />
                  </div>
                  {isSidebarOpen && (
                    <div className="text-left">
                        <p className="font-medium text-white text-sm">{t.auth.guest}</p>
                        <p className="text-xs text-gray-400 flex items-center gap-1">
                          <LogIn className="w-3 h-3" /> {t.auth.login}
                        </p>
                    </div>
                  )}
              </button>
            )}
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 bg-editorial-paper relative flex flex-col h-full overflow-hidden">
        {isAdmin && (
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-editorial-accent via-red-500 to-editorial-accent z-50"></div>
        )}
        
        {isAppModule ? (
           <div className="flex-1 h-full overflow-hidden">
             {renderModule()}
           </div>
        ) : (
           <div className="flex-1 h-full overflow-y-auto flex flex-col">
              <div className="flex-1">
                {renderModule()}
              </div>
              <Footer lang={currentLang} />
           </div>
        )}
      </main>
    </div>
  );
};

interface NavItemProps {
  icon: React.ReactNode;
  label: string;
  isActive: boolean;
  isOpen: boolean;
  onClick: () => void;
  isSpecial?: boolean;
}

const NavItem: React.FC<NavItemProps> = ({ icon, label, isActive, isOpen, onClick, isSpecial }) => {
  return (
    <button 
      onClick={onClick}
      className={`w-full flex items-center px-6 py-3 transition-colors duration-200 group
        ${isActive ? 'bg-editorial-accent text-white' : 'text-gray-400 hover:text-white hover:bg-gray-800'}
        ${isSpecial && !isActive ? 'text-blue-400 hover:text-blue-300' : ''}
      `}
    >
      <span className={`${isActive ? 'text-white' : ''} group-hover:scale-110 transition-transform`}>{icon}</span>
      {isOpen && <span className="ml-3 font-medium text-sm whitespace-nowrap tracking-wide">{label}</span>}
    </button>
  );
}

export default App;