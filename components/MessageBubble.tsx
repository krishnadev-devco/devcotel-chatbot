import React from 'react';
import { Bot, User, Sparkles, FileText } from 'lucide-react';
import { Message, Sender } from '../types';
import { MarkdownRenderer } from './MarkdownRenderer';
import { GroundingSources } from './GroundingSources';
import { CourseList } from './CourseList';

interface MessageBubbleProps {
  message: Message;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isBot = message.sender === Sender.BOT;

  return (
    <div className={`flex w-full ${isBot ? 'justify-start' : 'justify-end'} mb-8 animate-fade-in group`}>
      <div 
        className={`flex max-w-[95%] md:max-w-[85%] lg:max-w-[80%] gap-4 ${
          isBot ? 'flex-row' : 'flex-row-reverse'
        }`}
      >
        {/* Avatar */}
        <div className={`
          flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center shadow-sm border
          ${isBot 
            ? 'bg-black text-white border-black' 
            : 'bg-white border-slate-200 text-slate-400'
          }
        `}>
          {isBot ? <Sparkles size={20} fill="currentColor" className="opacity-90" /> : <User size={20} />}
        </div>

        {/* Message Content */}
        <div className={`flex flex-col ${isBot ? 'items-start min-w-[300px]' : 'items-end'}`}>
          
          {/* Name Label */}
          <span className="text-[10px] font-bold text-slate-400 mb-2 px-1 uppercase tracking-wider">
            {isBot ? 'DEVCOTEL AI' : 'You'}
          </span>

          <div 
            className={`
              relative px-6 py-5 shadow-sm text-[15px] leading-relaxed
              ${isBot 
                ? 'bg-white text-slate-800 rounded-2xl rounded-tl-sm border border-slate-200' 
                : 'bg-black text-white rounded-2xl rounded-tr-sm shadow-md shadow-slate-300'
              }
            `}
          >
            {/* Attachments (User sent) */}
            {message.attachments && message.attachments.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-3">
                {message.attachments.map((file, idx) => (
                  <div key={idx} className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-lg px-3 py-2 text-sm text-white border border-white/20">
                    <FileText size={16} />
                    <span className="truncate max-w-[150px]">{file.name}</span>
                  </div>
                ))}
              </div>
            )}

            {isBot ? (
              <>
                 <div className="prose-slate">
                    <MarkdownRenderer content={message.text} />
                 </div>
                 
                 {/* Structured Course Cards */}
                 {message.courses && message.courses.length > 0 && (
                   <div className="mt-2">
                     <CourseList courses={message.courses} />
                   </div>
                 )}
                 
                 <GroundingSources metadata={message.groundingMetadata} />
              </>
            ) : (
              <p className="whitespace-pre-wrap">{message.text}</p>
            )}
            
            {message.isStreaming && isBot && (
              <div className="flex gap-1 mt-3 items-center">
                <span className="w-1.5 h-1.5 bg-black rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-1.5 h-1.5 bg-black rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-1.5 h-1.5 bg-black rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};