import React, { useState } from 'react';
import { MOCK_GUIDES } from '../constants';
import { AdminProps } from '../types';
import { Scale, FileText, Download, ArrowRight, Building2, Users, Landmark, Plus, Settings, PenTool, Printer } from 'lucide-react';

export const AssistModule: React.FC<AdminProps> = ({ isAdmin }) => {
  const [activeTab, setActiveTab] = useState<'GUIDES' | 'GENERATOR'>('GUIDES');

  // Feature: Document Generator State
  const [docData, setDocData] = useState({
      grantor: '',
      grantorId: '',
      attorney: '',
      attorneyId: '',
      date: new Date().toISOString().split('T')[0]
  });

  const handlePrintDoc = () => {
      window.print();
  };

  return (
    <div className="p-8 max-w-7xl mx-auto min-h-full">
      <header className="mb-12 border-b border-black pb-4 flex flex-col md:flex-row justify-between items-end no-print gap-4">
        <div>
          <h1 className="text-6xl font-display font-bold text-gray-900 mb-2 uppercase">T&T ASSIST</h1>
          <p className="text-xl font-serif italic text-gray-500">Legal clarity. Administrative simplicity.</p>
        </div>
        
        {/* Module Tabs */}
        <div className="flex gap-2 flex-wrap">
            <button 
                onClick={() => setActiveTab('GUIDES')}
                className={`px-4 py-2 rounded-full text-sm font-bold transition-colors ${activeTab === 'GUIDES' ? 'bg-editorial-black text-white' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}
            >
                Guides
            </button>
            <button 
                onClick={() => setActiveTab('GENERATOR')}
                className={`px-4 py-2 rounded-full text-sm font-bold transition-colors flex items-center gap-2 ${activeTab === 'GENERATOR' ? 'bg-editorial-black text-white' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}
            >
                <PenTool className="w-4 h-4" /> Doc Gen
            </button>
        </div>
      </header>

      {activeTab === 'GUIDES' ? (
      <>
        {/* Hero Service Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            <div className="bg-editorial-black text-white p-8 rounded-lg shadow-lg relative overflow-hidden group">
                <div className="absolute right-[-20px] top-[-20px] opacity-10 group-hover:opacity-20 transition-opacity">
                    <Landmark className="w-40 h-40" />
                </div>
                <h3 className="text-2xl font-display font-bold mb-2 relative z-10">Residency & Visa</h3>
                <p className="text-gray-400 mb-6 text-sm relative z-10">Expert guidance on Foreign Police procedures, renewals, and long-term residency.</p>
                <button className="text-white border border-white/30 hover:bg-white hover:text-black px-4 py-2 rounded text-sm transition-colors relative z-10">
                    Start Consultation
                </button>
            </div>

            <div className="bg-white border border-gray-200 p-8 rounded-lg shadow-sm hover:shadow-md transition-shadow">
                <Building2 className="w-10 h-10 text-editorial-accent mb-4" />
                <h3 className="text-2xl font-display font-bold mb-2">Business Setup</h3>
                <p className="text-gray-600 mb-6 text-sm">Formation of S.R.O., Trade Licenses (Živnosť), and Tax Registration.</p>
                <button className="text-editorial-accent font-bold text-sm flex items-center gap-2 hover:gap-3 transition-all">
                    View Business Guides <ArrowRight className="w-4 h-4" />
                </button>
            </div>

            <div className="bg-white border border-gray-200 p-8 rounded-lg shadow-sm hover:shadow-md transition-shadow">
                <Users className="w-10 h-10 text-blue-900 mb-4" />
                <h3 className="text-2xl font-display font-bold mb-2">Civil & Family</h3>
                <p className="text-gray-600 mb-6 text-sm">Marriage registration, Birth certificates, and Family Reunion processes.</p>
                <button className="text-blue-900 font-bold text-sm flex items-center gap-2 hover:gap-3 transition-all">
                    View Civil Guides <ArrowRight className="w-4 h-4" />
                </button>
            </div>
        </div>

        {/* Resource Library */}
        <div className="bg-white rounded-lg border border-gray-200 p-8">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-display font-bold text-gray-900">Document Library</h2>
                <div className="flex gap-4 items-center">
                {isAdmin && (
                    <button className="text-xs flex items-center gap-1 text-editorial-accent font-bold border border-editorial-accent px-2 py-1 rounded hover:bg-editorial-accent hover:text-white transition-colors">
                    <Plus className="w-3 h-3" /> Upload PDF
                    </button>
                )}
                <button className="text-sm text-gray-500 hover:text-black font-sans">View all documents &rarr;</button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {MOCK_GUIDES.map(guide => (
                    <div key={guide.id} className="flex items-start gap-4 p-4 hover:bg-gray-50 rounded-lg transition-colors border border-transparent hover:border-gray-100 group">
                        <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center shrink-0 text-gray-500">
                            <FileText className="w-5 h-5" />
                        </div>
                        <div className="flex-1">
                            <div className="flex justify-between items-start">
                                <h4 className="font-bold text-gray-900 mb-1">{guide.title}</h4>
                                <div className="flex gap-2">
                                {isAdmin && <button className="text-gray-300 hover:text-blue-600 text-xs hidden group-hover:block">Edit</button>}
                                {guide.isDownloadable && (
                                    <Download className="w-4 h-4 text-gray-400 hover:text-editorial-accent cursor-pointer" />
                                )}
                                </div>
                            </div>
                            <span className="text-xs font-bold text-editorial-accent uppercase tracking-wider mb-2 block">{guide.category}</span>
                            <p className="text-sm text-gray-500 font-serif">{guide.description}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
      </>
      ) : activeTab === 'GENERATOR' ? (
          /* FEATURE: DOCUMENT GENERATOR */
          <div className="flex flex-col lg:flex-row gap-8">
              {/* Form Side */}
              <div className="w-full lg:w-1/3 bg-white p-6 rounded-xl border border-gray-200 shadow-sm no-print">
                  <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                      <Settings className="w-5 h-5 text-gray-400" /> Document Settings
                  </h3>
                  <div className="space-y-4">
                      <div>
                          <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Type</label>
                          <select className="w-full border border-gray-300 rounded p-2 text-sm bg-gray-50">
                              <option>Power of Attorney (Splnomocnenie)</option>
                              <option disabled>Lease Agreement (Coming Soon)</option>
                          </select>
                      </div>
                      
                      <div className="pt-4 border-t border-gray-100">
                          <label className="block text-xs font-bold uppercase text-gray-500 mb-2">Grantor (You)</label>
                          <input 
                            type="text" 
                            placeholder="Full Name" 
                            className="w-full border border-gray-300 rounded p-2 text-sm mb-2"
                            value={docData.grantor}
                            onChange={(e) => setDocData({...docData, grantor: e.target.value})}
                          />
                          <input 
                            type="text" 
                            placeholder="ID / Passport Number" 
                            className="w-full border border-gray-300 rounded p-2 text-sm"
                            value={docData.grantorId}
                            onChange={(e) => setDocData({...docData, grantorId: e.target.value})}
                          />
                      </div>

                      <div className="pt-4 border-t border-gray-100">
                          <label className="block text-xs font-bold uppercase text-gray-500 mb-2">Attorney (Representative)</label>
                          <input 
                            type="text" 
                            placeholder="Full Name" 
                            className="w-full border border-gray-300 rounded p-2 text-sm mb-2"
                            value={docData.attorney}
                            onChange={(e) => setDocData({...docData, attorney: e.target.value})}
                          />
                          <input 
                            type="text" 
                            placeholder="ID / Passport Number" 
                            className="w-full border border-gray-300 rounded p-2 text-sm"
                            value={docData.attorneyId}
                            onChange={(e) => setDocData({...docData, attorneyId: e.target.value})}
                          />
                      </div>

                      <div className="pt-4 border-t border-gray-100">
                          <label className="block text-xs font-bold uppercase text-gray-500 mb-2">Date</label>
                          <input 
                            type="date" 
                            className="w-full border border-gray-300 rounded p-2 text-sm"
                            value={docData.date}
                            onChange={(e) => setDocData({...docData, date: e.target.value})}
                          />
                      </div>

                      <button 
                        onClick={handlePrintDoc}
                        className="w-full mt-4 bg-editorial-black text-white py-3 rounded font-bold hover:bg-gray-800 transition-colors flex items-center justify-center gap-2"
                      >
                          <Printer className="w-4 h-4" /> Print Document
                      </button>
                  </div>
              </div>

              {/* Preview Side */}
              <div className="w-full lg:w-2/3 bg-white shadow-2xl p-12 min-h-[800px] text-black font-serif print-container relative">
                  <div className="text-center mb-12">
                      <h1 className="text-3xl font-bold uppercase tracking-widest mb-4 font-sans">SPLNOMOCNENIE</h1>
                      <h2 className="text-xl italic text-gray-600">(Power of Attorney)</h2>
                  </div>

                  <div className="space-y-8 leading-relaxed text-lg">
                      <p>
                          <strong>Dolupodpísaný/á (Undersigned):</strong><br/>
                          {docData.grantor || "______________________"}, narodený/á (born) ...................., 
                          bytom (residing at) ...................................................., 
                          číslo OP/Pasu (ID No.): <strong>{docData.grantorId || "______________________"}</strong>
                          <br/>
                          <em>(ďalej len "Splnomocniteľ")</em>
                      </p>

                      <p className="text-center font-bold font-sans my-8">týmto splnomocňujem (hereby authorize)</p>

                      <p>
                          <strong>Pána/Pani (Mr./Ms.):</strong><br/>
                          {docData.attorney || "______________________"}, narodený/á (born) ...................., 
                          bytom (residing at) ...................................................., 
                          číslo OP/Pasu (ID No.): <strong>{docData.attorneyId || "______________________"}</strong>
                          <br/>
                          <em>(ďalej len "Splnomocnenec")</em>
                      </p>

                      <p>
                          na všetky právne úkony spojené s: ....................................................................
                          ............................................................................................................
                          (to perform all legal acts related to...)
                      </p>

                      <p>
                          Toto splnomocnenie je platné v celom rozsahu. (This power of attorney is valid in its entirety.)
                      </p>
                  </div>

                  <div className="mt-24 flex justify-between">
                      <div className="text-center">
                          <p>V Bratislave, dňa {docData.date}</p>
                          <div className="mt-12 border-t border-black w-48 mx-auto"></div>
                          <p className="text-sm mt-2">{docData.grantor || "Signature"}</p>
                          <p className="text-xs text-gray-500">(Splnomocniteľ)</p>
                      </div>
                      <div className="text-center">
                          <div className="mt-16 border-t border-black w-48 mx-auto"></div>
                          <p className="text-sm mt-2">{docData.attorney || "Signature"}</p>
                          <p className="text-xs text-gray-500">(Splnomocnenec - prijímam)</p>
                      </div>
                  </div>
                  
                  <div className="absolute bottom-12 left-0 w-full text-center text-xs text-gray-400 font-sans no-print">
                      Generated by T&T Platform. Not a substitute for notary verification.
                  </div>
              </div>
          </div>
      ) : null}

      {/* Disclaimer */}
      <div className="mt-12 p-4 bg-yellow-50 border border-yellow-200 rounded text-xs text-yellow-800 flex gap-3 no-print">
         <Scale className="w-5 h-5 shrink-0" />
         <p>
            <strong>Disclaimer:</strong> The information provided on T&T ASSIST is for general informational purposes only and does not constitute legal advice. 
            For specific legal problems, please consult with our verified attorneys.
         </p>
      </div>
    </div>
  );
};