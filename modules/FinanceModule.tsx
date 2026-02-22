import React, { useState, useEffect } from 'react';
import { MOCK_RATES, MOCK_ARTICLES } from '../constants';
import { AdminProps, ExchangeRate, Expense, InvoiceItem } from '../types';
import { TrendingUp, TrendingDown, Minus, PieChart, RefreshCw, Plus, ArrowRightLeft, Coins, Receipt, Home, Wallet, Trash2, Printer, FileText, Coffee, Car, ShoppingBag } from 'lucide-react';

export const FinanceModule: React.FC<AdminProps> = ({ isAdmin }) => {
  // Investment State
  const [investment, setInvestment] = useState(1000);
  const [years, setYears] = useState(10);
  const [rate, setRate] = useState(7); 

  // Converter State
  const [convertAmount, setConvertAmount] = useState<number>(100);
  const [selectedCurrency, setSelectedCurrency] = useState<string>('EUR');
  const [direction, setDirection] = useState<'TO_VND' | 'FROM_VND'>('TO_VND');
  
  // Real-time Fiat Rates State
  const [fiatRates, setFiatRates] = useState<Record<string, number>>({
      EUR: 25000,
      HUF: 65,
      CZK: 1000,
      GBP: 29000
  });
  const [lastUpdatedFiat, setLastUpdatedFiat] = useState<string>('');

  // VAT (DPH) State
  const [vatPrice, setVatPrice] = useState<number>(100);
  const [vatRate, setVatRate] = useState<number>(20); // 20% SK Standard

  // Feature 4: Mortgage/Loan State
  const [loanAmount, setLoanAmount] = useState(100000);
  const [loanRate, setLoanRate] = useState(4.5);
  const [loanTerm, setLoanTerm] = useState(30);

  // Feature: Invoice Generator State
  const [showInvoice, setShowInvoice] = useState(false);
  const [invoiceItems, setInvoiceItems] = useState<InvoiceItem[]>([
      { desc: 'Consultation', qty: 2, price: 50 },
      { desc: 'Web Design', qty: 1, price: 300 }
  ]);
  const [invoiceDetails, setInvoiceDetails] = useState({
      supplierName: 'Nguyen Van A - IT Services',
      supplierIco: '12345678',
      customerName: 'Client Company s.r.o.',
      date: new Date().toISOString().split('T')[0]
  });

  // Feature: Budget Planner State
  const [expenses, setExpenses] = useState<Expense[]>([
      { id: '1', label: 'Rent', amount: 600, category: 'Housing' },
      { id: '2', label: 'Groceries', amount: 250, category: 'Food' },
      { id: '3', label: 'Bus Pass', amount: 40, category: 'Transport' },
  ]);
  const [newExpenseName, setNewExpenseName] = useState('');
  const [newExpenseAmount, setNewExpenseAmount] = useState('');
  const [newExpenseCat, setNewExpenseCat] = useState<'Housing'|'Food'|'Transport'|'Leisure'>('Food');

  // --- Real-time Fiat Fetching ---
  const fetchFiatData = async () => {
      try {
          // Open Exchange Rate API (Free Tier) - Fetching rates relative to EUR
          const response = await fetch('https://open.er-api.com/v6/latest/EUR');
          if (!response.ok) throw new Error('API Error');
          const data = await response.json();
          
          // VND is base for our app converter logic mostly, but we store rates relative to VND for display
          // API gives 1 EUR = X VND.
          const eurToVnd = data.rates.VND;
          const czkToVnd = data.rates.VND / data.rates.CZK;
          const hufToVnd = data.rates.VND / data.rates.HUF;
          const gbpToVnd = data.rates.VND / data.rates.GBP;

          setFiatRates({
              EUR: eurToVnd,
              HUF: hufToVnd,
              CZK: czkToVnd,
              GBP: gbpToVnd
          });
          setLastUpdatedFiat(new Date().toLocaleTimeString());
      } catch (e) {
          console.error("Fiat fetch failed, using fallback");
      }
  };

  useEffect(() => {
      fetchFiatData();
      const interval = setInterval(fetchFiatData, 600000); // Update every 10 min
      return () => clearInterval(interval);
  }, []);

  // Investment Calculations
  const futureValue = investment * Math.pow((1 + rate / 100), years);
  const totalInterest = futureValue - investment;

  // Converter Calculations
  const currentRate = fiatRates[selectedCurrency] || 25000;
  const convertedValue = direction === 'TO_VND' 
      ? convertAmount * currentRate 
      : convertAmount / currentRate;

  const toggleDirection = () => {
      setDirection(prev => prev === 'TO_VND' ? 'FROM_VND' : 'TO_VND');
  };

  // VAT Calculations
  const priceWithoutVat = vatPrice;
  const priceWithVat = vatPrice * (1 + vatRate / 100);
  const vatAmount = priceWithVat - priceWithoutVat;

  // Loan Calculation
  const monthlyRate = loanRate / 100 / 12;
  const numberOfPayments = loanTerm * 12;
  const mortgagePayment = loanAmount * (monthlyRate * Math.pow(1 + monthlyRate, numberOfPayments)) / (Math.pow(1 + monthlyRate, numberOfPayments) - 1);
  const totalLoanCost = mortgagePayment * numberOfPayments;

  // Budget Calculations
  const totalBudget = expenses.reduce((acc, curr) => acc + curr.amount, 0);
  const categories = {
      Housing: expenses.filter(e => e.category === 'Housing').reduce((a,c) => a + c.amount, 0),
      Food: expenses.filter(e => e.category === 'Food').reduce((a,c) => a + c.amount, 0),
      Transport: expenses.filter(e => e.category === 'Transport').reduce((a,c) => a + c.amount, 0),
      Leisure: expenses.filter(e => e.category === 'Leisure').reduce((a,c) => a + c.amount, 0),
  };
  
  // Simple conic gradient for pie chart
  const p1 = (categories.Housing / totalBudget) * 100 || 0;
  const p2 = p1 + (categories.Food / totalBudget) * 100 || 0;
  const p3 = p2 + (categories.Transport / totalBudget) * 100 || 0;
  
  const pieGradient = `conic-gradient(
      #3b82f6 0% ${p1}%, 
      #10b981 ${p1}% ${p2}%, 
      #f59e0b ${p2}% ${p3}%, 
      #ef4444 ${p3}% 100%
  )`;

  const addExpense = () => {
      if(newExpenseName && newExpenseAmount) {
          setExpenses([...expenses, {
              id: Date.now().toString(),
              label: newExpenseName,
              amount: parseFloat(newExpenseAmount),
              category: newExpenseCat
          }]);
          setNewExpenseName('');
          setNewExpenseAmount('');
      }
  };

  const deleteExpense = (id: string) => {
      setExpenses(prev => prev.filter(e => e.id !== id));
  };

  const activeRates = Object.entries(fiatRates).map(([key, val]) => ({
      pair: `${key} / VND`,
      rate: val,
      change: 0,
      trend: 'neutral' as const
  }));

  // Invoice Logic
  const addInvoiceItem = () => {
      setInvoiceItems([...invoiceItems, { desc: 'New Item', qty: 1, price: 0 }]);
  };
  const updateItem = (index: number, field: string, value: any) => {
      const newItems = [...invoiceItems];
      // @ts-ignore
      newItems[index][field] = value;
      setInvoiceItems(newItems);
  };
  const invoiceTotal = invoiceItems.reduce((acc, item) => acc + (item.qty * item.price), 0);

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <header className="mb-10 flex flex-col md:flex-row justify-between items-end border-b border-black pb-4 no-print">
        <div>
            <h1 className="text-6xl font-display font-bold text-gray-900 mb-2 uppercase">T&T FINANCE</h1>
            <p className="text-xl font-serif italic text-gray-500">Wealth management for the modern diaspora.</p>
        </div>
        <div className="text-right mt-4 md:mt-0 flex flex-col items-end gap-2">
             <button onClick={() => setShowInvoice(!showInvoice)} className="bg-editorial-black text-white px-4 py-2 rounded text-sm font-bold flex items-center gap-2">
                 {showInvoice ? 'Show Dashboard' : 'Invoice Generator'} <FileText className="w-4 h-4" />
             </button>
             {isAdmin && (
               <button className="mt-2 text-xs flex items-center gap-1 text-gray-400 hover:text-black ml-auto">
                 <RefreshCw className="w-3 h-3" /> Sync API
               </button>
             )}
        </div>
      </header>

      {/* FEATURE: INVOICE GENERATOR (Full View) */}
      {showInvoice ? (
          <div className="bg-white shadow-xl max-w-3xl mx-auto p-12 print-container relative">
              <button onClick={() => window.print()} className="absolute top-8 right-8 no-print bg-blue-600 text-white p-2 rounded hover:bg-blue-700"><Printer className="w-5 h-5"/></button>
              
              <div className="flex justify-between mb-12">
                  <div>
                      <h2 className="text-4xl font-bold uppercase tracking-wider mb-4 text-gray-900">INVOICE</h2>
                      <input className="text-sm border-b border-dashed border-gray-300 w-full mb-1" value={invoiceDetails.supplierName} onChange={e => setInvoiceDetails({...invoiceDetails, supplierName: e.target.value})} />
                      <input className="text-sm border-b border-dashed border-gray-300 w-full" value={`IČO: ${invoiceDetails.supplierIco}`} onChange={e => setInvoiceDetails({...invoiceDetails, supplierIco: e.target.value.replace('IČO: ', '')})} />
                  </div>
                  <div className="text-right">
                      <input type="date" className="text-sm border-b border-dashed border-gray-300 mb-2 text-right" value={invoiceDetails.date} onChange={e => setInvoiceDetails({...invoiceDetails, date: e.target.value})} />
                      <div className="text-gray-500 text-xs">Invoice # {Math.floor(Math.random()*1000)}</div>
                  </div>
              </div>

              <div className="mb-12">
                  <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Bill To</h3>
                  <input className="text-lg font-bold border-b border-dashed border-gray-300 w-full" value={invoiceDetails.customerName} onChange={e => setInvoiceDetails({...invoiceDetails, customerName: e.target.value})} />
              </div>

              <table className="w-full mb-12">
                  <thead>
                      <tr className="border-b-2 border-black text-left text-xs font-bold uppercase tracking-widest">
                          <th className="py-2">Description</th>
                          <th className="py-2 text-right">Qty</th>
                          <th className="py-2 text-right">Price</th>
                          <th className="py-2 text-right">Total</th>
                      </tr>
                  </thead>
                  <tbody>
                      {invoiceItems.map((item, idx) => (
                          <tr key={idx} className="border-b border-gray-100">
                              <td className="py-2">
                                  <input className="w-full" value={item.desc} onChange={e => updateItem(idx, 'desc', e.target.value)} />
                              </td>
                              <td className="py-2 text-right w-16">
                                  <input type="number" className="w-full text-right" value={item.qty} onChange={e => updateItem(idx, 'qty', Number(e.target.value))} />
                              </td>
                              <td className="py-2 text-right w-24">
                                  <input type="number" className="w-full text-right" value={item.price} onChange={e => updateItem(idx, 'price', Number(e.target.value))} />
                              </td>
                              <td className="py-2 text-right font-mono">
                                  €{(item.qty * item.price).toFixed(2)}
                              </td>
                          </tr>
                      ))}
                  </tbody>
              </table>

              <button onClick={addInvoiceItem} className="no-print mb-8 text-sm text-blue-600 font-bold flex items-center gap-1 hover:underline"><Plus className="w-3 h-3"/> Add Item</button>

              <div className="flex justify-end">
                  <div className="w-48">
                      <div className="flex justify-between mb-2">
                          <span className="text-gray-500">Subtotal</span>
                          <span>€{invoiceTotal.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between mb-4 pb-4 border-b border-gray-200">
                          <span className="text-gray-500">Tax (0%)</span>
                          <span>€0.00</span>
                      </div>
                      <div className="flex justify-between text-xl font-bold">
                          <span>Total</span>
                          <span>€{invoiceTotal.toFixed(2)}</span>
                      </div>
                  </div>
              </div>
          </div>
      ) : (
      <>
      {/* Ticker / Exchange Rates & Quick Converter */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-12">
        <div className="lg:col-span-2 relative">
             <div className="flex justify-between items-center mb-3">
                 <h2 className="text-lg font-display font-bold text-gray-900">Exchange Rates (Fiat)</h2>
                 <div className="flex items-center gap-2 text-xs text-gray-400">
                     {lastUpdatedFiat && <span>Updated: {lastUpdatedFiat}</span>}
                 </div>
             </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {activeRates.map((item) => (
                    <div key={item.pair} className="bg-white p-6 rounded shadow-sm border border-gray-200 flex flex-col justify-between h-32 relative group">
                        <div className="flex justify-between items-start">
                            <span className="text-gray-500 font-bold text-sm">{item.pair}</span>
                            {item.trend === 'up' && <TrendingUp className="w-5 h-5 text-green-500" />}
                            {item.trend === 'down' && <TrendingDown className="w-5 h-5 text-editorial-accent" />}
                            {item.trend === 'neutral' && <Minus className="w-5 h-5 text-gray-400" />}
                        </div>
                        <div>
                            <span className="text-3xl font-mono font-bold text-gray-900 block">
                                {item.rate.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                            </span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
        
        {/* Advanced Quick Converter Widget */}
        <div className="bg-editorial-accent text-white p-6 rounded shadow-lg flex flex-col justify-between">
            <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-2">
                    <Coins className="w-5 h-5" />
                    <span className="font-bold text-sm uppercase tracking-wide">Converter</span>
                </div>
                <button onClick={toggleDirection} className="hover:bg-white/20 p-1 rounded transition-colors" title="Swap Direction">
                    <ArrowRightLeft className="w-4 h-4" />
                </button>
            </div>
            
            <div className="space-y-3">
                <div className="flex items-center gap-2">
                     {/* Input Currency Selector */}
                    <select 
                        value={direction === 'TO_VND' ? selectedCurrency : 'VND'}
                        onChange={(e) => direction === 'TO_VND' && setSelectedCurrency(e.target.value)}
                        disabled={direction === 'FROM_VND'}
                        className="bg-white/10 text-white border border-white/20 rounded px-2 py-1 text-xs font-bold focus:outline-none appearance-none cursor-pointer"
                    >
                        {direction === 'FROM_VND' ? <option>VND</option> : Object.keys(fiatRates).map(c => <option key={c} value={c}>{c}</option>)}
                    </select>

                    <input 
                       type="number"
                       value={convertAmount}
                       onChange={(e) => setConvertAmount(Number(e.target.value))}
                       className="flex-1 bg-white/10 border border-white/20 rounded px-2 py-1 text-right font-mono focus:outline-none focus:bg-white/20"
                    />
                </div>
                
                <div className="h-px bg-white/20"></div>
                
                <div className="flex items-center justify-between">
                     <div className="flex items-center gap-2">
                         <span className="text-xs opacity-70">=</span >
                         <select 
                            value={direction === 'TO_VND' ? 'VND' : selectedCurrency}
                            onChange={(e) => direction === 'FROM_VND' && setSelectedCurrency(e.target.value)}
                            disabled={direction === 'TO_VND'}
                            className="bg-transparent text-white border-none p-0 text-sm font-bold opacity-80 focus:outline-none appearance-none"
                        >
                             {direction === 'TO_VND' ? <option>VND</option> : Object.keys(fiatRates).map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                     </div>
                     
                     <span className="font-mono text-xl font-bold truncate max-w-[150px] text-right" title={convertedValue.toLocaleString()}>
                         {convertedValue.toLocaleString(undefined, { maximumFractionDigits: direction === 'TO_VND' ? 0 : 2 })}
                     </span>
                </div>
            </div>
            <p className="text-[10px] mt-4 opacity-60 text-right">Rate: 1 {selectedCurrency} = {currentRate.toLocaleString(undefined, { maximumFractionDigits: 0 })} VND</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Main Tools Column */}
        <div className="lg:col-span-2 space-y-8">
            
            {/* FEATURE: BUDGET PLANNER */}
            <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
                <div className="p-6 border-b border-gray-100 flex items-center gap-3 bg-gray-50/50">
                    <div className="p-2 bg-indigo-100 rounded-lg text-indigo-600">
                        <Wallet className="w-6 h-6" />
                    </div>
                    <div>
                        <h2 className="text-xl font-display font-bold text-gray-900">Budget Planner</h2>
                        <p className="text-xs text-gray-500">Track your monthly expenses and savings.</p>
                    </div>
                </div>
                
                <div className="p-8 flex flex-col xl:flex-row gap-12">
                    {/* Left Column: Input & List */}
                    <div className="flex-1 space-y-8">
                        {/* Add Expense Form */}
                        <div className="bg-gray-50 p-6 rounded-xl border border-gray-200">
                            <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-4">Add New Expense</label>
                            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                                <div className="md:col-span-5">
                                    <input 
                                        className="w-full border border-gray-200 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all" 
                                        placeholder="e.g. Rent, Groceries..." 
                                        value={newExpenseName} 
                                        onChange={(e) => setNewExpenseName(e.target.value)} 
                                    />
                                </div>
                                <div className="md:col-span-3">
                                    <div className="relative">
                                        <span className="absolute left-3 top-3 text-gray-400 text-sm">€</span>
                                        <input 
                                            type="number" 
                                            className="w-full border border-gray-200 rounded-lg p-3 pl-7 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all" 
                                            placeholder="0.00" 
                                            value={newExpenseAmount} 
                                            onChange={(e) => setNewExpenseAmount(e.target.value)} 
                                        />
                                    </div>
                                </div>
                                <div className="md:col-span-3">
                                    <select 
                                        className="w-full border border-gray-200 rounded-lg p-3 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all" 
                                        value={newExpenseCat} 
                                        onChange={(e) => setNewExpenseCat(e.target.value as any)}
                                    >
                                        <option value="Housing">Housing</option>
                                        <option value="Food">Food</option>
                                        <option value="Transport">Transport</option>
                                        <option value="Leisure">Leisure</option>
                                    </select>
                                </div>
                                <div className="md:col-span-1">
                                    <button 
                                        onClick={addExpense} 
                                        className="w-full h-full min-h-[46px] bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 active:scale-95 transition-all flex items-center justify-center shadow-md shadow-indigo-200"
                                    >
                                        <Plus className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>
                        </div>
                        
                        {/* Expense List */}
                        <div>
                            <div className="flex justify-between items-end mb-4">
                                <h3 className="font-bold text-sm text-gray-900">Recent Expenses</h3>
                                <span className="text-xs text-gray-400">{expenses.length} items</span>
                            </div>
                            <div className="max-h-[400px] overflow-y-auto pr-2 space-y-3 custom-scrollbar">
                                {expenses.length === 0 ? (
                                    <div className="text-center py-12 text-gray-400 text-sm border-2 border-dashed border-gray-100 rounded-xl">
                                        No expenses added yet.
                                    </div>
                                ) : (
                                    expenses.map(e => (
                                        <div key={e.id} className="flex justify-between items-center p-4 bg-white border border-gray-100 rounded-xl hover:shadow-md hover:border-indigo-100 transition-all group">
                                            <div className="flex items-center gap-4">
                                                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white shadow-sm shrink-0
                                                    ${e.category === 'Housing' ? 'bg-blue-500' : 
                                                      e.category === 'Food' ? 'bg-emerald-500' : 
                                                      e.category === 'Transport' ? 'bg-amber-500' : 'bg-rose-500'}`}>
                                                    {e.category === 'Housing' && <Home className="w-5 h-5" />}
                                                    {e.category === 'Food' && <ShoppingBag className="w-5 h-5" />}
                                                    {e.category === 'Transport' && <Car className="w-5 h-5" />}
                                                    {e.category === 'Leisure' && <Coffee className="w-5 h-5" />}
                                                </div>
                                                <div>
                                                    <p className="font-bold text-gray-900 text-sm">{e.label}</p>
                                                    <p className="text-xs text-gray-500">{e.category}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-4">
                                                <span className="font-mono font-bold text-gray-900">€{e.amount.toFixed(2)}</span>
                                                <button 
                                                    onClick={() => deleteExpense(e.id)} 
                                                    className="text-gray-300 hover:text-red-500 p-2 hover:bg-red-50 rounded-full transition-colors opacity-0 group-hover:opacity-100"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Chart & Summary */}
                    <div className="w-full xl:w-96 flex-shrink-0 space-y-6">
                        <div className="bg-gray-900 text-white rounded-2xl p-6 shadow-xl relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500 rounded-full blur-[60px] opacity-20"></div>
                            <p className="text-indigo-300 text-xs font-bold uppercase tracking-widest mb-1">Total Budget</p>
                            <p className="text-4xl font-mono font-bold mb-6">€{totalBudget.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
                            
                            <div className="h-2 w-full bg-gray-800 rounded-full overflow-hidden flex">
                                <div className="h-full bg-blue-500" style={{ width: `${(categories.Housing / totalBudget) * 100}%` }}></div>
                                <div className="h-full bg-emerald-500" style={{ width: `${(categories.Food / totalBudget) * 100}%` }}></div>
                                <div className="h-full bg-amber-500" style={{ width: `${(categories.Transport / totalBudget) * 100}%` }}></div>
                                <div className="h-full bg-rose-500" style={{ width: `${(categories.Leisure / totalBudget) * 100}%` }}></div>
                            </div>
                        </div>

                        <div className="bg-white border border-gray-200 rounded-2xl p-8 shadow-sm flex flex-col items-center">
                            <div className="w-56 h-56 rounded-full relative mb-8 shadow-inner shrink-0" style={{ background: pieGradient }}>
                                <div className="absolute inset-4 bg-white rounded-full flex items-center justify-center flex-col shadow-sm">
                                    <span className="text-xs text-gray-400 font-bold uppercase tracking-widest">Spending</span>
                                    <span className="font-bold text-2xl text-gray-900">Breakdown</span>
                                </div>
                            </div>
                            
                            <div className="w-full space-y-3">
                                <div className="flex justify-between items-center p-3 rounded hover:bg-gray-50 transition-colors border border-transparent hover:border-gray-100">
                                    <div className="flex items-center gap-3">
                                        <div className="w-3 h-3 rounded-full bg-blue-500 shadow-sm shadow-blue-200"></div>
                                        <span className="text-sm font-medium text-gray-600">Housing</span>
                                    </div>
                                    <span className="font-mono font-bold text-sm">€{categories.Housing}</span>
                                </div>
                                <div className="flex justify-between items-center p-3 rounded hover:bg-gray-50 transition-colors border border-transparent hover:border-gray-100">
                                    <div className="flex items-center gap-3">
                                        <div className="w-3 h-3 rounded-full bg-emerald-500 shadow-sm shadow-emerald-200"></div>
                                        <span className="text-sm font-medium text-gray-600">Food</span>
                                    </div>
                                    <span className="font-mono font-bold text-sm">€{categories.Food}</span>
                                </div>
                                <div className="flex justify-between items-center p-3 rounded hover:bg-gray-50 transition-colors border border-transparent hover:border-gray-100">
                                    <div className="flex items-center gap-3">
                                        <div className="w-3 h-3 rounded-full bg-amber-500 shadow-sm shadow-amber-200"></div>
                                        <span className="text-sm font-medium text-gray-600">Transport</span>
                                    </div>
                                    <span className="font-mono font-bold text-sm">€{categories.Transport}</span>
                                </div>
                                <div className="flex justify-between items-center p-3 rounded hover:bg-gray-50 transition-colors border border-transparent hover:border-gray-100">
                                    <div className="flex items-center gap-3">
                                        <div className="w-3 h-3 rounded-full bg-rose-500 shadow-sm shadow-rose-200"></div>
                                        <span className="text-sm font-medium text-gray-600">Leisure</span>
                                    </div>
                                    <span className="font-mono font-bold text-sm">€{categories.Leisure}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Feature 4: Mortgage / Loan Calculator */}
            <div className="bg-white border border-gray-200 p-8 rounded-lg shadow-sm">
                <div className="flex items-center gap-3 mb-6">
                    <Home className="w-6 h-6 text-purple-600" />
                    <h2 className="text-2xl font-display font-bold text-gray-900">Loan & Mortgage</h2>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                     <div className="space-y-4">
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">Loan Amount (€)</label>
                            <input 
                                type="number" 
                                value={loanAmount} 
                                onChange={(e) => setLoanAmount(Number(e.target.value))}
                                className="w-full bg-gray-50 border border-gray-200 rounded p-3 focus:outline-none focus:border-purple-600"
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">Rate (%)</label>
                                <input 
                                    type="number" 
                                    value={loanRate} 
                                    step="0.1"
                                    onChange={(e) => setLoanRate(Number(e.target.value))}
                                    className="w-full bg-gray-50 border border-gray-200 rounded p-3 focus:outline-none focus:border-purple-600"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">Term (Yrs)</label>
                                <input 
                                    type="number" 
                                    value={loanTerm} 
                                    onChange={(e) => setLoanTerm(Number(e.target.value))}
                                    className="w-full bg-gray-50 border border-gray-200 rounded p-3 focus:outline-none focus:border-purple-600"
                                />
                            </div>
                        </div>
                     </div>
                     
                     <div className="bg-purple-50 rounded-lg p-6 flex flex-col justify-center text-center">
                         <span className="text-purple-600 font-bold uppercase text-xs mb-2">Monthly Payment</span>
                         <span className="text-4xl font-mono font-bold text-purple-900 mb-2">
                             €{mortgagePayment.toFixed(2)}
                         </span>
                         <span className="text-xs text-gray-500">
                             Total Cost: €{totalLoanCost.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                         </span>
                     </div>
                </div>
            </div>

            {/* VAT (DPH) Calculator */}
            <div className="bg-white border border-gray-200 p-8 rounded-lg shadow-sm">
                 <div className="flex items-center gap-3 mb-6">
                    <Receipt className="w-6 h-6 text-blue-600" />
                    <h2 className="text-2xl font-display font-bold text-gray-900">VAT (DPH) Calculator</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                     <div className="space-y-4">
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">Price Excl. VAT</label>
                            <input 
                                type="number" 
                                value={vatPrice} 
                                onChange={(e) => setVatPrice(Number(e.target.value))}
                                className="w-full bg-gray-50 border border-gray-200 rounded p-3 text-gray-900 focus:outline-none focus:border-blue-600 font-mono"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">VAT Rate (%)</label>
                            <div className="flex gap-2">
                                <button onClick={() => setVatRate(20)} className={`flex-1 py-2 text-sm rounded border ${vatRate === 20 ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-600 border-gray-200'}`}>20% (SK)</button>
                                <button onClick={() => setVatRate(10)} className={`flex-1 py-2 text-sm rounded border ${vatRate === 10 ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-600 border-gray-200'}`}>10%</button>
                                <button onClick={() => setVatRate(21)} className={`flex-1 py-2 text-sm rounded border ${vatRate === 21 ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-600 border-gray-200'}`}>21% (CZ)</button>
                            </div>
                        </div>
                     </div>

                     <div className="md:col-span-2 bg-blue-50 rounded-lg p-6 flex flex-col justify-between">
                         <div className="grid grid-cols-2 gap-4">
                             <div>
                                 <p className="text-xs text-blue-600 uppercase font-bold mb-1">VAT Amount</p>
                                 <p className="text-xl font-mono text-blue-900 font-bold">€{vatAmount.toFixed(2)}</p>
                             </div>
                             <div>
                                 <p className="text-xs text-blue-600 uppercase font-bold mb-1">Total (Incl. VAT)</p>
                                 <p className="text-2xl font-mono text-blue-900 font-bold">€{priceWithVat.toFixed(2)}</p>
                             </div>
                         </div>
                         <p className="text-xs text-blue-400 mt-4">Useful for invoicing and tax returns.</p>
                     </div>
                </div>
            </div>

        </div>

        {/* Interest Rates Widget */}
        <div className="bg-white border-l border-gray-200 pl-8">
            <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-2">
                    <PieChart className="w-5 h-5 text-gray-400" />
                    <h3 className="font-bold text-sm uppercase tracking-widest">Current Interest Rates</h3>
                </div>
            </div>
            
            <div className="space-y-6">
                <div className="bg-gray-50 rounded-lg p-4 border border-gray-100">
                    <h4 className="font-bold text-sm mb-3 text-gray-900 border-b border-gray-200 pb-2">Mortgages (Hypotéky)</h4>
                    <div className="space-y-2">
                        <div className="flex justify-between items-center text-sm">
                            <span className="text-gray-600">VÚB Banka</span>
                            <span className="font-mono font-bold text-green-600">4.39%</span>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                            <span className="text-gray-600">Tatra Banka</span>
                            <span className="font-mono font-bold text-green-600">4.29%</span>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                            <span className="text-gray-600">SLSP</span>
                            <span className="font-mono font-bold text-green-600">4.49%</span>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                            <span className="text-gray-600">ČSOB</span>
                            <span className="font-mono font-bold text-green-600">4.19%</span>
                        </div>
                    </div>
                </div>

                <div className="bg-gray-50 rounded-lg p-4 border border-gray-100">
                    <h4 className="font-bold text-sm mb-3 text-gray-900 border-b border-gray-200 pb-2">Personal Loans (Spotrebáky)</h4>
                    <div className="space-y-2">
                        <div className="flex justify-between items-center text-sm">
                            <span className="text-gray-600">VÚB Banka</span>
                            <span className="font-mono font-bold text-blue-600">6.90%</span>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                            <span className="text-gray-600">Tatra Banka</span>
                            <span className="font-mono font-bold text-blue-600">7.00%</span>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                            <span className="text-gray-600">SLSP</span>
                            <span className="font-mono font-bold text-blue-600">6.50%</span>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                            <span className="text-gray-600">mBank</span>
                            <span className="font-mono font-bold text-blue-600">5.90%</span>
                        </div>
                    </div>
                </div>

                <div className="bg-gray-50 rounded-lg p-4 border border-gray-100">
                    <h4 className="font-bold text-sm mb-3 text-gray-900 border-b border-gray-200 pb-2">Leasing & Auto</h4>
                    <div className="space-y-2">
                        <div className="flex justify-between items-center text-sm">
                            <span className="text-gray-600">ČSOB Leasing</span>
                            <span className="font-mono font-bold text-orange-600">from 4.5%</span>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                            <span className="text-gray-600">Tatra Leasing</span>
                            <span className="font-mono font-bold text-orange-600">from 5.0%</span>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                            <span className="text-gray-600">UniCredit</span>
                            <span className="font-mono font-bold text-orange-600">Individual</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="mt-8 pt-8 border-t border-gray-100">
                <h4 className="font-bold text-sm mb-2">Partner Bank</h4>
                <div className="h-24 bg-gray-100 rounded flex items-center justify-center text-gray-400 text-xs relative group">
                    {isAdmin && <button className="absolute inset-0 flex items-center justify-center bg-black/50 text-white opacity-0 group-hover:opacity-100">Change Ad</button>}
                    Advertisement Area
                </div>
            </div>
        </div>
      </div>
      </>
      )}
    </div>
  );
};