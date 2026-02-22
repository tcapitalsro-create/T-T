import React, { useState, useEffect, useMemo } from 'react';
import { MOCK_NOTES } from '../constants';
import { Note, NoteBlock, AdminProps } from '../types';
import { UI_TEXT } from '../translations';
import { 
  Plus, Search, FileText, Lock, Folder, Download, 
  Trash2, GripVertical, CheckSquare, Type, Heading1, Heading2, List, Menu, X, 
  PanelLeftClose, PanelLeft, Check, Pin, Image as ImageIcon, FileDown, Timer, Play, Pause, RotateCcw, LayoutTemplate, Layers, Table as TableIcon
} from 'lucide-react';

export const PKMModule: React.FC<AdminProps> = ({ currentUser, lang }) => {
  // Initialize Notes from LocalStorage or Fallback
  const [notes, setNotes] = useState<Note[]>(() => {
      const savedNotes = localStorage.getItem('tt_notes');
      return savedNotes ? JSON.parse(savedNotes) : MOCK_NOTES;
  });

  const [activeNoteId, setActiveNoteId] = useState<string | null>(null);
  const [filterFolder, setFilterFolder] = useState<string>('All');
  const [searchTerm, setSearchTerm] = useState('');
  
  // Sidebar state
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Feature: Note Templates
  const [showTemplates, setShowTemplates] = useState(false);

  // Feature: Pomodoro Timer State
  const [timerSeconds, setTimerSeconds] = useState(5 * 60);
  const [isTimerRunning, setIsTimerRunning] = useState(false);

  // Feature: Multi-Block Selection
  const [selectedBlockIds, setSelectedBlockIds] = useState<string[]>([]);

  // Feature: Slash Menu State
  const [slashMenuBlockId, setSlashMenuBlockId] = useState<string | null>(null);

  // Folder state with Persistence
  const [folders, setFolders] = useState<{ id: string, label: string }[]>(() => {
    const savedFolders = localStorage.getItem('tt_folders');
    return savedFolders ? JSON.parse(savedFolders) : [
      { id: 'Personal', label: 'Personal' },
      { id: 'Work', label: 'Work' },
      { id: 'Ideas', label: 'Ideas' },
      { id: 'Archive', label: 'Archive' },
    ];
  });
  
  const [isCreatingFolder, setIsCreatingFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');

  // Pinned Notes State
  const [pinnedNoteIds, setPinnedNoteIds] = useState<string[]>([]);

  const t = UI_TEXT[lang].notes;
  const isAdmin = currentUser?.role === 'ADMIN';

  // Persistence Helper for Notes
  const saveNotes = (newNotes: Note[]) => {
      setNotes(newNotes);
      localStorage.setItem('tt_notes', JSON.stringify(newNotes));
  };

  // Persistence for Folders
  useEffect(() => {
      localStorage.setItem('tt_folders', JSON.stringify(folders));
  }, [folders]);

  // Feature: Timer Logic
  useEffect(() => {
    let interval: any;
    if (isTimerRunning && timerSeconds > 0) {
        interval = setInterval(() => {
            setTimerSeconds(prev => prev - 1);
        }, 1000);
    } else if (timerSeconds === 0) {
        setIsTimerRunning(false);
        // Could play a sound here
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, timerSeconds]);

  const toggleTimer = () => setIsTimerRunning(!isTimerRunning);
  const resetTimer = () => { setIsTimerRunning(false); setTimerSeconds(25 * 60); };
  
  const formatTimer = (secs: number) => {
      const m = Math.floor(secs / 60);
      const s = secs % 60;
      return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // --- OWNERSHIP & FILTER LOGIC ---
  const filteredNotes = notes.filter(note => {
     // 1. Ownership check: 
     // Admin sees ALL notes.
     // Regular user sees ONLY their notes.
     // Guest sees nothing (handled by early return below).
     const isOwner = currentUser && note.userId === currentUser.id;
     
     if (!isAdmin && !isOwner) return false;

     // 2. Folder filter
     const matchesFolder = filterFolder === 'All' || note.folder === filterFolder;
     
     // 3. Search filter
     const matchesSearch = note.title.toLowerCase().includes(searchTerm.toLowerCase());
     
     return matchesFolder && matchesSearch;
  });

  const activeNote = notes.find(n => n.id === activeNoteId);

  // Stats calculation
  const wordCount = useMemo(() => {
    if (!activeNote) return 0;
    return activeNote.blocks.reduce((acc, block) => {
        if (block.type === 'table') return acc; // Skip tables for now
        return acc + block.content.trim().split(/\s+/).length;
    }, 0);
  }, [activeNote]);

  const charCount = useMemo(() => {
      if (!activeNote) return 0;
      return activeNote.blocks.reduce((acc, block) => acc + block.content.length, 0);
  }, [activeNote]);


  // Initialize active note logic
  useEffect(() => {
    if (!currentUser) return;
    
    // Check if current active note is still valid (e.g. after logout/login as different user)
    const isValidNote = filteredNotes.find(n => n.id === activeNoteId);
    
    if (!isValidNote) {
        if (filteredNotes.length > 0) {
            setActiveNoteId(filteredNotes[0].id);
        } else {
            setActiveNoteId(null);
        }
    }
    
    // Reset selection when changing notes
    setSelectedBlockIds([]);
    setSlashMenuBlockId(null);
  }, [currentUser, notes, isAdmin, activeNoteId]); // Re-run when user changes

  const handleCreateNote = (templateType?: 'meeting' | 'journal' | 'shopping') => {
     if (!currentUser) return;

     let title = '';
     let blocks: NoteBlock[] = [{ id: `b-${Date.now()}`, type: 'text', content: '' }];

     if (templateType === 'meeting') {
         title = 'Meeting Notes';
         blocks = [
             { id: 'b1', type: 'h1', content: 'Agenda' },
             { id: 'b2', type: 'bullet', content: '' },
             { id: 'b3', type: 'h1', content: 'Action Items' },
             { id: 'b4', type: 'todo', content: '' },
         ];
     } else if (templateType === 'journal') {
         title = new Date().toLocaleDateString();
         blocks = [
             { id: 'b1', type: 'h2', content: 'What happened today?' },
             { id: 'b2', type: 'text', content: '' },
             { id: 'b3', type: 'h2', content: 'Gratitude' },
             { id: 'b4', type: 'bullet', content: '' },
         ];
     } else if (templateType === 'shopping') {
         title = 'Shopping List';
         blocks = [
             { id: 'b1', type: 'todo', content: 'Vegetables' },
             { id: 'b2', type: 'todo', content: 'Rice' },
             { id: 'b3', type: 'todo', content: 'Fish Sauce' },
         ];
     }

     const newNote: Note = {
       id: `new-${Date.now()}`,
       userId: currentUser.id, // CRITICAL: Assign note to current user
       title: title,
       icon: '📝',
       folder: filterFolder !== 'All' ? filterFolder as any : 'Personal',
       updatedAt: 'Just now',
       isPrivate: true,
       blocks: blocks
     };
     saveNotes([newNote, ...notes]);
     setActiveNoteId(newNote.id);
     setIsMobileSidebarOpen(false);
     setShowTemplates(false);
  };

  const handleDeleteNote = (noteId: string) => {
    // eslint-disable-next-line no-restricted-globals
    if (confirm('Are you sure you want to delete this note permanently?')) {
        saveNotes(notes.filter(n => n.id !== noteId));
        setPinnedNoteIds(prev => prev.filter(id => id !== noteId));
        
        if (activeNoteId === noteId) {
            setActiveNoteId(null);
        }
    }
  };

  const togglePinNote = (noteId: string) => {
      if (pinnedNoteIds.includes(noteId)) {
          setPinnedNoteIds(prev => prev.filter(id => id !== noteId));
      } else {
          setPinnedNoteIds(prev => [...prev, noteId]);
      }
  };

  const toggleCoverImage = () => {
      if (!activeNote) return;
      if (activeNote.coverImage) {
          updateNote(activeNote.id, { coverImage: undefined });
      } else {
          updateNote(activeNote.id, { coverImage: `https://images.unsplash.com/photo-1579546929518-9e396f3cc809?auto=format&fit=crop&w=1200&q=80` });
      }
  }

  const handleExportMarkdown = () => {
      if (!activeNote) return;
      
      let mdContent = `# ${activeNote.title || 'Untitled'}\n\n`;
      
      activeNote.blocks.forEach(block => {
          switch(block.type) {
              case 'h1': mdContent += `# ${block.content}\n\n`; break;
              case 'h2': mdContent += `## ${block.content}\n\n`; break;
              case 'bullet': mdContent += `- ${block.content}\n`; break;
              case 'todo': mdContent += `- [${block.checked ? 'x' : ' '}] ${block.content}\n`; break;
              case 'table': 
                  try {
                      const data = JSON.parse(block.content);
                      data.forEach((row: string[]) => {
                          mdContent += `| ${row.join(' | ')} |\n`;
                      });
                      mdContent += '\n';
                  } catch(e) {}
                  break;
              default: mdContent += `${block.content}\n\n`;
          }
      });
      
      const blob = new Blob([mdContent], { type: 'text/markdown' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${activeNote.title || 'note'}.md`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
  };

  // --- Folder Logic ---

  const handleCreateFolder = () => {
    if (newFolderName.trim()) {
      setFolders([...folders, { id: newFolderName, label: newFolderName }]);
      setNewFolderName('');
      setIsCreatingFolder(false);
    }
  };

  const handleDeleteFolder = (e: React.MouseEvent, folderId: string) => {
    e.preventDefault();
    e.stopPropagation();
    
    // eslint-disable-next-line no-restricted-globals
    if (confirm(`Delete folder "${folderId}"? Notes will NOT be deleted, but removed from this folder.`)) {
        setFolders(prev => prev.filter(f => f.id !== folderId));
        if (filterFolder === folderId) setFilterFolder('All');
    }
  }

  // --- Block Logic & Smart Paste ---

  const toggleBlockSelection = (blockId: string) => {
      if (selectedBlockIds.includes(blockId)) {
          setSelectedBlockIds(prev => prev.filter(id => id !== blockId));
      } else {
          setSelectedBlockIds(prev => [...prev, blockId]);
      }
  };

  const deleteSelectedBlocks = () => {
      if (!activeNote || selectedBlockIds.length === 0) return;
      
      const newBlocks = activeNote.blocks.filter(b => !selectedBlockIds.includes(b.id));
      
      if (newBlocks.length === 0) {
          newBlocks.push({ id: `b-${Date.now()}`, type: 'text', content: '' });
      }

      updateNote(activeNote.id, { blocks: newBlocks, updatedAt: 'Just now' });
      setSelectedBlockIds([]);
  };

  // FEATURE: Notion-compatible Paste Logic (Advanced HTML Parsing)
  const handlePaste = (e: React.ClipboardEvent, blockId: string) => {
    e.preventDefault();
    const htmlText = e.clipboardData.getData('text/html');
    const plainText = e.clipboardData.getData('text/plain');

    let newBlocks: NoteBlock[] = [];

    // Fallback if no HTML available (simple text paste)
    if (!htmlText) {
        if (!plainText.includes('\n') && plainText.length < 500) {
            // Simple inline paste: insert text at cursor position (needs sophisticated selection handling, 
            // for now simplistic append to current block if text type)
            // But to simplify, we treat any paste as block insertion or content replacement
            // For now, let's stick to the previous simple logic for plain text
             const lines = plainText.split(/\r\n|\r|\n/);
             newBlocks = lines.map(line => {
                let type: any = 'text';
                let content = line;
                let checked = false;
                if (line.startsWith('# ')) { type = 'h1'; content = line.replace('# ', ''); }
                else if (line.startsWith('## ')) { type = 'h2'; content = line.replace('## ', ''); }
                else if (line.startsWith('- [ ] ')) { type = 'todo'; content = line.replace('- [ ] ', ''); checked = false; }
                else if (line.startsWith('- [x] ')) { type = 'todo'; content = line.replace('- [x] ', ''); checked = true; }
                else if (line.startsWith('- ')) { type = 'bullet'; content = line.replace('- ', ''); }
                return { id: `b-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`, type, content: content.trim(), checked };
             }).filter(b => b.content !== '' || lines.length === 1);
        }
    } else {
        // Advanced HTML Parsing for Notion Tables & Lists
        const parser = new DOMParser();
        const doc = parser.parseFromString(htmlText, 'text/html');
        const body = doc.body;

        const processNode = (node: Node) => {
            if (node.nodeType !== Node.ELEMENT_NODE) return;
            const el = node as HTMLElement;

            // Handle Tables
            if (el.tagName === 'TABLE') {
                const rows = Array.from(el.querySelectorAll('tr')).map(tr => 
                    Array.from(tr.querySelectorAll('td, th')).map(cell => cell.textContent?.trim() || '')
                );
                if (rows.length > 0) {
                    newBlocks.push({
                        id: `b-${Date.now()}-${Math.random()}`,
                        type: 'table',
                        content: JSON.stringify(rows)
                    });
                }
            } 
            // Handle Headers
            else if (['H1', 'H2', 'H3'].includes(el.tagName)) {
                newBlocks.push({
                    id: `b-${Date.now()}-${Math.random()}`,
                    type: el.tagName.toLowerCase() as any,
                    content: el.textContent?.trim() || ''
                });
            }
            // Handle Lists (recursively find LIs)
            else if (['UL', 'OL'].includes(el.tagName)) {
                Array.from(el.children).forEach(li => {
                    if (li.tagName === 'LI') {
                        // Check for checkbox (Notion todo)
                        const checkbox = li.querySelector('input[type="checkbox"]');
                        if (checkbox) {
                            newBlocks.push({
                                id: `b-${Date.now()}-${Math.random()}`,
                                type: 'todo',
                                content: li.textContent?.trim() || '',
                                checked: (checkbox as HTMLInputElement).checked
                            });
                        } else {
                            newBlocks.push({
                                id: `b-${Date.now()}-${Math.random()}`,
                                type: 'bullet',
                                content: li.textContent?.trim() || ''
                            });
                        }
                    }
                });
            }
            // Handle Paragraphs / Divs (Notion uses divs often)
            else if (el.tagName === 'P' || el.tagName === 'DIV') {
                // If it's a wrapper div from Notion, ignore and process children
                // Notion often wraps content in .notion-text-block
                if (el.textContent?.trim()) {
                     newBlocks.push({
                        id: `b-${Date.now()}-${Math.random()}`,
                        type: 'text',
                        content: el.textContent?.trim() || ''
                    });
                }
            }
            // Fallback: Recursion for wrappers
            else {
               Array.from(el.childNodes).forEach(processNode);
            }
        };

        // If structure is flat list of elements
        Array.from(body.childNodes).forEach(processNode);
        
        // Remove empty text blocks that might result from parsing wrappers
        newBlocks = newBlocks.filter(b => b.type === 'table' || b.content.length > 0);
    }

    if (!activeNote || newBlocks.length === 0) return;

    // Insert new blocks
    const currentIndex = activeNote.blocks.findIndex(b => b.id === blockId);
    const updatedBlocks = [...activeNote.blocks];
    
    if (activeNote.blocks[currentIndex].content.trim() === '' && activeNote.blocks[currentIndex].type === 'text') {
        updatedBlocks.splice(currentIndex, 1, ...newBlocks);
    } else {
        updatedBlocks.splice(currentIndex + 1, 0, ...newBlocks);
    }

    updateNote(activeNote.id, { blocks: updatedBlocks, updatedAt: 'Just now' });
  };

  const updateBlock = (blockId: string, content: string) => {
    if (!activeNote) return;
    
    // Slash Command Trigger
    if (content === '/') {
        setSlashMenuBlockId(blockId);
    } else {
        if (slashMenuBlockId) setSlashMenuBlockId(null);
    }

    const updatedBlocks = activeNote.blocks.map(b => 
      b.id === blockId ? { ...b, content } : b
    );
    updateNote(activeNote.id, { blocks: updatedBlocks, updatedAt: 'Just now' });
  };

  const updateTableData = (blockId: string, rowIndex: number, colIndex: number, val: string) => {
      if (!activeNote) return;
      const block = activeNote.blocks.find(b => b.id === blockId);
      if (!block || block.type !== 'table') return;

      try {
          const data = JSON.parse(block.content);
          data[rowIndex][colIndex] = val;
          const updatedBlocks = activeNote.blocks.map(b => 
              b.id === blockId ? { ...b, content: JSON.stringify(data) } : b
          );
          updateNote(activeNote.id, { blocks: updatedBlocks });
      } catch (e) {
          console.error("Table parse error", e);
      }
  };

  const addTableRow = (blockId: string) => {
      if (!activeNote) return;
      const block = activeNote.blocks.find(b => b.id === blockId);
      if (!block) return;
      const data = JSON.parse(block.content);
      const cols = data[0].length;
      data.push(new Array(cols).fill(''));
      updateBlock(blockId, JSON.stringify(data));
  };

  const updateBlockType = (blockId: string, type: any) => {
    if (!activeNote) return;
    
    let content = activeNote.blocks.find(b => b.id === blockId)?.content || '';
    
    // Initialize empty table structure if switching to table
    if (type === 'table') {
        content = JSON.stringify([['Header 1', 'Header 2'], ['Cell 1', 'Cell 2']]);
    } else if (content.startsWith('[[')) {
        // If switching from table to text, flatten
        content = '[Table Content Removed]';
    }

    const updatedBlocks = activeNote.blocks.map(b => 
      b.id === blockId ? { ...b, type, content } : b
    );
    updateNote(activeNote.id, { blocks: updatedBlocks, updatedAt: 'Just now' });
    setSlashMenuBlockId(null);
  };

  const toggleTodo = (blockId: string) => {
    if (!activeNote) return;
    const updatedBlocks = activeNote.blocks.map(b => 
      b.id === blockId ? { ...b, checked: !b.checked } : b
    );
    updateNote(activeNote.id, { blocks: updatedBlocks, updatedAt: 'Just now' });
  };

  const addBlock = (afterBlockId: string) => {
    if (!activeNote) return;
    const index = activeNote.blocks.findIndex(b => b.id === afterBlockId);
    const newBlock: NoteBlock = { id: `b-${Date.now()}`, type: 'text', content: '' };
    const newBlocks = [...activeNote.blocks];
    newBlocks.splice(index + 1, 0, newBlock);
    updateNote(activeNote.id, { blocks: newBlocks, updatedAt: 'Just now' });
  };

  const deleteBlock = (blockId: string) => {
    if (!activeNote || activeNote.blocks.length <= 1) return;
    const newBlocks = activeNote.blocks.filter(b => b.id !== blockId);
    updateNote(activeNote.id, { blocks: newBlocks, updatedAt: 'Just now' });
  };

  const updateNote = (id: string, updates: Partial<Note>) => {
    saveNotes(notes.map(n => n.id === id ? { ...n, ...updates } : n));
  };

  const handlePrint = () => {
    window.print();
  };

  if (!currentUser) {
     return (
        <div className="flex items-center justify-center h-full text-gray-500 flex-col gap-4">
           <Lock className="w-12 h-12 text-gray-300" />
           <p className="font-medium text-lg">{t.loginRequired}</p>
           <p className="text-sm text-gray-400">Please login or register to manage your notes.</p>
        </div>
     );
  }

  // --------------------------------------------------------------------------------
  // NOTE ITEM RENDERER
  // --------------------------------------------------------------------------------
  const renderNoteItem = (note: Note) => (
    <div 
        key={note.id} 
        className={`group/note flex items-center justify-between min-w-0 w-full rounded-md mb-1 relative transition-colors pr-1
        ${activeNoteId === note.id ? 'bg-white shadow-sm border border-gray-200' : 'hover:bg-gray-100'}`}
    >
        {/* LEFT: Click to Open */}
        <button 
           onClick={() => { setActiveNoteId(note.id); setIsMobileSidebarOpen(false); }}
           className={`flex-1 min-w-0 text-left px-3 py-2.5 text-sm flex items-center gap-2 overflow-hidden focus:outline-none rounded-l-md
               ${isSidebarCollapsed ? 'justify-center' : ''}`}
           title={note.title}
        >
            <span className="text-base shrink-0">{note.icon || '📄'}</span>
            {!isSidebarCollapsed && (
              <div className="flex flex-col min-w-0 overflow-hidden">
                  <span className="truncate block font-medium text-gray-700">{note.title || t.placeholderTitle}</span>
                  {isAdmin && <span className="text-[9px] text-gray-400 block truncate">User: {note.userId === '1' ? 'Admin' : 'Guest'}</span>}
              </div>
            )}
        </button>
        
        {/* RIGHT: Actions (Pin & Delete) - Only visible if not collapsed */}
        {!isSidebarCollapsed && (
            <div className="flex items-center gap-1 shrink-0 opacity-0 group-hover/note:opacity-100 transition-opacity">
                 {/* PIN BUTTON */}
                 <button 
                    onClick={(e) => { e.stopPropagation(); togglePinNote(note.id); }}
                    className={`p-1.5 rounded hover:bg-gray-200 transition-colors ${pinnedNoteIds.includes(note.id) ? 'text-editorial-accent opacity-100' : 'text-gray-400 hover:text-black'}`}
                    title={pinnedNoteIds.includes(note.id) ? "Unpin" : "Pin"}
                 >
                    <Pin className="w-3.5 h-3.5" />
                 </button>
                 
                 {/* DELETE BUTTON - Explicit separation */}
                 <button 
                    onClick={(e) => { e.stopPropagation(); handleDeleteNote(note.id); }}
                    className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                    title="Delete Note"
                 >
                     <Trash2 className="w-3.5 h-3.5" />
                 </button>
            </div>
        )}
    </div>
  );

  return (
    <div className="flex h-full bg-white font-sans relative overflow-hidden">
      
      {/* Mobile Sidebar Overlay */}
      {isMobileSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-30 md:hidden"
          onClick={() => setIsMobileSidebarOpen(false)}
        />
      )}

      {/* Sidebar - Collapsible */}
      <aside className={`
          absolute md:relative z-40 h-full bg-gray-50 border-r border-gray-200 flex flex-col no-print transition-all duration-300
          ${isMobileSidebarOpen ? 'translate-x-0 w-72 shadow-2xl' : '-translate-x-full md:translate-x-0'}
          ${isSidebarCollapsed ? 'md:w-16' : 'md:w-72'}
      `}>
         
         {/* Top: Toggle & Search */}
         <div className="p-3 border-b border-gray-200 bg-gray-50 flex flex-col gap-3">
             <div className="flex items-center justify-between">
                 <button 
                   onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
                   className="p-2 text-gray-500 hover:text-black hover:bg-gray-200 rounded-md transition-colors hidden md:block"
                   title={isSidebarCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
                 >
                   {isSidebarCollapsed ? <PanelLeft className="w-5 h-5" /> : <PanelLeftClose className="w-5 h-5" />}
                 </button>
                 <button 
                   onClick={() => setIsMobileSidebarOpen(false)} 
                   className="md:hidden p-2 text-gray-500 hover:text-black"
                 >
                   <X className="w-5 h-5" />
                 </button>
             </div>

             {!isSidebarCollapsed && (
                 <div className="relative">
                    <Search className="w-4 h-4 absolute left-3 top-2.5 text-gray-400" />
                    <input 
                      type="text" 
                      placeholder={t.search} 
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-9 pr-2 py-2 bg-white border border-gray-200 rounded text-sm focus:outline-none focus:ring-1 focus:ring-gray-300 placeholder:text-gray-400" 
                    />
                 </div>
             )}

             <button 
              onClick={() => handleCreateNote()}
              className={`flex items-center justify-center gap-2 bg-editorial-black text-white rounded-md py-2 text-sm font-bold hover:bg-gray-800 transition shadow-sm ${isSidebarCollapsed ? 'px-0' : 'w-full'}`}
              title="New Note"
            >
                <Plus className="w-4 h-4" /> {!isSidebarCollapsed && t.newNote}
            </button>
         </div>
         
         {/* Navigation Lists */}
         <div className="flex-1 overflow-y-auto p-2 scrollbar-hide">
             
             {/* Folders */}
             {!isSidebarCollapsed && (
                 <div className="mb-6">
                     <div className="flex justify-between items-center px-2 mb-2 group">
                        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">{t.folders}</h3>
                        <button 
                            onClick={() => setIsCreatingFolder(true)} 
                            className="text-gray-400 hover:text-black p-1 hover:bg-gray-200 rounded transition-colors"
                            title="Create Folder"
                        >
                            <Plus className="w-3 h-3" />
                        </button>
                     </div>

                     {isCreatingFolder && (
                         <div className="px-2 mb-2 flex items-center gap-1 animate-in fade-in slide-in-from-top-2 duration-200">
                             <input 
                                autoFocus
                                type="text" 
                                className="w-full text-sm border border-gray-300 rounded px-2 py-1 focus:border-editorial-black focus:ring-0"
                                placeholder="Name..."
                                value={newFolderName}
                                onChange={(e) => setNewFolderName(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleCreateFolder()}
                             />
                             <button onClick={handleCreateFolder} className="text-green-600 hover:bg-green-100 p-1.5 rounded"><Check className="w-3 h-3" /></button>
                             <button onClick={() => setIsCreatingFolder(false)} className="text-red-600 hover:bg-red-100 p-1.5 rounded"><X className="w-3 h-3" /></button>
                         </div>
                     )}

                     <button 
                       onClick={() => setFilterFolder('All')}
                       className={`w-full text-left px-3 py-1.5 rounded-md text-sm flex items-center gap-2 mb-1 transition-colors ${filterFolder === 'All' ? 'bg-gray-200 font-medium text-black' : 'text-gray-600 hover:bg-gray-100'}`}
                     >
                        <Folder className="w-3 h-3" /> All
                     </button>
                     {folders.map(folder => (
                       <div key={folder.id} className="group/folder flex items-center rounded-md mb-1 hover:bg-gray-100 transition-colors">
                           <button 
                              onClick={() => setFilterFolder(folder.id)}
                              className={`flex-1 text-left px-3 py-1.5 text-sm flex items-center gap-2 ${filterFolder === folder.id ? 'bg-gray-200 font-medium text-black' : 'text-gray-600'}`}
                           >
                               <Folder className="w-3 h-3" /> {folder.label}
                           </button>
                           <button 
                              onClick={(e) => handleDeleteFolder(e, folder.id)}
                              className="p-1.5 text-gray-400 hover:text-red-500 opacity-0 group-hover/folder:opacity-100 transition-opacity"
                              title="Delete Folder"
                           >
                              <Trash2 className="w-3 h-3" />
                           </button>
                       </div>
                     ))}
                 </div>
             )}

             {/* Pinned Notes */}
             {pinnedNoteIds.length > 0 && !isSidebarCollapsed && (
                 <div className="mb-6">
                    <div className="px-2 mb-2">
                        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Pinned</h3>
                    </div>
                    <div className="space-y-0.5">
                        {filteredNotes.filter(n => pinnedNoteIds.includes(n.id)).map(note => renderNoteItem(note))}
                    </div>
                 </div>
             )}

             {/* Recent Header */}
             {!isSidebarCollapsed && (
                <div className="mb-2 px-2">
                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Recent</h3>
                </div>
             )}

             {/* Notes List */}
             <div className="space-y-0.5 pb-12">
                 {filteredNotes.filter(n => !pinnedNoteIds.includes(n.id)).map(note => renderNoteItem(note))}
             </div>
         </div>

         {/* Feature: Pomodoro Timer (Fixed at bottom of Sidebar) */}
         {!isSidebarCollapsed && (
            <div className="p-3 border-t border-gray-200 bg-gray-50">
                <div className="bg-white rounded-lg border border-gray-200 p-3 shadow-sm">
                    <div className="flex items-center gap-2 mb-2 text-xs font-bold text-gray-500 uppercase tracking-wide">
                        <Timer className="w-3 h-3" /> Focus Timer
                    </div>
                    <div className="flex justify-between items-center">
                        <div className="flex flex-col">
                            <span className={`text-2xl font-mono font-bold ${isTimerRunning ? 'text-red-600' : 'text-gray-800'}`}>
                                {formatTimer(timerSeconds)}
                            </span>
                            {!isTimerRunning && (
                                <div className="flex gap-1 mt-1">
                                    <button onClick={() => setTimerSeconds(5 * 60)} className="text-[10px] px-1.5 py-0.5 bg-gray-100 rounded hover:bg-gray-200">5m</button>
                                    <button onClick={() => setTimerSeconds(50 * 60)} className="text-[10px] px-1.5 py-0.5 bg-gray-100 rounded hover:bg-gray-200">50m</button>
                                    <input 
                                        type="number" 
                                        className="w-10 text-[10px] px-1 py-0.5 border rounded" 
                                        placeholder="Min"
                                        onBlur={(e) => {
                                            const val = parseInt(e.target.value);
                                            if (val > 0) setTimerSeconds(val * 60);
                                            e.target.value = '';
                                        }}
                                    />
                                </div>
                            )}
                        </div>
                        <div className="flex gap-1">
                            <button onClick={toggleTimer} className="p-2 hover:bg-gray-100 rounded-full text-gray-600">
                                {isTimerRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                            </button>
                            <button onClick={resetTimer} className="p-2 hover:bg-gray-100 rounded-full text-gray-400">
                                <RotateCcw className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
         )}
      </aside>

      {/* Editor Area */}
      <div className="flex-1 flex flex-col h-full overflow-hidden relative bg-white">
         {activeNote ? (
             <>
                {/* Editor Header */}
                <div className="h-14 border-b border-gray-100 flex items-center justify-between px-4 md:px-8 bg-white no-print shrink-0 z-10 sticky top-0">
                     <div className="flex items-center gap-3">
                         <button 
                           onClick={() => setIsMobileSidebarOpen(true)}
                           className="md:hidden p-1 text-gray-500 hover:text-black"
                         >
                           <Menu className="w-5 h-5" />
                         </button>

                         <div className="flex items-center gap-2 text-xs text-gray-400">
                             <span className="bg-gray-100 px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider">{activeNote.folder}</span>
                             <span className="hidden md:inline text-gray-300">|</span>
                             <span className="hidden md:inline">{t.lastEdited} {activeNote.updatedAt}</span>
                             {isAdmin && <span className="text-[10px] bg-red-100 text-red-800 px-1 rounded ml-2">Viewing as Admin</span>}
                         </div>
                     </div>

                     <div className="flex items-center gap-2">
                         <button 
                           onClick={handleExportMarkdown}
                           className="text-xs flex items-center gap-1.5 text-gray-500 font-medium border border-gray-200 px-3 py-1.5 rounded hover:bg-gray-100 transition-colors"
                           title="Export as Markdown"
                         >
                             <FileDown className="w-3.5 h-3.5" /> <span className="hidden md:inline">Export</span>
                         </button>
                         <button 
                           onClick={handlePrint}
                           className="text-xs flex items-center gap-1.5 text-editorial-black font-bold border border-gray-200 px-3 py-1.5 rounded hover:bg-editorial-black hover:text-white transition-colors"
                         >
                            <Download className="w-3.5 h-3.5" /> <span className="hidden md:inline">{t.downloadPdf}</span>
                         </button>
                     </div>
                </div>

                {/* Main Editor */}
                <div className="flex-1 overflow-y-auto print-container bg-white relative">
                    
                    {/* Cover Image */}
                    {activeNote.coverImage && (
                        <div className="w-full h-48 md:h-64 relative group">
                            <img src={activeNote.coverImage} alt="Cover" className="w-full h-full object-cover" />
                            <div className="absolute inset-0 bg-black/10 group-hover:bg-black/20 transition-colors"></div>
                            <button onClick={toggleCoverImage} className="absolute top-4 right-4 bg-black/50 text-white p-2 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                    )}

                    <div className="max-w-3xl mx-auto px-6 py-8 md:px-12 md:py-16 pb-32">
                        {/* Note Icon & Title */}
                        <div className="group relative mb-8">
                            <div className="text-5xl mb-6 hover:bg-gray-50 rounded-lg w-16 h-16 flex items-center justify-center cursor-pointer transition-colors relative -left-2">
                              {activeNote.icon || '📝'}
                            </div>
                            <input 
                                value={activeNote.title} 
                                onChange={(e) => updateNote(activeNote.id, { title: e.target.value, updatedAt: 'Just now' })}
                                placeholder={t.placeholderTitle}
                                className="text-3xl md:text-5xl font-bold text-gray-900 w-full border-none focus:ring-0 p-0 placeholder-gray-300 font-sans bg-transparent leading-tight"
                            />
                        </div>

                        {/* Blocks */}
                        <div className="space-y-1">
                            {activeNote.blocks.map((block, index) => (
                            <div key={block.id} className="group flex items-start relative pl-8 hover:bg-gray-50/50 rounded-sm -ml-2">
                                
                                {/* Feature: Multi-select Checkbox (Always visible on hover or if selected) */}
                                <div className="absolute left-0 top-2 z-30">
                                    <button 
                                        onClick={() => toggleBlockSelection(block.id)}
                                        className={`w-4 h-4 rounded border flex items-center justify-center transition-all ${selectedBlockIds.includes(block.id) ? 'bg-blue-600 border-blue-600 text-white opacity-100' : 'bg-white border-gray-300 text-transparent hover:border-gray-400 opacity-0 group-hover:opacity-100'}`}
                                    >
                                        <Check className="w-3 h-3" />
                                    </button>
                                </div>

                                {/* Block Controls (Drag Handle) */}
                                <div className="absolute left-4 top-1.5 flex items-center opacity-0 group-hover:opacity-100 transition-opacity no-print z-20">
                                    <div className="relative group/menu">
                                        <button className="p-1.5 text-gray-300 hover:text-gray-600 rounded hover:bg-gray-100 cursor-grab">
                                            <GripVertical className="w-4 h-4" />
                                        </button>
                                        
                                        {/* Block Menu */}
                                        <div className="absolute left-full top-0 ml-2 bg-white shadow-xl border border-gray-200 rounded-lg p-1 hidden group-hover/menu:flex flex-col z-50 w-48 overflow-hidden animate-in fade-in zoom-in-95 duration-100">
                                            <div className="px-2 py-1 text-[10px] font-bold text-gray-400 uppercase tracking-wider bg-gray-50">Turn into</div>
                                            <button onClick={() => updateBlockType(block.id, 'text')} className="flex items-center gap-2 px-2 py-1.5 hover:bg-gray-100 text-xs text-left text-gray-700"><Type className="w-3 h-3"/> Text</button>
                                            <button onClick={() => updateBlockType(block.id, 'h1')} className="flex items-center gap-2 px-2 py-1.5 hover:bg-gray-100 text-xs text-left text-gray-700"><Heading1 className="w-3 h-3"/> Heading 1</button>
                                            <button onClick={() => updateBlockType(block.id, 'h2')} className="flex items-center gap-2 px-2 py-1.5 hover:bg-gray-100 text-xs text-left text-gray-700"><Heading2 className="w-3 h-3"/> Heading 2</button>
                                            <button onClick={() => updateBlockType(block.id, 'todo')} className="flex items-center gap-2 px-2 py-1.5 hover:bg-gray-100 text-xs text-left text-gray-700"><CheckSquare className="w-3 h-3"/> To-do list</button>
                                            <button onClick={() => updateBlockType(block.id, 'bullet')} className="flex items-center gap-2 px-2 py-1.5 hover:bg-gray-100 text-xs text-left text-gray-700"><List className="w-3 h-3"/> Bulleted list</button>
                                            <button onClick={() => updateBlockType(block.id, 'table')} className="flex items-center gap-2 px-2 py-1.5 hover:bg-gray-100 text-xs text-left text-gray-700"><TableIcon className="w-3 h-3"/> Table</button>
                                            
                                            <div className="h-px bg-gray-100 my-1"></div>
                                            <button onClick={() => addBlock(block.id)} className="flex items-center gap-2 px-2 py-1.5 hover:bg-gray-100 text-xs text-left text-gray-700"><Plus className="w-3 h-3"/> Insert below</button>
                                            <button onClick={() => deleteBlock(block.id)} className="flex items-center gap-2 px-2 py-1.5 hover:bg-red-50 text-red-600 text-xs text-left"><Trash2 className="w-3 h-3"/> Delete</button>
                                        </div>
                                    </div>
                                </div>

                                {/* Render Block Content */}
                                <div className={`w-full relative ${selectedBlockIds.includes(block.id) ? 'bg-blue-50/50 rounded' : ''}`}>
                                    {/* Feature: Slash Menu Popup */}
                                    {slashMenuBlockId === block.id && (
                                        <div className="absolute top-8 left-0 bg-white shadow-2xl border border-gray-200 rounded-lg z-50 w-64 animate-in fade-in zoom-in-95">
                                            <div className="p-2 text-xs font-bold text-gray-400 uppercase tracking-widest border-b border-gray-100">Basic Blocks</div>
                                            <button onClick={() => updateBlockType(block.id, 'text')} className="w-full flex items-center gap-3 px-3 py-2 hover:bg-gray-50 text-sm text-left"><Type className="w-4 h-4 text-gray-500"/> Text</button>
                                            <button onClick={() => updateBlockType(block.id, 'h1')} className="w-full flex items-center gap-3 px-3 py-2 hover:bg-gray-50 text-sm text-left"><Heading1 className="w-4 h-4 text-gray-500"/> Heading 1</button>
                                            <button onClick={() => updateBlockType(block.id, 'h2')} className="w-full flex items-center gap-3 px-3 py-2 hover:bg-gray-50 text-sm text-left"><Heading2 className="w-4 h-4 text-gray-500"/> Heading 2</button>
                                            <button onClick={() => updateBlockType(block.id, 'table')} className="w-full flex items-center gap-3 px-3 py-2 hover:bg-gray-50 text-sm text-left"><TableIcon className="w-4 h-4 text-gray-500"/> Table</button>
                                            <button onClick={() => updateBlockType(block.id, 'todo')} className="w-full flex items-center gap-3 px-3 py-2 hover:bg-gray-50 text-sm text-left"><CheckSquare className="w-4 h-4 text-gray-500"/> To-do List</button>
                                            <button onClick={() => updateBlockType(block.id, 'bullet')} className="w-full flex items-center gap-3 px-3 py-2 hover:bg-gray-50 text-sm text-left"><List className="w-4 h-4 text-gray-500"/> Bulleted List</button>
                                        </div>
                                    )}

                                    {block.type === 'h1' && (
                                    <input 
                                        className="w-full text-2xl md:text-3xl font-bold font-display text-gray-900 border-none focus:ring-0 p-0 bg-transparent mt-4 mb-2 placeholder-gray-300"
                                        value={block.content}
                                        onChange={(e) => updateBlock(block.id, e.target.value)}
                                        placeholder="Heading 1"
                                        onPaste={(e) => handlePaste(e, block.id)}
                                        onKeyDown={(e) => { if(e.key === 'Enter') { e.preventDefault(); addBlock(block.id); }}}
                                    />
                                    )}
                                    {block.type === 'h2' && (
                                    <input 
                                        className="w-full text-xl md:text-2xl font-bold font-display text-gray-800 border-none focus:ring-0 p-0 mt-4 mb-2 bg-transparent placeholder-gray-300"
                                        value={block.content}
                                        onChange={(e) => updateBlock(block.id, e.target.value)}
                                        placeholder="Heading 2"
                                        onPaste={(e) => handlePaste(e, block.id)}
                                        onKeyDown={(e) => { if(e.key === 'Enter') { e.preventDefault(); addBlock(block.id); }}}
                                    />
                                    )}
                                    {block.type === 'text' && (
                                    <textarea 
                                        className="w-full text-base text-gray-700 leading-7 resize-none border-none focus:ring-0 p-0 h-auto overflow-hidden bg-transparent font-serif placeholder-gray-300 min-h-[1.75rem]"
                                        value={block.content}
                                        onChange={(e) => {
                                        updateBlock(block.id, e.target.value);
                                        e.target.style.height = 'auto';
                                        e.target.style.height = e.target.scrollHeight + 'px';
                                        }}
                                        placeholder={'Type "/" for commands...'}
                                        onPaste={(e) => handlePaste(e, block.id)}
                                        onKeyDown={(e) => { if(e.key === 'Enter') { e.preventDefault(); addBlock(block.id); }}}
                                        rows={1}
                                    />
                                    )}
                                    {block.type === 'table' && (
                                        <div className="overflow-x-auto my-2">
                                            <table className="w-full border-collapse border border-gray-200">
                                                <tbody>
                                                    {(() => {
                                                        try {
                                                            const data = JSON.parse(block.content);
                                                            return data.map((row: string[], rowIndex: number) => (
                                                                <tr key={rowIndex}>
                                                                    {row.map((cell, colIndex) => (
                                                                        <td key={colIndex} className="border border-gray-200 p-0 min-w-[100px]">
                                                                            <input 
                                                                                className={`w-full p-2 bg-transparent border-none focus:ring-0 text-sm ${rowIndex === 0 ? 'font-bold bg-gray-50' : ''}`}
                                                                                value={cell}
                                                                                onChange={(e) => updateTableData(block.id, rowIndex, colIndex, e.target.value)}
                                                                            />
                                                                        </td>
                                                                    ))}
                                                                </tr>
                                                            ));
                                                        } catch (e) {
                                                            return <tr><td className="text-red-500 p-2">Invalid table data</td></tr>;
                                                        }
                                                    })()}
                                                </tbody>
                                            </table>
                                            <button onClick={() => addTableRow(block.id)} className="text-xs text-gray-400 mt-1 hover:text-black flex items-center gap-1">
                                                <Plus className="w-3 h-3"/> Add Row
                                            </button>
                                        </div>
                                    )}
                                    {block.type === 'todo' && (
                                    <div className="flex items-start gap-3 py-1">
                                        <button 
                                            onClick={() => toggleTodo(block.id)}
                                            className={`mt-1.5 w-4 h-4 rounded border flex items-center justify-center transition-colors ${block.checked ? 'bg-editorial-accent border-editorial-accent text-white' : 'bg-transparent border-gray-400 hover:bg-gray-100'}`}
                                        >
                                            {block.checked && <CheckSquare className="w-3 h-3" />}
                                        </button>
                                        <input 
                                            className={`w-full text-base text-gray-700 border-none focus:ring-0 p-0 bg-transparent font-serif ${block.checked ? 'line-through text-gray-400' : ''}`}
                                            value={block.content}
                                            onChange={(e) => updateBlock(block.id, e.target.value)}
                                            placeholder="To-do item"
                                            onPaste={(e) => handlePaste(e, block.id)}
                                            onKeyDown={(e) => { if(e.key === 'Enter') { e.preventDefault(); addBlock(block.id); }}}
                                        />
                                    </div>
                                    )}
                                    {block.type === 'bullet' && (
                                    <div className="flex items-start gap-3 py-1">
                                        <div className="mt-2.5 w-1.5 h-1.5 rounded-full bg-black shrink-0" />
                                        <input 
                                            className="w-full text-base text-gray-700 border-none focus:ring-0 p-0 bg-transparent font-serif"
                                            value={block.content}
                                            onChange={(e) => updateBlock(block.id, e.target.value)}
                                            placeholder="List item"
                                            onPaste={(e) => handlePaste(e, block.id)}
                                            onKeyDown={(e) => { if(e.key === 'Enter') { e.preventDefault(); addBlock(block.id); }}}
                                        />
                                    </div>
                                    )}
                                </div>
                            </div>
                            ))}
                            
                            <div 
                            onClick={() => addBlock(activeNote.blocks[activeNote.blocks.length - 1].id)}
                            className="h-32 cursor-text"
                            ></div>
                        </div>
                    </div>

                    {/* FEATURE: Floating Action Bar for Selection */}
                    {selectedBlockIds.length > 0 && (
                        <div className="fixed bottom-12 left-1/2 transform -translate-x-1/2 bg-white border border-gray-200 shadow-2xl rounded-full px-6 py-3 flex items-center gap-4 z-50 animate-in fade-in slide-in-from-bottom-4">
                            <span className="text-sm font-bold text-gray-600">{selectedBlockIds.length} selected</span>
                            <div className="h-4 w-px bg-gray-300"></div>
                            <button 
                                onClick={deleteSelectedBlocks}
                                className="flex items-center gap-2 text-red-600 hover:text-red-700 text-sm font-bold"
                            >
                                <Trash2 className="w-4 h-4" /> Delete
                            </button>
                            <button 
                                onClick={() => setSelectedBlockIds([])}
                                className="text-gray-400 hover:text-black"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                    )}
                </div>

                {/* Bottom Stats Bar */}
                <div className="h-8 border-t border-gray-200 flex items-center justify-between px-4 bg-gray-50 text-[10px] text-gray-400 no-print">
                   <div className="flex gap-4">
                       <span>Words: {wordCount}</span>
                       <span>Chars: {charCount}</span>
                   </div>
                   <div>
                       Last synced: {new Date().toLocaleTimeString()}
                   </div>
                </div>
             </>
         ) : (
             <div className="flex flex-col items-center justify-center h-full text-gray-300 gap-4 p-4 text-center">
                 <button 
                    onClick={() => setIsMobileSidebarOpen(true)}
                    className="md:hidden absolute top-4 left-4 p-2 bg-gray-100 rounded-md text-gray-600"
                 >
                    <Menu className="w-5 h-5" />
                 </button>

                 <div className="w-20 h-20 rounded-2xl bg-gray-50 flex items-center justify-center border border-gray-100 shadow-sm animate-in fade-in zoom-in duration-300">
                    <FileText className="w-8 h-8 text-gray-300" />
                 </div>
                 <p className="text-sm font-medium">Select a note from the menu or create a new one.</p>
                 <button onClick={() => handleCreateNote()} className="text-editorial-accent font-bold text-sm hover:underline">Create Note</button>
             </div>
         )}
      </div>

      <style>{`
        @media print {
            aside, header, .no-print, button, .fixed {
                display: none !important;
            }
            body, html, #root {
                margin: 0;
                padding: 0;
                width: 100%;
                background-color: white !important;
                overflow: visible !important;
            }
            .print-container {
                display: block !important;
                position: static !important;
                width: 100% !important;
                height: auto !important;
                overflow: visible !important;
                padding: 0 !important;
                margin: 0 !important;
            }
            body > * { display: none; }
            body > div#root { display: block; }
            #root > div { display: block; }
            .flex.h-full { display: block !important; height: auto !important; }
            .flex-1.flex.flex-col { display: block !important; position: static !important; height: auto !important; overflow: visible !important; }
            textarea, input {
                border: none !important;
                resize: none !important;
                background: transparent !important;
                width: 100% !important;
                padding: 0 !important;
            }
        }
      `}</style>
    </div>
  );
};