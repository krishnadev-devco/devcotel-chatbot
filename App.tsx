import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Send, GraduationCap, Loader2, Sparkles, Menu, X, Trash2, Brain, Database, Shield, Cpu, ChevronRight, Paperclip, FileText, XCircle } from 'lucide-react';
import { Message, Sender, Attachment } from './types';
import { initializeChat, sendMessageToGemini } from './services/geminiService';
import { MessageBubble } from './components/MessageBubble';
import { v4 as uuidv4 } from 'uuid';

const INITIAL_MESSAGE: Message = {
  id: 'init-1',
  sender: Sender.BOT,
  text: "Hello. I am your DEVCOTEL Education Assistant. \n\nI specialize in analyzing course modules, reviews, and value-for-money to find the best **Tech Education** options in India for you.",
  timestamp: Date.now(),
};

const SUGGESTED_TOPICS = [
    {
        icon: <Brain className="w-6 h-6 text-slate-900" />,
        title: "Machine Learning",
        desc: "Best courses on NPTEL & Swayam.",
        prompt: "Find me the best Machine Learning courses on NPTEL and Swayam with good reviews."
    },
    {
        icon: <Database className="w-6 h-6 text-slate-900" />,
        title: "Data Science",
        desc: "Placement-focused Indian bootcamps.",
        prompt: "Which Data Science bootcamps in India offer the best placement support?"
    },
    {
        icon: <Shield className="w-6 h-6 text-slate-900" />,
        title: "Cyber Security",
        desc: "Certifications for beginners.",
        prompt: "Suggest Cyber Security courses for beginners from Indian providers with hands-on labs."
    },
    {
        icon: <Cpu className="w-6 h-6 text-slate-900" />,
        title: "Gen AI & LLMs",
        desc: "Advanced modules and deep tech.",
        prompt: "I want to learn Generative AI. Suggest courses that cover Transformers and LLMs in depth."
    }
];

