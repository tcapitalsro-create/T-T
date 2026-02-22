import React from 'react';
import { Article } from '../types';
import { X, Printer } from 'lucide-react';

interface PDFTemplateProps {
  article: Article;
  onClose: () => void;
}

export const PDFTemplate: React.FC<PDFTemplateProps> = ({ article, onClose }) => {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-gray-900/90 overflow-y-auto flex justify-center py-10 no-print">
      <div className="relative w-full max-w-5xl px-4">
        {/* Toolbar */}
        <div className="fixed top-4 right-4 flex gap-4 no-print">
          <button 
            onClick={handlePrint}
            className="bg-white text-black px-4 py-2 rounded-full shadow-lg font-medium flex items-center gap-2 hover:bg-gray-100"
          >
            <Printer className="w-4 h-4" /> Print / Save PDF
          </button>
          <button 
            onClick={onClose}
            className="bg-red-600 text-white p-2 rounded-full shadow-lg hover:bg-red-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 
            MAGAZINE TEMPLATE
            This div represents the A4 page structure. 
            In a real app, Puppeteer would target this HTML structure.
        */}
        <div className="print-container bg-white shadow-2xl mx-auto w-[210mm] min-h-[297mm] p-[15mm] relative text-black">
            {/* Header */}
            <header className="border-b-4 border-black pb-4 mb-8 flex justify-between items-end">
                <div>
                    <h1 className="text-4xl font-display font-black tracking-tighter uppercase">T&T News</h1>
                    <p className="text-xs font-serif italic text-gray-600 mt-1">Voice of the Community • Volume 24 • Issue 04</p>
                </div>
                <div className="text-right">
                    <span className="block text-xs font-bold tracking-widest uppercase text-editorial-accent">{article.category}</span>
                    <span className="block text-sm font-serif text-gray-500">{article.date}</span>
                </div>
            </header>

            {/* Article Body */}
            <article>
                {/* Title Section */}
                <div className="mb-8">
                    <h2 className="text-5xl font-display font-bold leading-[1.1] mb-4 text-black">
                        {article.title}
                    </h2>
                    <div className="flex items-center gap-4 border-y border-gray-300 py-3">
                        <span className="font-serif italic font-medium text-lg">By {article.author}</span>
                        <span className="text-gray-300">•</span>
                        <span className="font-sans text-xs uppercase tracking-wider text-gray-500">Read Time: {article.readTime}</span>
                    </div>
                </div>

                {/* Cover Image (Print Optimized) */}
                <div className="mb-8 aspect-[21/9] overflow-hidden bg-gray-100 border border-gray-200">
                     <img src={article.coverImage} alt="Cover" className="w-full h-full object-cover filter grayscale contrast-125" />
                </div>

                {/* Excerpt */}
                <div className="font-serif text-xl leading-relaxed italic text-gray-700 mb-8 px-8 border-l-4 border-editorial-accent">
                    {article.excerpt}
                </div>

                {/* Two Column Layout for Magazine Feel */}
                <div 
                    className="prose prose-sm font-serif text-justify columns-2 gap-8 max-w-none text-gray-900 leading-relaxed prose-headings:font-sans prose-headings:font-bold prose-headings:uppercase prose-headings:tracking-widest prose-headings:text-sm prose-p:mb-4 prose-p:indent-4"
                    dangerouslySetInnerHTML={{ __html: article.content }}
                />
            </article>

            {/* Footer */}
            <footer className="absolute bottom-[10mm] left-[15mm] right-[15mm] border-t border-gray-300 pt-2 flex justify-between items-center text-[10px] font-sans text-gray-500">
                <span>T&T Platform • {new Date().getFullYear()}</span>
                <span>Page 1</span>
            </footer>
        </div>

        {/* Technical Explanation for User (Not in Print) */}
        <div className="mt-8 bg-blue-50 border border-blue-200 p-6 rounded-lg max-w-3xl mx-auto no-print">
            <h3 className="text-blue-900 font-bold mb-2">Technical Implementation Note</h3>
            <p className="text-blue-800 text-sm mb-2">
                This view simulates the Puppeteer target. To make this production-ready:
            </p>
            <ul className="list-disc list-inside text-blue-800 text-sm space-y-1">
                <li>Create a Next.js API route <code>/api/generate-pdf</code> using <code>puppeteer-core</code> and <code>chrome-aws-lambda</code> (for Vercel).</li>
                <li>Pass the Article ID to the route.</li>
                <li>The API route spins up a headless browser, navigates to a simplified version of this page (without the toolbar), and calls <code>page.pdf()</code> with <code>format: 'A4'</code> and <code>printBackground: true</code>.</li>
            </ul>
        </div>
      </div>
    </div>
  );
};
