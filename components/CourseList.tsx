import React from 'react';
import { Course } from '../types';
import { Star, ArrowUpRight, Tag, CheckCircle2 } from 'lucide-react';

interface CourseListProps {
  courses: Course[];
}

// Helper to get a relevant placeholder image based on course keywords
const getCourseImage = (title: string) => {
  const t = title.toLowerCase();
  if (t.includes('security') || t.includes('cyber') || t.includes('hacking')) {
    return 'https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?auto=format&fit=crop&q=80&w=800'; // Matrix/Code
  }
  if (t.includes('data') || t.includes('analytics') || t.includes('sql')) {
    return 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=800'; // Data Viz
  }
  if (t.includes('machine') || t.includes('ai') || t.includes('intelligence') || t.includes('gpt')) {
    return 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&q=80&w=800'; // AI/Brain
  }
  if (t.includes('python') || t.includes('java') || t.includes('web') || t.includes('react')) {
    return 'https://images.unsplash.com/photo-1587620962725-abab7fe55159?auto=format&fit=crop&q=80&w=800'; // Coding
  }
  if (t.includes('cloud') || t.includes('aws') || t.includes('azure')) {
    return 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&q=80&w=800'; // Cloud/Space
  }
  // Default fallback
  return 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=800'; // Generic Laptop
};

export const CourseList: React.FC<CourseListProps> = ({ courses }) => {
  if (!courses || courses.length === 0) return null;

  return (
    // Responsive Grid: 1 col mobile, 2 col tablet/desktop. 
    <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6 animate-slide-up">
      {courses.map((course, index) => {
        const imageUrl = getCourseImage(course.title);
        const isFree = (course.price || '').toLowerCase().includes('free');
        
        return (
          <a 
            key={index}
            href={course.link} 
            target="_blank" 
            rel="noopener noreferrer"
            // Aspect Ratio 4/3 enforced here. 
            className="group block relative w-full aspect-[450/700] bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-2xl hover:border-black hover:-translate-y-1 transition-all duration-500 ease-out"
          >
            <div className="flex flex-col h-full w-full">
                
                {/* Header Image: Grayscale by default, color on hover if desired (kept grayscale for strict theme) */}
                <div className="h-[40%] w-full relative overflow-hidden bg-slate-100 flex-shrink-0">
                   <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent z-10" />
                   {/* Grayscale filter applied */}
                   <img 
                     src={imageUrl} 
                     alt={course.title}
                     className="w-full h-full object-cover grayscale opacity-90 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700 ease-out"
                   />
                   
                   {/* Floating Badge (Level) */}
                   <div className="absolute top-3 left-3 z-20">
                      <span className="px-2.5 py-1 bg-white/95 backdrop-blur-md text-black text-[10px] font-bold rounded-md shadow-sm border border-slate-100 flex items-center gap-1">
                        <CheckCircle2 size={10} className="text-black" />
                        {course.level}
                      </span>
                   </div>

                   {/* Platform Badge on Image */}
                   <div className="absolute bottom-3 left-3 z-20">
                     <span className="text-white font-bold text-base tracking-wide drop-shadow-md truncate max-w-[90%] uppercase">
                        {course.platform}
                     </span>
                   </div>
                </div>

                {/* Content Body: Takes remaining height */}
                <div className="flex-1 flex flex-col p-4 min-h-0 bg-white">
                  
                  {/* Title */}
                  <h3 className="text-lg font-bold text-black leading-tight mb-1.5 group-hover:underline decoration-1 underline-offset-4 transition-all line-clamp-2">
                    {course.title}
                  </h3>

                  {/* Description */}
                  <p className="text-xs text-slate-500 leading-relaxed mb-auto line-clamp-2 font-medium">
                    {course.description}
                  </p>

                  {/* Footer: Price & Action */}
                  <div className="mt-2 pt-2 border-t border-dashed border-slate-200 flex-shrink-0">
                     <div className="flex items-center justify-between gap-3">
                        
                        {/* Price Section */}
                        <div className="flex flex-col">
                           <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Fee</span>
                           <div className="flex items-center gap-1.5">
                              <span className={`text-lg font-bold text-black`}>
                                {course.price}
                              </span>
                              
                              {/* Value Badge (Monochrome) */}
                              {!isFree ? (
                                 <span className="bg-black text-white text-[9px] font-bold px-1.5 py-0.5 rounded flex items-center gap-0.5">
                                   OFFER
                                 </span>
                              ) : (
                                <span className="bg-slate-100 text-black border border-slate-200 text-[9px] font-bold px-1.5 py-0.5 rounded">
                                  FREE
                                </span>
                              )}
                           </div>
                        </div>

                        {/* CTA Button */}
                        <div className="flex flex-col items-end gap-1">
                             <div className="flex items-center gap-0.5">
                                <span className="text-[10px] font-bold text-slate-900 mr-0.5">4.3</span>
                                {[1, 2, 3, 4, 5].map((s) => (
                                    <Star key={s} size={9} className="text-black fill-black" />
                                ))}
                             </div>
                             <button className="flex items-center gap-1 bg-white border border-slate-200 text-black px-3 py-1.5 rounded-lg font-bold text-[10px] hover:bg-black hover:text-white transition-colors shadow-sm whitespace-nowrap uppercase tracking-wide">
                                View <ArrowUpRight size={12} />
                             </button>
                        </div>
                     </div>
                  </div>
                </div>
            </div>
          </a>
        );
      })}
    </div>
  );
};