import React from 'react';
import { Facebook, Instagram, Twitter, Mail, MapPin } from 'lucide-react';
import { Language } from '../types';
import { UI_TEXT } from '../translations';

interface FooterProps {
    lang?: Language;
}

export const Footer: React.FC<FooterProps> = ({ lang = 'EN' }) => {
  const t = UI_TEXT[lang].footer;
  const nav = UI_TEXT[lang].nav;

  return (
    <footer className="bg-editorial-black text-white border-t border-gray-800 mt-auto">
      <div className="max-w-7xl mx-auto px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Column 1: Brand */}
        <div className="col-span-1 md:col-span-1">
           <h3 className="font-display font-bold text-2xl mb-4 tracking-wider">T&T Platform</h3>
           <p className="text-gray-400 text-sm font-serif leading-relaxed mb-4">
             {t.desc}
           </p>
           <div className="text-xs text-gray-500">
             Built by Tien Tien (CEO)
           </div>
        </div>

        {/* Column 2: Modules */}
        <div>
          <h4 className="font-bold text-xs uppercase tracking-widest mb-6 text-gray-500">Platform</h4>
          <ul className="space-y-3 text-sm text-gray-300">
            <li><button className="hover:text-editorial-accent transition-colors text-left">{nav.NEWS}</button></li>
            <li><button className="hover:text-editorial-accent transition-colors text-left">{nav.ASSIST}</button></li>
            <li><button className="hover:text-editorial-accent transition-colors text-left">{nav.WORK}</button></li>
            <li><button className="hover:text-editorial-accent transition-colors text-left">{nav.FINANCE}</button></li>
            <li><button className="hover:text-editorial-accent transition-colors text-left">{nav.IT}</button></li>
            <li><button className="hover:text-editorial-accent transition-colors text-left">{nav.LANGUAGE}</button></li>
            <li><button className="hover:text-editorial-accent transition-colors text-left">{nav.PKM}</button></li>
          </ul>
        </div>

        {/* Column 3: Contact */}
        <div>
           <h4 className="font-bold text-xs uppercase tracking-widest mb-6 text-gray-500">{t.contact}</h4>
           <ul className="space-y-3 text-sm text-gray-300">
             <li className="flex items-center gap-3">
               <Mail className="w-4 h-4 text-editorial-accent" /> 
               <span>contact@tt-platform.eu</span>
             </li>
             <li className="flex items-center gap-3">
               <MapPin className="w-4 h-4 text-editorial-accent" /> 
               <span>Bratislava, Slovakia</span>
             </li>
           </ul>
        </div>

        {/* Column 4: Newsletter */}
        <div>
           <h4 className="font-bold text-xs uppercase tracking-widest mb-6 text-gray-500">{t.newsletter}</h4>
           <p className="text-gray-400 text-xs mb-4">Get the latest regulatory updates and community news.</p>
           <div className="flex gap-2 mb-6">
              <input type="email" placeholder="Email" className="bg-gray-800 border border-gray-700 text-sm px-3 py-2 rounded w-full focus:outline-none focus:border-editorial-accent transition-colors" />
              <button className="bg-editorial-accent px-4 py-2 rounded text-sm font-bold hover:bg-red-700 transition-colors">{t.join}</button>
           </div>
           <div className="flex gap-4">
              <Facebook className="w-5 h-5 text-gray-400 hover:text-white cursor-pointer transition-colors" />
              <Instagram className="w-5 h-5 text-gray-400 hover:text-white cursor-pointer transition-colors" />
              <Twitter className="w-5 h-5 text-gray-400 hover:text-white cursor-pointer transition-colors" />
           </div>
        </div>
      </div>
      
      <div className="border-t border-gray-800 py-6">
        <div className="max-w-7xl mx-auto px-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-gray-500">
          <div>&copy; {new Date().getFullYear()} T&T Platform. {t.rights}</div>
          <div className="flex gap-6">
            <span className="hover:text-gray-300 cursor-pointer">Privacy Policy</span>
            <span className="hover:text-gray-300 cursor-pointer">Terms of Service</span>
          </div>
        </div>
      </div>
    </footer>
  );
};