export default function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  // Track if the conversation has "really" started (user has sent a message)
  const [hasStarted, setHasStarted] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    initializeChat();
  }, []);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    if (hasStarted) {
        scrollToBottom();
    }
  }, [messages, hasStarted, scrollToBottom]);

  // Handle textarea auto-resize
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.style.height = 'auto';
      inputRef.current.style.height = Math.min(inputRef.current.scrollHeight, 120) + 'px';
    }
  }, [inputValue]);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      
      // Simple validation for PDF
      if (file.type !== 'application/pdf') {
        alert('Please upload PDF files only.');
        return;
      }
      
      // Limit size to ~5MB for browser performance in this demo
      if (file.size > 5 * 1024 * 1024) {
         alert('File size too large. Please upload files under 5MB.');
         return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        const base64String = (reader.result as string).split(',')[1];
        setAttachments(prev => [...prev, {
          name: file.name,
          mimeType: file.type,
          data: base64String
        }]);
      };
      reader.readAsDataURL(file);
    }
    // Reset input so same file can be selected again
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const handleSendMessage = async (textOverride?: string) => {
    const textToSend = textOverride || inputValue.trim();
    // Allow sending if there are attachments even if text is empty
    if ((!textToSend && attachments.length === 0) || isLoading) return;

    if (!hasStarted) {
        setHasStarted(true);
        setMessages([INITIAL_MESSAGE]);
    }

    setInputValue('');
    const currentAttachments = [...attachments];
    setAttachments([]); // Clear attachments immediately after sending
    
    if (inputRef.current) inputRef.current.style.height = 'auto';
    
    // Add User Message
    const userMessage: Message = {
      id: uuidv4(),
      sender: Sender.USER,
      text: textToSend,
      attachments: currentAttachments,
      timestamp: Date.now(),
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    // Create placeholder Bot Message
    const botMessageId = uuidv4();
    const botMessagePlaceholder: Message = {
      id: botMessageId,
      sender: Sender.BOT,
      text: '',
      timestamp: Date.now(),
      isStreaming: true,
    };

    setMessages(prev => [...prev, botMessagePlaceholder]);

    try {
      await sendMessageToGemini(textToSend, currentAttachments, (streamedText, groundingMetadata, courses) => {
        setMessages(prev => 
          prev.map(msg => 
            msg.id === botMessageId 
              ? { 
                  ...msg, 
                  text: streamedText, 
                  groundingMetadata: groundingMetadata || msg.groundingMetadata,
                  courses: courses || msg.courses
                } 
              : msg
          )
        );
      });
    } catch (error) {
      console.error("Failed to generate response", error);
      setMessages(prev => 
        prev.map(msg => 
          msg.id === botMessageId 
            ? { ...msg, text: "I'm sorry, I encountered an error while analyzing. Please try again." } 
            : msg
        )
      );
    } finally {
      setIsLoading(false);
      setMessages(prev => 
        prev.map(msg => 
          msg.id === botMessageId 
            ? { ...msg, isStreaming: false } 
            : msg
        )
      );
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const clearChat = () => {
    setMessages([]);
    setHasStarted(false);
    setAttachments([]);
    initializeChat();
    setIsSidebarOpen(false);
  };

  return (
    <div className="flex h-screen relative bg-white">
      
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/40 z-40 md:hidden backdrop-blur-sm transition-opacity"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside 
        className={`
          fixed md:relative z-50 w-72 h-full bg-slate-50 border-r border-slate-200 shadow-2xl md:shadow-none transition-transform duration-300 ease-in-out
          ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
          flex flex-col
        `}
      >
        <div className="p-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-black rounded-xl flex items-center justify-center text-white shadow-lg shadow-slate-200">
                    <GraduationCap size={24} />
                </div>
                <div className="flex flex-col">
                    <span className="font-bold text-slate-900 leading-tight tracking-tight">DEVCOTEL</span>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Education</span>
                </div>
            </div>
            <button 
                onClick={() => setIsSidebarOpen(false)} 
                className="md:hidden p-2 text-slate-400 hover:text-black hover:bg-white rounded-lg transition-colors"
            >
                <X size={20} />
            </button>
        </div>

        <div className="flex-1 px-4 py-2 overflow-y-auto space-y-6">
            <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm">
                <div className="flex items-center gap-2 mb-2 text-slate-900 font-bold text-sm">
                    <Sparkles size={16} />
                    <span>How I Work</span>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed mb-3">
                    I analyze NPTEL, UpGrad, Scaler, and more to find courses with the best <strong>syllabus</strong>, <strong>reviews</strong>, and <strong>value</strong>.
                </p>
                <p className="text-xs text-slate-400 mt-2 italic">
                  Tip: Upload a PDF brochure for deep analysis.
                </p>
            </div>

            <div className="space-y-1">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider px-2 mb-3">Suggested</h3>
                {[
                    "NPTEL Data Science",
                    "Best Cyber Security in India",
                    "Scaler vs UpGrad ML",
                    "Gen AI courses in Bangalore"
                ].map((item, i) => (
                    <button 
                        key={i}
                        onClick={() => {
                            setInputValue(item);
                            setIsSidebarOpen(false);
                            if (inputRef.current) inputRef.current.focus();
                        }}
                        className="w-full text-left px-3 py-2.5 text-sm text-slate-600 hover:bg-white hover:text-black hover:shadow-sm hover:border-slate-200 border border-transparent rounded-lg transition-all flex items-center gap-2 group"
                    >
                        <div className="w-1.5 h-1.5 rounded-full bg-slate-300 group-hover:bg-black transition-colors" />
                        <span className="truncate">{item}</span>
                    </button>
                ))}
            </div>
        </div>

        <div className="p-4 border-t border-slate-200">
            <button 
                onClick={clearChat}
                className="flex items-center justify-center gap-2 text-sm font-medium text-slate-500 hover:text-black transition-all px-4 py-3 w-full rounded-xl hover:bg-white hover:shadow-sm border border-transparent hover:border-slate-200 group"
            >
                <Trash2 size={16} className="group-hover:scale-110 transition-transform" />
                <span>Clear Chat</span>
            </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full relative w-full overflow-hidden bg-white">
        
        {/* Header (Mobile Only) */}
        <header className="md:hidden h-16 bg-white/80 backdrop-blur-md border-b border-slate-100 flex items-center px-4 justify-between sticky top-0 z-30">
            <span className="font-bold text-slate-900">DEVCOTEL</span>
            <button 
                onClick={() => setIsSidebarOpen(true)}
                className="p-2 text-slate-500 hover:bg-slate-50 rounded-lg"
            >
                <Menu size={20} />
            </button>
        </header>

        {/* Dynamic Content Area */}
        <div className="flex-1 overflow-y-auto scroll-smooth">
            {!hasStarted ? (
                // DASHBOARD VIEW
                <div className="max-w-4xl mx-auto px-6 py-10 md:py-20 flex flex-col items-center animate-fade-in">
                    <div className="mb-12 text-center space-y-4">
                        <div className="w-16 h-16 bg-black rounded-3xl flex items-center justify-center text-white shadow-xl shadow-slate-200 mx-auto mb-6">
                            <GraduationCap size={40} strokeWidth={1.5} />
                        </div>
                        <h1 className="text-4xl md:text-5xl font-bold text-slate-900 tracking-tight">
                            Premium Course Finding <br/>
                            <span className="text-slate-400">Simplified.</span>
                        </h1>
                        <p className="text-lg text-slate-500 max-w-lg mx-auto leading-relaxed">
                            Your AI mentor for analyzing syllabus, comparing fees, and finding the best tech courses in India.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-3xl mb-12">
                        {SUGGESTED_TOPICS.map((topic, idx) => (
                            <button
                                key={idx}
                                onClick={() => handleSendMessage(topic.prompt)}
                                className="group bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-lg hover:border-black hover:-translate-y-0.5 transition-all duration-300 text-left flex items-start gap-4"
                            >
                                <div className="p-3 bg-slate-50 rounded-lg group-hover:bg-black group-hover:text-white transition-colors">
                                    {React.cloneElement(topic.icon as React.ReactElement<any>, { className: "w-6 h-6 transition-colors" })}
                                </div>
                                <div>
                                    <h3 className="font-bold text-slate-900">{topic.title}</h3>
                                    <p className="text-sm text-slate-500 mt-1">{topic.desc}</p>
                                </div>
                                <ChevronRight className="ml-auto w-5 h-5 text-slate-300 group-hover:text-black opacity-0 group-hover:opacity-100 transition-all self-center" />
                            </button>
                        ))}
                    </div>
                </div>
            ) : (
                // CHAT VIEW
                <div className="max-w-3xl mx-auto px-4 py-6">
                    {messages.map(msg => (
                        <MessageBubble key={msg.id} message={msg} />
                    ))}
                    <div ref={messagesEndRef} className="h-4" />
                </div>
            )}
        </div>

        {/* Floating Input Area */}
        <div className="p-4 md:p-6 w-full max-w-3xl mx-auto z-20">
            <div className={`
                relative bg-white rounded-[2rem] shadow-[0_8px_40px_rgba(0,0,0,0.12)] border border-slate-100 p-2 flex flex-col transition-all duration-500
                ${hasStarted ? 'translate-y-0' : 'translate-y-0'} 
            `}>
                {/* Active Attachments Display */}
                {attachments.length > 0 && (
                  <div className="px-4 pt-3 pb-1 flex flex-wrap gap-2">
                    {attachments.map((file, idx) => (
                      <div key={idx} className="flex items-center gap-2 bg-slate-50 text-slate-900 rounded-lg pl-3 pr-2 py-1.5 text-xs font-medium border border-slate-200">
                        <FileText size={14} className="text-slate-500" />
                        <span className="truncate max-w-[150px]">{file.name}</span>
                        <button onClick={() => removeAttachment(idx)} className="ml-1 p-0.5 hover:text-black rounded-full hover:bg-slate-200 transition-colors">
                          <XCircle size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex items-end w-full">
                    {/* File Upload Button */}
                    <input 
                      type="file" 
                      ref={fileInputRef}
                      className="hidden" 
                      accept=".pdf"
                      onChange={handleFileSelect}
                    />
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="p-3 mb-2 ml-1 text-slate-400 hover:text-black hover:bg-slate-50 rounded-xl transition-all"
                      title="Upload PDF"
                    >
                      <Paperclip size={20} />
                    </button>

                    <textarea
                        ref={inputRef}
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder={attachments.length > 0 ? "Ask about this document..." : "Type your message..."}
                        rows={1}
                        className="w-full max-h-[120px] py-3.5 px-3 bg-transparent border-none focus:ring-0 text-slate-900 placeholder:text-slate-400 resize-none outline-none leading-relaxed"
                    />
                    <button
                        onClick={() => handleSendMessage()}
                        disabled={(isLoading || (!inputValue.trim() && attachments.length === 0))}
                        className={`
                            mb-2 mr-1 p-3 rounded-full flex items-center justify-center transition-all duration-200 border border-transparent
                            ${(isLoading || (!inputValue.trim() && attachments.length === 0))
                            ? 'bg-slate-100 text-slate-300 cursor-not-allowed' 
                            : 'bg-black text-white hover:bg-slate-800 hover:scale-105 shadow-md'
                            }
                        `}
                    >
                        {isLoading ? (
                            <Loader2 size={20} className="animate-spin" />
                        ) : (
                            <Send size={20} className="ml-0.5" />
                        )}
                    </button>
                </div>
            </div>
            
            <p className="text-center text-[10px] text-slate-300 mt-4 font-medium tracking-wide">
                DEVCOTEL AI
            </p>
        </div>

      </main>
    </div>
  );
}