import React, { useState } from 'react';
import { MOCK_SERVICES } from '../constants';
import { AdminProps } from '../types';
import { Monitor, Calendar, Briefcase, ArrowRight, Code, Server, Smartphone, Edit3, Plus, Calculator, Check, QrCode, Link as LinkIcon, Download, Shield, Star } from 'lucide-react';

export const ITModule: React.FC<AdminProps> = ({ isAdmin }) => {
  const [estimateFeatures, setEstimateFeatures] = useState<string[]>([]);
  
  // Feature: QR Code Generator
  const [qrInput, setQrInput] = useState('https://tt-platform.eu');

  const getIcon = (name: string) => {
    switch(name) {
      case 'layout': return <Monitor className="w-6 h-6" />;
      case 'calendar': return <Calendar className="w-6 h-6" />;
      case 'briefcase': return <Briefcase className="w-6 h-6" />;
      case 'monitor': return <Monitor className="w-6 h-6" />;
      case 'shield': return <Shield className="w-6 h-6" />;
      case 'star': return <Star className="w-6 h-6" />;
      default: return <Code className="w-6 h-6" />;
    }
  };

  const ESTIMATOR_OPTIONS = [
    { id: 'design', label: 'Custom Design', price: 300 },
    { id: 'cms', label: 'Content Management (CMS)', price: 400 },
    { id: 'seo', label: 'Advanced SEO Setup', price: 200 },
    { id: 'eshop', label: 'E-commerce (Payment Gateway)', price: 800 },
    { id: 'admin', label: 'Admin Dashboard', price: 500 },
    { id: 'lang', label: 'Multi-language (SK/VN)', price: 250 },
  ];

  const toggleFeature = (id: string) => {
    if (estimateFeatures.includes(id)) {
      setEstimateFeatures(prev => prev.filter(f => f !== id));
    } else {
      setEstimateFeatures(prev => [...prev, id]);
    }
  };

  const calculateTotal = () => {
    const basePrice = 500; // Base setup
    const featuresPrice = estimateFeatures.reduce((acc, curr) => {
      const option = ESTIMATOR_OPTIONS.find(o => o.id === curr);
      return acc + (option ? option.price : 0);
    }, 0);
    return basePrice + featuresPrice;
  };

  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(qrInput)}`;

  return (
    <div className="bg-white">
      {/* Hero Section */}
      <div className="bg-editorial-black text-white py-12 px-8 relative">
        {isAdmin && (
          <div className="absolute top-4 right-4">
            <button className="flex items-center gap-2 text-white/50 hover:text-white text-sm border border-white/20 px-3 py-1 rounded">
              <Edit3 className="w-3 h-3" /> Edit Hero Text
            </button>
          </div>
        )}
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row gap-8 items-center justify-between">
          <div className="max-w-2xl">
            <div className="inline-block px-2 py-0.5 border border-gray-600 rounded-full text-[10px] font-bold tracking-widest uppercase mb-4 text-gray-300">
              T&T Digital Services
            </div>
            <h1 className="text-3xl md:text-4xl font-display font-bold leading-tight mb-4 uppercase">
              Modernize your business in Europe.
            </h1>
            <p className="text-base text-gray-400 font-serif mb-6 leading-relaxed max-w-lg">
              Tailored IT solutions for the Vietnamese community. From restaurant menus to complex legal booking systems.
            </p>
            <button className="bg-white text-editorial-black px-6 py-2 rounded font-bold hover:bg-gray-200 transition-colors text-sm">
              Get a Free Consultation
            </button>
          </div>
          
          <div className="flex gap-4">
             <div className="bg-gray-800 p-4 rounded-lg border border-gray-700 w-40 text-center">
                <Monitor className="w-6 h-6 text-editorial-accent mb-2 mx-auto" />
                <h3 className="font-bold text-sm">Web Development</h3>
             </div>
             <div className="bg-gray-800 p-4 rounded-lg border border-gray-700 w-40 text-center">
                <Server className="w-6 h-6 text-green-400 mb-2 mx-auto" />
                <h3 className="font-bold text-sm">Cloud Hosting</h3>
             </div>
          </div>
        </div>
      </div>

      {/* Packages Section */}
      <div className="max-w-6xl mx-auto py-20 px-8">
        <div className="text-center mb-16 relative">
          {isAdmin && (
             <button className="absolute right-0 top-0 flex items-center gap-2 bg-editorial-black text-white px-3 py-1 rounded text-sm hover:bg-gray-800">
               <Plus className="w-3 h-3" /> Add Package
             </button>
          )}
          <h2 className="text-3xl font-display font-bold mb-4">Popular Packages</h2>
          <p className="text-gray-600 font-serif max-w-2xl mx-auto">
            We've analyzed the most common needs of Vietnamese businesses in Slovakia and created these turnkey solutions.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-20">
          {MOCK_SERVICES.map(service => {
             const colorClass = service.color === 'green' ? 'text-green-600 border-green-200' :
                                service.color === 'blue' ? 'text-blue-600 border-blue-200' :
                                service.color === 'purple' ? 'text-purple-600 border-purple-200' :
                                service.color === 'red' ? 'text-red-600 border-red-200' :
                                service.color === 'yellow' ? 'text-yellow-600 border-yellow-200' : 'text-editorial-black border-gray-200';
             
             const bgClass = service.color === 'green' ? 'bg-green-50' :
                             service.color === 'blue' ? 'bg-blue-50' :
                             service.color === 'purple' ? 'bg-purple-50' :
                             service.color === 'red' ? 'bg-red-50' :
                             service.color === 'yellow' ? 'bg-yellow-50' : 'bg-white';

             return (
            <div key={service.id} className={`border rounded-lg p-8 hover:shadow-xl transition-shadow bg-editorial-paper flex flex-col relative group ${colorClass.split(' ')[1]}`}>
              {isAdmin && (
                <button className="absolute top-4 right-4 text-gray-400 hover:text-black opacity-0 group-hover:opacity-100 transition-opacity">
                  <Edit3 className="w-4 h-4" />
                </button>
              )}
              <div className={`w-12 h-12 rounded-full shadow-sm flex items-center justify-center mb-6 border ${bgClass} ${colorClass.split(' ')[0]} ${colorClass.split(' ')[1]}`}>
                {getIcon(service.icon)}
              </div>
              <h3 className="text-2xl font-bold font-display mb-2">{service.title}</h3>
              <p className="text-gray-600 mb-6 flex-1">{service.description}</p>
              
              <div className="mb-8">
                <span className={`text-3xl font-bold ${colorClass.split(' ')[0]}`}>{service.price}</span>
                <span className="text-gray-500 text-sm"> / one-time</span>
              </div>

              <ul className="space-y-3 mb-8">
                {service.features.map((feature, i) => (
                  <li key={i} className="flex items-center gap-3 text-sm text-gray-700">
                    <div className={`w-1.5 h-1.5 rounded-full ${colorClass.split(' ')[0].replace('text-', 'bg-')}`}></div>
                    {feature}
                  </li>
                ))}
              </ul>

              {service.idealFor && (
                  <div className="mb-8 p-4 bg-gray-50 rounded-lg border border-gray-100">
                      <p className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">Ideal For</p>
                      <ul className="space-y-1">
                          {service.idealFor.map((item, i) => (
                              <li key={i} className="text-sm font-medium text-gray-700 flex items-center gap-2">
                                  <Check className="w-3 h-3 text-gray-400" /> {item}
                              </li>
                          ))}
                      </ul>
                  </div>
              )}

              <button className={`w-full py-3 border rounded hover:text-white transition-colors font-medium flex items-center justify-center gap-2 group ${colorClass.split(' ')[1]} ${colorClass.split(' ')[0]} hover:${colorClass.split(' ')[0].replace('text-', 'bg-')}`}>
                View Details <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          )})}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
        </div>
      </div>

      {/* Bottom CTA */}
      <div className="bg-gray-50 border-t border-gray-200 py-16 px-8 text-center">
        <h2 className="text-2xl font-bold mb-4">Need a custom solution?</h2>
        <p className="text-gray-600 mb-8 max-w-lg mx-auto">
          We handle everything from SEO to complex inventory management systems tailored for cross-border trade.
        </p>
        <button className="text-editorial-accent font-bold hover:underline">
          Contact our specialized team &rarr;
        </button>
      </div>
    </div>
  );
};