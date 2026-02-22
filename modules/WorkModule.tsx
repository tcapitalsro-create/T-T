import React, { useState } from 'react';
import { MOCK_JOBS, MOCK_MARKET_ITEMS } from '../constants';
import { Job, MarketItem, AdminProps, TrackedJob, JobStatus, WorkShift } from '../types';
import { MapPin, Briefcase, DollarSign, Clock, Search, Filter, CheckCircle2, Plus, Trash2, Edit, X, Upload, ShoppingBag, Tag, Calculator, FileText, User, Mail, Phone, Download, Layout, ArrowRight, Sun, Moon, CalendarDays, Contact, QrCode } from 'lucide-react';

export const WorkModule: React.FC<AdminProps> = ({ isAdmin }) => {
  const [activeTab, setActiveTab] = useState<'JOBS' | 'MARKET' | 'CV' | 'TRACKER'>('JOBS');
  const [selectedJob, setSelectedJob] = useState<Job>(MOCK_JOBS[0]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const [isSalaryModalOpen, setIsSalaryModalOpen] = useState(false);
  const [isBusinessCardOpen, setIsBusinessCardOpen] = useState(false); // Feature state
  const [applicationStatus, setApplicationStatus] = useState<'idle' | 'success'>('idle');
  
  // Salary Calc State
  const [grossSalary, setGrossSalary] = useState(1500);

  // Feature: Job Tracker (Kanban) State
  const [trackedJobs, setTrackedJobs] = useState<TrackedJob[]>([
      { id: 't1', title: 'Head Chef', company: 'Golden Lotus', status: 'INTERVIEW', dateAdded: '2023-10-20' },
      { id: 't2', title: 'Waiter', company: 'Pho Viet', status: 'APPLIED', dateAdded: '2023-10-22' },
      { id: 't3', title: 'Driver', company: 'Bolt Food', status: 'SAVED', dateAdded: '2023-10-24' },
  ]);

  // Feature: CV Builder & Business Card State
  const [cvData, setCvData] = useState({
      name: 'Nguyen Van A',
      email: 'nguyen@example.com',
      phone: '+421 900 123 456',
      summary: 'Experienced professional looking for opportunities in gastronomy management.',
      experience: 'Head Chef at Golden Lotus (2020-2023)',
      education: 'Hotel Academy Bratislava (2016-2020)',
      role: 'Head Chef'
  });

  // Filter Logic
  const filteredJobs = MOCK_JOBS.filter(job => 
    job.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    job.company.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredMarketItems = MOCK_MARKET_ITEMS.filter(item => 
    item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleApplySubmit = (e: React.FormEvent) => {
      e.preventDefault();
      setApplicationStatus('success');
      
      // Auto-add to tracker
      const newTracked: TrackedJob = {
          id: `t-${Date.now()}`,
          title: selectedJob.title,
          company: selectedJob.company,
          status: 'APPLIED',
          dateAdded: new Date().toISOString().split('T')[0]
      };
      setTrackedJobs([...trackedJobs, newTracked]);

      setTimeout(() => {
          setIsApplyModalOpen(false);
          setApplicationStatus('idle');
      }, 2000);
  }

  const moveJob = (id: string, newStatus: JobStatus) => {
      setTrackedJobs(prev => prev.map(job => job.id === id ? { ...job, status: newStatus } : job));
  };

  const deleteTrackedJob = (id: string) => {
      setTrackedJobs(prev => prev.filter(job => job.id !== id));
  };

  // Simplified SK Salary Calc (2024 Approx)
  const insurance = grossSalary * 0.134; // 13.4% Social + Health
  const taxBase = grossSalary - insurance;
  const tax = Math.max(0, (taxBase - 470) * 0.19); // Assuming roughly 470 non-taxable (simplified)
  const netSalary = taxBase - tax;

  return (
    <div className="flex h-full bg-editorial-paper overflow-hidden relative">
      
      {/* Feature: Business Card Modal */}
      {isBusinessCardOpen && (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm overflow-hidden animate-in fade-in zoom-in duration-200 relative">
                  <button onClick={() => setIsBusinessCardOpen(false)} className="absolute top-4 right-4 text-white/80 hover:text-white z-10"><X className="w-5 h-5"/></button>
                  
                  {/* Card Preview */}
                  <div className="bg-editorial-black text-white p-8 relative overflow-hidden h-64 flex flex-col justify-center">
                      <div className="absolute top-0 right-0 w-32 h-32 bg-editorial-accent rounded-full blur-[50px] opacity-30 transform translate-x-1/2 -translate-y-1/2"></div>
                      <h2 className="text-2xl font-bold font-display uppercase tracking-widest mb-1">{cvData.name}</h2>
                      <p className="text-gray-400 text-sm mb-6">{cvData.role || 'Professional'}</p>
                      
                      <div className="space-y-2 text-sm">
                          <div className="flex items-center gap-2"><Mail className="w-3 h-3 text-editorial-accent"/> {cvData.email}</div>
                          <div className="flex items-center gap-2"><Phone className="w-3 h-3 text-editorial-accent"/> {cvData.phone}</div>
                      </div>

                      <div className="absolute bottom-6 right-6 bg-white p-2 rounded">
                          <QrCode className="w-12 h-12 text-black"/>
                      </div>
                  </div>

                  <div className="p-4 bg-gray-50 flex gap-2">
                      <button className="flex-1 bg-editorial-black text-white py-2 rounded text-sm font-bold hover:bg-gray-800">Download PNG</button>
                      <button onClick={() => setIsBusinessCardOpen(false)} className="px-4 py-2 border rounded text-sm hover:bg-gray-100">Close</button>
                  </div>
              </div>
          </div>
      )}

      {/* Salary Calculator Modal */}
      {isSalaryModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
             <div className="bg-white rounded-lg shadow-2xl w-full max-w-sm animate-in fade-in zoom-in duration-200">
                 <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                     <h3 className="font-bold text-gray-900 flex items-center gap-2">
                        <Calculator className="w-4 h-4 text-editorial-accent" /> Net Salary Estimator (SK)
                     </h3>
                     <button onClick={() => setIsSalaryModalOpen(false)}><X className="w-5 h-5 text-gray-400" /></button>
                 </div>
                 <div className="p-6">
                     <div className="mb-4">
                         <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Gross Monthly (€)</label>
                         <input 
                            type="number" 
                            value={grossSalary} 
                            onChange={(e) => setGrossSalary(Number(e.target.value))}
                            className="w-full border border-gray-200 rounded p-2 text-lg font-bold"
                         />
                     </div>
                     <div className="space-y-2 text-sm mb-6 bg-gray-50 p-3 rounded">
                         <div className="flex justify-between text-gray-500">
                             <span>Insurance (13.4%)</span>
                             <span className="text-red-500">-€{insurance.toFixed(2)}</span>
                         </div>
                         <div className="flex justify-between text-gray-500">
                             <span>Tax (19%)</span>
                             <span className="text-red-500">-€{tax.toFixed(2)}</span>
                         </div>
                     </div>
                     <div className="flex justify-between items-center pt-4 border-t border-gray-100">
                         <span className="font-bold text-lg">Net Salary</span>
                         <span className="font-mono text-2xl font-bold text-green-600">€{netSalary.toFixed(2)}</span>
                     </div>
                     <p className="text-[10px] text-gray-400 mt-4 text-center">Estimation only. Actual taxes may vary.</p>
                 </div>
             </div>
          </div>
      )}

      {/* Application Modal (Only for Jobs) */}
      {isApplyModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="bg-white rounded-lg shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200">
                  <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                      <h3 className="font-display font-bold text-xl">Apply for {selectedJob.title}</h3>
                      <button onClick={() => setIsApplyModalOpen(false)} className="text-gray-400 hover:text-black">
                          <X className="w-5 h-5" />
                      </button>
                  </div>
                  
                  {applicationStatus === 'success' ? (
                      <div className="p-12 text-center">
                          <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                              <CheckCircle2 className="w-8 h-8" />
                          </div>
                          <h4 className="font-bold text-xl mb-2">Application Sent!</h4>
                          <p className="text-gray-500">Good luck! The employer will contact you soon.</p>
                      </div>
                  ) : (
                      <form onSubmit={handleApplySubmit} className="p-6 space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                              <div>
                                  <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">First Name</label>
                                  <input required type="text" className="w-full border border-gray-200 rounded p-2 text-sm focus:border-editorial-accent outline-none" placeholder="Nguyen" />
                              </div>
                              <div>
                                  <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">Last Name</label>
                                  <input required type="text" className="w-full border border-gray-200 rounded p-2 text-sm focus:border-editorial-accent outline-none" placeholder="Van A" />
                              </div>
                          </div>
                          
                          <div>
                               <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">Email Address</label>
                               <input required type="email" className="w-full border border-gray-200 rounded p-2 text-sm focus:border-editorial-accent outline-none" placeholder="contact@example.com" />
                          </div>

                          <div>
                               <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">Cover Letter (Optional)</label>
                               <textarea className="w-full border border-gray-200 rounded p-2 text-sm focus:border-editorial-accent outline-none h-24 resize-none" placeholder="Tell us why you are a good fit..." />
                          </div>

                          <div className="border-2 border-dashed border-gray-200 rounded-lg p-6 text-center hover:bg-gray-50 transition-colors cursor-pointer">
                               <Upload className="w-6 h-6 text-gray-400 mx-auto mb-2" />
                               <p className="text-sm font-medium text-gray-600">Upload CV / Resume</p>
                               <p className="text-xs text-gray-400 mt-1">PDF, DOCX up to 5MB</p>
                          </div>

                          <div className="pt-4">
                              <button type="submit" className="w-full bg-editorial-black text-white py-3 rounded font-bold hover:bg-gray-800 transition-colors shadow-lg">
                                  Submit Application
                              </button>
                          </div>
                      </form>
                  )}
              </div>
          </div>
      )}

      {/* Feature 3: Sidebar with Tabs (Jobs vs Market vs CV vs Tracker) */}
      <div className={`${(activeTab === 'TRACKER') ? 'hidden' : 'flex'} w-full md:w-[400px] lg:w-[450px] flex-col border-r border-gray-200 bg-white z-10 shadow-lg no-print`}>
        <div className="p-6 border-b border-gray-200 bg-editorial-paper">
           <div className="flex justify-between items-start mb-4">
             <h2 className="text-2xl font-display font-bold text-editorial-black uppercase">T&T {activeTab === 'JOBS' ? 'Work' : (activeTab === 'CV' ? 'CV' : (activeTab === 'MARKET' ? 'Market' : 'Tracker'))}</h2>
             <div className="flex gap-2">
                 <button onClick={() => setIsBusinessCardOpen(true)} className="p-2 text-gray-400 hover:text-black border border-gray-200 rounded" title="Business Card">
                     <Contact className="w-4 h-4" />
                 </button>
                 <button onClick={() => setIsSalaryModalOpen(true)} className="p-2 text-gray-400 hover:text-green-600 border border-gray-200 rounded" title="Salary Calculator">
                     <Calculator className="w-4 h-4" />
                 </button>
                 {isAdmin && (
                   <button className="bg-editorial-black text-white p-2 rounded hover:bg-gray-800" title="Post Item">
                     <Plus className="w-4 h-4" />
                   </button>
                 )}
             </div>
           </div>
           
           {/* Tab Switcher */}
           <div className="flex bg-gray-200 p-1 rounded-lg mb-4 overflow-x-auto">
               <button onClick={() => setActiveTab('JOBS')} className={`flex-1 py-1.5 px-2 text-[10px] font-bold rounded flex items-center justify-center gap-1 transition-all ${activeTab === 'JOBS' ? 'bg-white shadow text-black' : 'text-gray-500'}`}><Briefcase className="w-3 h-3" /> Jobs</button>
               <button onClick={() => setActiveTab('MARKET')} className={`flex-1 py-1.5 px-2 text-[10px] font-bold rounded flex items-center justify-center gap-1 transition-all ${activeTab === 'MARKET' ? 'bg-white shadow text-black' : 'text-gray-500'}`}><ShoppingBag className="w-3 h-3" /> Market</button>
               <button onClick={() => setActiveTab('CV')} className={`flex-1 py-1.5 px-2 text-[10px] font-bold rounded flex items-center justify-center gap-1 transition-all ${activeTab === 'CV' ? 'bg-white shadow text-black' : 'text-gray-500'}`}><FileText className="w-3 h-3" /> CV</button>
               <button onClick={() => setActiveTab('TRACKER')} className={`flex-1 py-1.5 px-2 text-[10px] font-bold rounded flex items-center justify-center gap-1 transition-all ${activeTab === 'TRACKER' ? 'bg-white shadow text-black' : 'text-gray-500'}`}><Layout className="w-3 h-3" /> Tracker</button>
           </div>
           
           <div className="relative">
             <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
             <input 
               type="text" 
               placeholder={activeTab === 'JOBS' ? "Search jobs..." : "Search items..."} 
               className="w-full pl-9 pr-3 py-2 bg-white border border-gray-200 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-editorial-accent"
               value={searchTerm}
               onChange={(e) => setSearchTerm(e.target.value)}
             />
           </div>
        </div>

        <div className="flex-1 overflow-y-auto bg-white">
          {activeTab === 'JOBS' ? (
              // JOBS LIST
              filteredJobs.map(job => (
                <div 
                  key={job.id}
                  onClick={() => setSelectedJob(job)}
                  className={`p-5 border-b border-gray-100 cursor-pointer transition-all hover:bg-gray-50 group relative
                    ${selectedJob.id === job.id ? 'bg-blue-50/50 border-l-4 border-l-editorial-accent' : 'border-l-4 border-l-transparent'}
                  `}
                >
                  <div className="flex justify-between items-start mb-1">
                    <h3 className={`font-bold font-sans ${selectedJob.id === job.id ? 'text-black' : 'text-gray-700'}`}>
                      {job.title}
                    </h3>
                    {job.isFeatured && (
                      <span className="bg-editorial-black text-white text-[10px] px-2 py-0.5 rounded uppercase tracking-wider font-bold">New</span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600 mb-3">{job.company}</p>
                  
                  <div className="flex flex-wrap gap-2 text-xs text-gray-500">
                    <span className="flex items-center gap-1 bg-gray-100 px-2 py-1 rounded">
                      <MapPin className="w-3 h-3" /> {job.location}
                    </span>
                    <span className="flex items-center gap-1 bg-gray-100 px-2 py-1 rounded">
                      <Briefcase className="w-3 h-3" /> {job.type}
                    </span>
                  </div>
                </div>
              ))
          ) : activeTab === 'MARKET' ? (
              // MARKETPLACE LIST
              <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50">
                  {filteredMarketItems.map(item => (
                      <div key={item.id} className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm hover:shadow-md cursor-pointer group">
                          <div className="aspect-square bg-gray-100 relative">
                              <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
                              <span className="absolute bottom-2 left-2 bg-black/70 text-white text-xs px-2 py-1 rounded font-bold">
                                  {item.price}
                              </span>
                          </div>
                          <div className="p-3">
                              <h3 className="font-bold text-sm text-gray-900 leading-tight mb-1 truncate">{item.title}</h3>
                              <div className="flex justify-between items-center text-[10px] text-gray-500">
                                  <span>{item.location.split('-')[0]}</span>
                                  <span>{item.postedAt}</span>
                              </div>
                          </div>
                      </div>
                  ))}
                  <div className="col-span-2 text-center p-4 text-xs text-gray-400 italic">
                      Disclaimer: T&T Platform is not responsible for transactions.
                  </div>
              </div>
          ) : activeTab === 'CV' ? (
              // FEATURE: CV BUILDER INPUTS
              <div className="p-6 space-y-4">
                  <h3 className="font-bold text-sm uppercase tracking-widest text-gray-500">Personal Info</h3>
                  <input className="w-full p-2 border rounded text-sm" placeholder="Full Name" value={cvData.name} onChange={e => setCvData({...cvData, name: e.target.value})} />
                  <input className="w-full p-2 border rounded text-sm" placeholder="Professional Role" value={cvData.role} onChange={e => setCvData({...cvData, role: e.target.value})} />
                  <input className="w-full p-2 border rounded text-sm" placeholder="Email" value={cvData.email} onChange={e => setCvData({...cvData, email: e.target.value})} />
                  <input className="w-full p-2 border rounded text-sm" placeholder="Phone" value={cvData.phone} onChange={e => setCvData({...cvData, phone: e.target.value})} />
                  
                  <h3 className="font-bold text-sm uppercase tracking-widest text-gray-500 mt-4">Profile</h3>
                  <textarea className="w-full p-2 border rounded text-sm h-24" placeholder="Summary..." value={cvData.summary} onChange={e => setCvData({...cvData, summary: e.target.value})} />
                  
                  <h3 className="font-bold text-sm uppercase tracking-widest text-gray-500 mt-4">Experience & Education</h3>
                  <textarea className="w-full p-2 border rounded text-sm h-24" placeholder="Experience..." value={cvData.experience} onChange={e => setCvData({...cvData, experience: e.target.value})} />
                  <input className="w-full p-2 border rounded text-sm" placeholder="Education" value={cvData.education} onChange={e => setCvData({...cvData, education: e.target.value})} />
              </div>
          ) : null}
        </div>
      </div>

      {/* FEATURE: JOB TRACKER (KANBAN) - Full Screen Mode */}
      {activeTab === 'TRACKER' && (
          <div className="flex-1 bg-gray-50 p-8 h-full overflow-hidden flex flex-col">
              <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                      <Layout className="w-6 h-6 text-editorial-accent" /> Job Application Tracker
                  </h2>
                  <button onClick={() => setActiveTab('JOBS')} className="text-sm font-bold text-gray-500 hover:text-black flex items-center gap-2">
                      <X className="w-4 h-4" /> Exit Tracker
                  </button>
              </div>
              
              <div className="flex-1 overflow-x-auto">
                  <div className="flex gap-6 h-full min-w-[1000px]">
                      {(['SAVED', 'APPLIED', 'INTERVIEW', 'OFFER'] as JobStatus[]).map(status => (
                          <div key={status} className="w-72 bg-gray-100 rounded-lg flex flex-col h-full border border-gray-200">
                              <div className="p-4 font-bold text-xs uppercase tracking-widest text-gray-500 border-b border-gray-200 flex justify-between">
                                  {status}
                                  <span className="bg-gray-200 px-2 rounded-full text-black">{trackedJobs.filter(j => j.status === status).length}</span>
                              </div>
                              <div className="p-3 flex-1 overflow-y-auto space-y-3">
                                  {trackedJobs.filter(j => j.status === status).map(job => (
                                      <div key={job.id} className="bg-white p-4 rounded shadow-sm border border-gray-200 group relative">
                                          <h4 className="font-bold text-sm mb-1">{job.title}</h4>
                                          <p className="text-xs text-gray-500 mb-3">{job.company}</p>
                                          <div className="flex justify-between items-center pt-2 border-t border-gray-100">
                                              <button onClick={() => deleteTrackedJob(job.id)} className="text-gray-300 hover:text-red-500"><Trash2 className="w-3 h-3" /></button>
                                              <div className="flex gap-1">
                                                  {status !== 'SAVED' && (
                                                      <button onClick={() => moveJob(job.id, status === 'OFFER' ? 'INTERVIEW' : status === 'INTERVIEW' ? 'APPLIED' : 'SAVED')} className="p-1 hover:bg-gray-100 rounded rotate-180"><ArrowRight className="w-3 h-3" /></button>
                                                  )}
                                                  {status !== 'OFFER' && (
                                                      <button onClick={() => moveJob(job.id, status === 'SAVED' ? 'APPLIED' : status === 'APPLIED' ? 'INTERVIEW' : 'OFFER')} className="p-1 hover:bg-gray-100 rounded"><ArrowRight className="w-3 h-3" /></button>
                                                  )}
                                              </div>
                                          </div>
                                      </div>
                                  ))}
                              </div>
                          </div>
                      ))}
                  </div>
              </div>
          </div>
      )}

      {/* Detail Column (Hidden in Tracker/Shifts mode) */}
      <div className={`flex-1 overflow-y-auto bg-white ${(activeTab === 'TRACKER') ? 'hidden' : 'hidden md:block'} print-container`}>
        {activeTab === 'JOBS' && selectedJob ? (
          <div className="max-w-3xl mx-auto p-12">
            <div className="mb-8 pb-8 border-b border-gray-100 relative">
               {isAdmin && (
                 <div className="absolute top-0 right-0">
                    <button className="flex items-center gap-2 text-sm text-gray-500 hover:text-black border border-gray-200 px-3 py-1 rounded">
                      <Edit className="w-3 h-3" /> Edit Posting
                    </button>
                 </div>
               )}
               <div className="flex items-center gap-2 mb-4">
                  <span className="text-xs font-bold tracking-widest text-editorial-accent uppercase">Job Opportunity</span>
                  <span className="text-gray-300">|</span>
                  <span className="text-xs text-gray-500">Posted {selectedJob.postedAt}</span>
               </div>
               
               <h1 className="text-4xl font-display font-bold text-gray-900 mb-2">{selectedJob.title}</h1>
               <h2 className="text-xl font-serif italic text-gray-600 mb-6">{selectedJob.company}</h2>

               <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <div className="p-4 bg-gray-50 rounded border border-gray-100">
                    <div className="flex items-center gap-2 text-gray-500 text-xs uppercase tracking-wide mb-1">
                       <DollarSign className="w-3 h-3" /> Salary
                    </div>
                    <div className="font-bold text-gray-900">{selectedJob.salary}</div>
                  </div>
                  <div className="p-4 bg-gray-50 rounded border border-gray-100">
                    <div className="flex items-center gap-2 text-gray-500 text-xs uppercase tracking-wide mb-1">
                       <Briefcase className="w-3 h-3" /> Type
                    </div>
                    <div className="font-bold text-gray-900">{selectedJob.type}</div>
                  </div>
                  <div className="p-4 bg-gray-50 rounded border border-gray-100">
                    <div className="flex items-center gap-2 text-gray-500 text-xs uppercase tracking-wide mb-1">
                       <MapPin className="w-3 h-3" /> Location
                    </div>
                    <div className="font-bold text-gray-900">{selectedJob.location}</div>
                  </div>
               </div>
            </div>

            <div className="prose prose-lg prose-headings:font-display text-gray-700 mb-8">
               <h3>About the Role</h3>
               <p>{selectedJob.description}</p>
               
               <h3>Requirements</h3>
               <ul className="list-none pl-0 space-y-2">
                 {selectedJob.requirements.map((req, idx) => (
                   <li key={idx} className="flex items-start gap-3">
                     <CheckCircle2 className="w-5 h-5 text-editorial-accent shrink-0 mt-1" />
                     <span>{req}</span>
                   </li>
                 ))}
               </ul>
            </div>

            <div className="mt-12 pt-8 border-t border-gray-200">
               <div className="flex gap-4">
                   <button 
                    onClick={() => setIsApplyModalOpen(true)}
                    className="flex-1 bg-editorial-accent text-white px-8 py-3 rounded font-medium shadow-lg hover:bg-red-800 transition-colors"
                   >
                    Apply for this Position
                   </button>
               </div>
               <p className="mt-4 text-xs text-gray-500">
                 By applying, you agree to T&T Work's terms of service. Your CV will be sent directly to the employer.
               </p>
            </div>
          </div>
        ) : activeTab === 'MARKET' ? (
            <div className="h-full flex flex-col items-center justify-center text-gray-400 p-8 text-center">
                <ShoppingBag className="w-16 h-16 text-gray-200 mb-4" />
                <h3 className="text-xl font-bold text-gray-600 mb-2">Marketplace Preview</h3>
                <p className="max-w-md">Select an item from the list to contact the seller. This section is for community trading. Please exercise caution when buying used items.</p>
                <button className="mt-6 bg-editorial-black text-white px-6 py-2 rounded font-bold">Post an Ad (Free)</button>
            </div>
        ) : activeTab === 'CV' ? (
            // FEATURE: CV PREVIEW
            <div className="h-full bg-gray-100 p-8 overflow-y-auto">
                <div className="bg-white shadow-2xl w-full max-w-[210mm] min-h-[297mm] mx-auto p-12 relative text-black">
                    <div className="border-b-4 border-black pb-6 mb-8 flex justify-between items-start">
                        <div>
                            <h1 className="text-4xl font-bold uppercase tracking-wider mb-2">{cvData.name}</h1>
                            <p className="text-gray-600 text-lg">{cvData.summary}</p>
                        </div>
                        <div className="text-right text-sm space-y-1">
                            <div className="flex items-center justify-end gap-2"><Mail className="w-3 h-3"/> {cvData.email}</div>
                            <div className="flex items-center justify-end gap-2"><Phone className="w-3 h-3"/> {cvData.phone}</div>
                        </div>
                    </div>

                    <div className="mb-8">
                        <h2 className="text-lg font-bold uppercase tracking-widest border-b border-gray-200 mb-4 pb-1">Experience</h2>
                        <div className="mb-4">
                            <p className="whitespace-pre-wrap">{cvData.experience}</p>
                        </div>
                    </div>

                    <div className="mb-8">
                        <h2 className="text-lg font-bold uppercase tracking-widest border-b border-gray-200 mb-4 pb-1">Education</h2>
                        <div className="mb-4">
                            <p className="whitespace-pre-wrap">{cvData.education}</p>
                        </div>
                    </div>

                    <button onClick={() => window.print()} className="absolute top-4 right-4 no-print bg-editorial-black text-white p-3 rounded-full hover:bg-gray-800 shadow-lg" title="Print/Save PDF">
                        <Download className="w-5 h-5" />
                    </button>
                </div>
            </div>
        ) : (
          <div className="h-full flex items-center justify-center text-gray-400">
            Select an item to view details
          </div>
        )}
      </div>
    </div>
  );
};