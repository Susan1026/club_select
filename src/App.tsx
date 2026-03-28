/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Search, 
  Heart, 
  ChevronRight, 
  ExternalLink, 
  User, 
  Settings, 
  X, 
  Sparkles,
  ArrowRight,
  Info,
  Mail,
  Building2,
  CheckCircle2,
  ArrowLeft,
  Bookmark,
  Filter,
  Star,
  Clock,
  AlertCircle,
  Timer,
  Map as MapIcon,
  Calendar
} from "lucide-react";
import { CATEGORIES, CLUBS, PERSONALITY_QUESTIONS, CAMPUS_LOCATIONS, OFFLINE_EVENTS, type Club, type Category, type SubCategory, type PersonalityQuestion, type CampusLocation, type OfflineEvent } from "./types";
import { cn } from "./lib/utils";

// --- Constants ---
const CURRENT_DATE = new Date("2026-03-29");
const TODAY_STR = CURRENT_DATE.toISOString().split('T')[0];

// --- Utilities ---
const getDaysRemaining = (endDate: string) => {
  const end = new Date(endDate);
  const diffTime = end.getTime() - CURRENT_DATE.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
};

const getRecruitmentStatus = (club: Club) => {
  const start = new Date(club.registrationStart);
  const end = new Date(club.registrationEnd);
  if (CURRENT_DATE < start) return { label: "即将开始", color: "bg-brutal-blue text-white" };
  if (CURRENT_DATE <= end) return { label: "招新中", color: "bg-brutal-green text-brutal-black" };
  return { label: "已截止", color: "bg-gray-400 text-white" };
};

// --- Components ---

const BackgroundDecor = () => (
  <div className="fixed inset-0 pointer-events-none overflow-hidden z-0 opacity-10">
    <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 1px)', backgroundSize: '20px 20px' }} />
    <div className="absolute top-20 left-10 w-40 h-40 border-4 border-brutal-black rotate-12" />
    <div className="absolute bottom-20 right-10 w-60 h-60 border-4 border-brutal-black -rotate-12 bg-brutal-yellow/20" />
    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] border-[10px] border-brutal-black/5 rounded-full" />
    <div className="absolute top-1/4 right-1/4 w-20 h-20 bg-brutal-pink border-4 border-brutal-black rotate-45" />
    <div className="absolute bottom-1/4 left-1/4 w-32 h-32 bg-brutal-blue border-4 border-brutal-black -rotate-6" />
  </div>
);

const Marquee = () => (
  <div className="marquee-container">
    <div className="marquee-content">
      {[...Array(10)].map((_, i) => (
        <span key={i} className="mx-10">
          🔥 2026 校园社团招新季火热进行中 · 发现你的热爱 · 加入我们 · 开启精彩校园生活 🔥
        </span>
      ))}
    </div>
  </div>
);

const StarRating = ({ stars, className }: { stars: number; className?: string }) => (
  <div className={cn("flex gap-0.5", className)}>
    {Array.from({ length: 5 }).map((_, i) => (
      <Star
        key={i}
        className={cn(
          "w-4 h-4",
          i < stars ? "fill-brutal-yellow text-brutal-yellow" : "text-gray-300"
        )}
      />
    ))}
  </div>
);

const PersonalityQuiz = ({ onComplete }: { onComplete: (traits: string[]) => void }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<string[][]>([]);

  const handleAnswer = (traits: string[]) => {
    const newAnswers = [...answers, traits];
    if (currentStep < PERSONALITY_QUESTIONS.length - 1) {
      setAnswers(newAnswers);
      setCurrentStep(currentStep + 1);
    } else {
      // Flatten and get unique traits
      const allTraits = Array.from(new Set(newAnswers.flat()));
      onComplete(allTraits);
    }
  };

  const question = PERSONALITY_QUESTIONS[currentStep];

  return (
    <div className="space-y-8 py-6">
      <div className="flex justify-between items-center">
        <span className="text-xs font-black uppercase tracking-widest bg-brutal-black text-white px-2 py-1">
          性格测试 {currentStep + 1} / {PERSONALITY_QUESTIONS.length}
        </span>
        <div className="flex gap-1">
          {PERSONALITY_QUESTIONS.map((_, i) => (
            <div 
              key={i} 
              className={cn(
                "w-8 h-2 border-2 border-brutal-black",
                i <= currentStep ? "bg-brutal-yellow" : "bg-white"
              )} 
            />
          ))}
        </div>
      </div>
      
      <h3 className="text-3xl font-black italic leading-tight">{question.question}</h3>
      
      <div className="grid grid-cols-1 gap-4">
        {question.options.map((option, i) => (
          <button
            key={i}
            onClick={() => handleAnswer(option.traits)}
            className="p-6 border-4 border-brutal-black bg-white hover:bg-brutal-pink hover:text-white text-left font-bold text-xl transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]"
          >
            {option.text}
          </button>
        ))}
      </div>
    </div>
  );
};

const InterestSelector = ({ 
  onComplete, 
  initialInterests = [] 
}: { 
  onComplete: (interests: string[], quizTraits: string[]) => void;
  initialInterests?: string[];
}) => {
  const [selected, setSelected] = useState<string[]>(initialInterests);
  const [showQuiz, setShowQuiz] = useState(true);
  const [quizTraits, setQuizTraits] = useState<string[]>([]);

  const toggleInterest = (id: string) => {
    if (selected.includes(id)) {
      setSelected(selected.filter(i => i !== id));
    } else {
      if (selected.length < 10) {
        setSelected([...selected, id]);
      }
    }
  };

  const handleQuizComplete = (traits: string[]) => {
    setQuizTraits(traits);
    setShowQuiz(false);
  };

  const isValid = selected.length >= 3 && selected.length <= 10;

  return (
    <div className="min-h-screen bg-brutal-white flex flex-col items-center justify-center p-6 relative overflow-hidden font-display">
      <BackgroundDecor />
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-4xl w-full space-y-8 md:space-y-12 relative z-10 brutal-card p-6 md:p-12 bg-brutal-white"
      >
        <div className="text-center space-y-4 md:space-y-6">
          <h1 className="text-4xl md:text-8xl font-black text-brutal-black uppercase italic tracking-tighter leading-tight md:leading-none">
            开启你的<br />
            <span className="text-brutal-pink">社团之旅</span>
          </h1>
          <p className="text-lg md:text-2xl font-bold bg-brutal-yellow inline-block px-4 py-2 border-4 border-brutal-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
            {showQuiz ? "先来个极简性格测试，看看你适合什么" : "选择 3-10 个你感兴趣的领域，我们将为你精准匹配"}
          </p>
        </div>

        {showQuiz ? (
          <PersonalityQuiz onComplete={handleQuizComplete} />
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {CATEGORIES.map((cat) => (
                <div key={cat.id} className="space-y-4">
                  <h3 className="text-lg font-black uppercase tracking-widest bg-brutal-black text-white px-3 py-1 inline-block">{cat.name}</h3>
                  <div className="flex flex-wrap gap-3">
                    {cat.subCategories.map((sub) => (
                      <button
                        key={sub.id}
                        onClick={() => toggleInterest(sub.id)}
                        className={cn(
                          "px-4 py-2 border-2 border-brutal-black font-bold transition-all duration-100",
                          selected.includes(sub.id)
                            ? "bg-brutal-blue text-white shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] translate-x-[-2px] translate-y-[-2px]"
                            : "bg-white text-brutal-black hover:bg-brutal-pink hover:text-white"
                        )}
                      >
                        {sub.name}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-col items-center gap-6 pt-6">
              <div className="text-xl font-black italic">
                已选择 <span className="text-brutal-pink underline decoration-4 underline-offset-4">{selected.length}</span> / 10
              </div>
              <div className="flex gap-4">
                <button
                  onClick={() => setShowQuiz(true)}
                  className="brutal-btn bg-white text-brutal-black text-lg"
                >
                  重做测试
                </button>
                <button
                  disabled={!isValid}
                  onClick={() => onComplete(selected, quizTraits)}
                  className={cn(
                    "brutal-btn text-xl flex items-center gap-3",
                    isValid 
                      ? "bg-brutal-green text-brutal-black" 
                      : "bg-gray-200 text-gray-400 cursor-not-allowed shadow-none border-gray-300"
                  )}
                >
                  进入平台
                  <ArrowRight className="w-6 h-6" />
                </button>
              </div>
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
};

const ClubDetailModal = ({ 
  club, 
  onClose,
  isLiked,
  onToggleLike
}: { 
  club: Club; 
  onClose: () => void;
  isLiked: boolean;
  onToggleLike: (id: string) => void;
}) => {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brutal-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-brutal-white w-full max-w-2xl border-4 border-brutal-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] md:shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] overflow-hidden relative font-display"
        onClick={e => e.stopPropagation()}
      >
        <div className="relative h-48 md:h-64 border-b-4 border-brutal-black">
          <div className="absolute inset-0 z-0 opacity-20" style={{ backgroundImage: 'repeating-linear-gradient(45deg, #000, #000 10px, transparent 10px, transparent 20px)' }} />
          <img 
            src={club.imageUrl} 
            alt={club.name} 
            className="w-full h-full object-cover relative z-10 mix-blend-multiply grayscale hover:grayscale-0 transition-all duration-500"
            referrerPolicy="no-referrer"
          />
          <div className="absolute top-4 right-4 md:top-6 md:right-6 flex gap-2 md:gap-4 z-20">
            <button 
              onClick={(e) => {
                e.stopPropagation();
                onToggleLike(club.id);
              }}
              className={cn(
                "w-10 h-10 md:w-12 md:h-12 flex items-center justify-center border-4 border-brutal-black transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:shadow-none active:translate-x-[4px] active:translate-y-[4px]",
                isLiked ? "bg-brutal-pink text-white" : "bg-white text-brutal-black"
              )}
            >
              <Heart className={cn("w-5 h-5 md:w-6 md:h-6", isLiked && "fill-current")} />
            </button>
            <button 
              onClick={onClose}
              className="w-10 h-10 md:w-12 md:h-12 flex items-center justify-center bg-brutal-black text-white border-4 border-brutal-black shadow-[4px_4px_0px_0px_rgba(255,255,255,0.2)] hover:bg-gray-800 transition-colors"
            >
              <X className="w-5 h-5 md:w-6 md:h-6" />
            </button>
          </div>
        </div>

        <div className="bg-brutal-black text-white p-6 md:p-8 border-b-4 border-brutal-black">
          <div className="flex items-center justify-between mb-4">
            <span className="px-3 py-1 bg-brutal-yellow text-brutal-black text-[10px] md:text-xs font-black uppercase tracking-widest border-2 border-brutal-black">
              {CATEGORIES.find(c => c.id === club.category)?.name}
            </span>
            <div className="bg-white px-2 py-1 border-2 border-brutal-black">
              <StarRating stars={club.stars} />
            </div>
          </div>
          <h2 className="text-3xl md:text-5xl font-black italic uppercase tracking-tighter leading-none">{club.name}</h2>
        </div>

        <div className="p-6 md:p-8 space-y-8 md:space-y-10 max-h-[70vh] overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-brutal-blue border-4 border-brutal-black text-white shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
                  <Building2 className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-black uppercase tracking-widest text-gray-500">挂靠院系</p>
                  <p className="text-2xl font-black italic">{club.department}</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="p-3 bg-brutal-pink border-4 border-brutal-black text-white shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
                  <Mail className="w-6 h-6" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-black uppercase tracking-widest text-gray-500">联系方式</p>
                  <p className="text-lg font-black italic break-all leading-tight">{club.contact}</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="p-3 bg-brutal-yellow border-4 border-brutal-black text-brutal-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
                  <Clock className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-black uppercase tracking-widest text-gray-500">报名时间</p>
                  <p className="text-lg font-black italic">{club.registrationStart} 至 {club.registrationEnd}</p>
                </div>
              </div>
            </div>
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-brutal-green border-4 border-brutal-black text-brutal-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-black uppercase tracking-widest text-gray-500">招新人数</p>
                  <p className="text-2xl font-black italic">{club.recruitCount} 人</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="p-3 bg-brutal-white border-4 border-brutal-black text-brutal-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
                  <Timer className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-black uppercase tracking-widest text-gray-500">每周活动时长</p>
                  <p className="text-2xl font-black italic">约 {club.weeklyActivityHours} 小时</p>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4 border-l-8 border-brutal-white pl-6">
              <p className="text-xs font-black uppercase tracking-widest text-gray-500">加入门槛</p>
              <p className="text-lg font-bold italic leading-tight">{club.threshold}</p>
            </div>
            <div className="space-y-4 border-l-8 border-brutal-blue pl-6">
              <p className="text-xs font-black uppercase tracking-widest text-gray-500">面试形式</p>
              <p className="text-lg font-bold italic leading-tight">{club.interviewForm}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4 border-l-8 border-brutal-yellow pl-6">
              <p className="text-xs font-black uppercase tracking-widest text-gray-500">日常活动</p>
              <p className="text-lg font-bold italic leading-tight">{club.dailyActivities}</p>
            </div>
            <div className="space-y-4 border-l-8 border-brutal-pink pl-6">
              <p className="text-xs font-black uppercase tracking-widest text-gray-500">社团亮点</p>
              <p className="text-lg font-bold italic leading-tight text-brutal-pink">{club.highlights}</p>
            </div>
          </div>

          <div className="space-y-4 border-l-8 border-brutal-black pl-6">
            <p className="text-xs font-black uppercase tracking-widest text-gray-500">社团简介</p>
            <p className="text-xl font-bold leading-tight italic">
              "{club.description}"
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            {club.tags.map(tag => (
              <span key={tag} className="px-4 py-2 bg-brutal-black text-white text-sm font-black uppercase tracking-widest">
                #{tag}
              </span>
            ))}
          </div>

          <div className="pt-6 space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-8 p-4 sm:p-6 bg-white border-4 border-brutal-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
              <div className="w-24 h-24 sm:w-32 sm:h-32 bg-gray-100 border-4 border-brutal-black flex items-center justify-center overflow-hidden shrink-0">
                <img 
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(club.wechatUrl)}`} 
                  alt="QR Code" 
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="space-y-1 sm:space-y-2">
                <p className="text-xs font-black uppercase tracking-widest text-gray-500">官方公众号</p>
                <p className="text-xl sm:text-2xl font-black italic text-brutal-green leading-tight">{club.wechatName}</p>
                <p className="text-[10px] sm:text-xs font-bold text-gray-400">扫码关注，获取最新招新动态</p>
              </div>
            </div>
            <a 
              href={club.wechatUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="brutal-btn bg-brutal-green text-brutal-black flex items-center justify-center gap-3 w-full text-xl"
            >
              关注公众号了解更多
              <ExternalLink className="w-6 h-6" />
            </a>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

const CampusMapView = ({ onSelectClub }: { onSelectClub: (club: Club) => void }) => {
  const [selectedDate, setSelectedDate] = useState(TODAY_STR);
  
  const eventsToday = useMemo(() => {
    return OFFLINE_EVENTS.filter(e => e.date === selectedDate);
  }, [selectedDate]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -50 }}
      className="space-y-12"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
        <div className="space-y-2">
          <h2 className="text-4xl md:text-6xl font-black italic uppercase tracking-tighter">线下摆点地图</h2>
          <p className="text-lg md:text-xl font-bold text-gray-500">发现校园里的精彩社团活动</p>
        </div>
        
        <div className="flex items-center gap-4 bg-brutal-black p-4 border-4 border-brutal-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
          <Calendar className="w-8 h-8 text-white" />
          <input 
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="bg-brutal-yellow text-brutal-black px-4 py-2 font-black border-2 border-brutal-black focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
        {/* Map Container */}
        <div className="lg:col-span-3">
          <div className="relative aspect-[16/10] bg-brutal-white border-8 border-brutal-black shadow-[16px_16px_0px_0px_rgba(0,0,0,1)] overflow-hidden">
            {/* Stylized Campus Map Background */}
            <svg viewBox="0 0 1000 625" className="absolute inset-0 w-full h-full opacity-10 pointer-events-none">
              {/* Buildings */}
              <g className="text-brutal-black">
                <rect x="100" y="80" width="220" height="160" fill="currentColor" />
                <text x="210" y="160" textAnchor="middle" className="text-[20px] font-black fill-white uppercase">教学楼 A</text>
                
                <rect x="420" y="40" width="320" height="180" fill="currentColor" />
                <text x="580" y="130" textAnchor="middle" className="text-[20px] font-black fill-white uppercase">图书馆</text>
                
                <rect x="780" y="120" width="160" height="160" fill="currentColor" />
                <text x="860" y="200" textAnchor="middle" className="text-[20px] font-black fill-white uppercase">体育馆</text>
                
                <rect x="60" y="380" width="280" height="180" fill="currentColor" />
                <text x="200" y="470" textAnchor="middle" className="text-[20px] font-black fill-white uppercase">宿舍区</text>
                
                <rect x="420" y="380" width="220" height="180" fill="currentColor" />
                <text x="530" y="470" textAnchor="middle" className="text-[20px] font-black fill-white uppercase">食堂</text>
                
                <rect x="720" y="420" width="240" height="140" fill="currentColor" />
                <text x="840" y="490" textAnchor="middle" className="text-[20px] font-black fill-white uppercase">实验楼</text>
              </g>
              
              {/* Roads */}
              <path d="M 0 312 L 1000 312" stroke="currentColor" strokeWidth="12" strokeDasharray="24 24" />
              <path d="M 380 0 L 380 625" stroke="currentColor" strokeWidth="12" strokeDasharray="24 24" />
              <path d="M 680 0 L 680 625" stroke="currentColor" strokeWidth="12" strokeDasharray="24 24" />
              
              {/* Green areas */}
              <circle cx="500" cy="312" r="80" fill="none" stroke="currentColor" strokeWidth="4" strokeDasharray="10 10" />
              <text x="500" y="312" textAnchor="middle" className="text-[14px] font-black uppercase">中央草坪</text>
            </svg>

            {/* Grid Lines */}
            <div className="absolute inset-0 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 1px)', backgroundSize: '40px 40px' }} />

            {/* Locations */}
            {CAMPUS_LOCATIONS.map(loc => (
              <div
                key={loc.id}
                className="absolute w-4 h-4 bg-gray-200 border-2 border-brutal-black rounded-full -translate-x-1/2 -translate-y-1/2"
                style={{ left: `${loc.x}%`, top: `${loc.y}%` }}
              >
                <div className="absolute top-6 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] font-black uppercase tracking-widest text-gray-400">
                  {loc.name}
                </div>
              </div>
            ))}

            {/* Event Markers */}
            <AnimatePresence>
              {eventsToday.map((event, idx) => {
                const location = CAMPUS_LOCATIONS.find(l => l.id === event.locationId);
                const club = CLUBS.find(c => c.id === event.clubId);
                if (!location || !club) return null;

                // Offset markers at same location
                const sameLocEvents = eventsToday.filter(e => e.locationId === event.locationId);
                const eventIdx = sameLocEvents.indexOf(event);
                const offset = eventIdx * 15;

                return (
                  <motion.div
                    key={event.id}
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0, opacity: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="absolute z-20 cursor-pointer group"
                    style={{ left: `${location.x}%`, top: `${location.y}%`, transform: `translate(-50%, calc(-100% - 12px - ${offset}px))` }}
                    onClick={() => onSelectClub(club)}
                  >
                    <div className="relative">
                      <div className="px-4 py-2 bg-brutal-yellow border-4 border-brutal-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] group-hover:translate-x-[-2px] group-hover:translate-y-[-2px] group-hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transition-all whitespace-nowrap">
                        <p className="text-xs font-black italic uppercase leading-none">{club.name}</p>
                        <p className="text-[8px] font-bold mt-1">{event.startTime}-{event.endTime}</p>
                      </div>
                      <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-brutal-yellow border-r-4 border-b-4 border-brutal-black rotate-45" />
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </div>

        {/* Sidebar Info */}
        <div className="lg:col-span-1 space-y-8">
          <div className="brutal-card p-8 bg-brutal-blue text-white space-y-6">
            <h3 className="text-3xl font-black italic uppercase tracking-tighter">
              {selectedDate === TODAY_STR ? "今日" : selectedDate} 摆点概览
            </h3>
            <div className="space-y-4">
              {eventsToday.length > 0 ? (
                eventsToday.map(event => {
                  const club = CLUBS.find(c => c.id === event.clubId);
                  const location = CAMPUS_LOCATIONS.find(l => l.id === event.locationId);
                  return (
                    <div key={event.id} className="flex items-center gap-4 border-b-2 border-white/20 pb-4 last:border-0">
                      <div className="w-10 h-10 bg-white border-2 border-brutal-black flex items-center justify-center shrink-0">
                        <Sparkles className="w-6 h-6 text-brutal-blue" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-black italic truncate">{club?.name}</p>
                        <p className="text-[10px] font-bold uppercase tracking-widest opacity-70">{location?.name} · {event.startTime}</p>
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="text-lg font-bold italic opacity-70">
                  {selectedDate === TODAY_STR ? "今日" : "该日期"} 暂无摆点活动
                </p>
              )}
            </div>
          </div>

          <div className="brutal-card p-8 bg-white space-y-4 border-4 border-brutal-black">
            <div className="flex items-center gap-2 text-brutal-pink">
              <Info className="w-5 h-5" />
              <span className="text-xs font-black uppercase tracking-widest">温馨提示</span>
            </div>
            <p className="text-sm font-bold leading-tight italic">
              "摆点活动受天气影响可能会有变动，请以社团官方公众号发布的信息为准。"
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default function App() {
  const [interests, setInterests] = useState<string[]>(() => {
    const saved = localStorage.getItem("user_interests");
    return saved ? JSON.parse(saved) : [];
  });
  const [quizTraits, setQuizTraits] = useState<string[]>(() => {
    const saved = localStorage.getItem("quiz_traits");
    return saved ? JSON.parse(saved) : [];
  });
  const [likedClubIds, setLikedClubIds] = useState<string[]>(() => {
    const saved = localStorage.getItem("liked_clubs");
    return saved ? JSON.parse(saved) : [];
  });
  const [isSetup, setIsSetup] = useState(interests.length > 0);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedClub, setSelectedClub] = useState<Club | null>(null);
  const [activeTab, setActiveTab] = useState<"recommended" | "all">("recommended");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [recruitmentFilter, setRecruitmentFilter] = useState<"all" | "recruiting" | "closed">("all");
  const [isEditingInterests, setIsEditingInterests] = useState(false);
  const [currentView, setCurrentView] = useState<"home" | "profile" | "map">("home");

  useEffect(() => {
    if (interests.length > 0) {
      localStorage.setItem("user_interests", JSON.stringify(interests));
    }
  }, [interests]);

  useEffect(() => {
    if (quizTraits.length > 0) {
      localStorage.setItem("quiz_traits", JSON.stringify(quizTraits));
    }
  }, [quizTraits]);

  useEffect(() => {
    localStorage.setItem("liked_clubs", JSON.stringify(likedClubIds));
  }, [likedClubIds]);

  const toggleLike = (id: string) => {
    setLikedClubIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const recommendedClubs = useMemo(() => {
    return CLUBS.filter(club => 
      interests.includes(club.subCategory) || 
      quizTraits.includes(club.category)
    )
      .sort((a, b) => b.stars - a.stars)
      .slice(0, 8);
  }, [interests, quizTraits]);

  const filteredClubs = useMemo(() => {
    let clubsToFilter = activeTab === "recommended" ? recommendedClubs : CLUBS;
    
    if (activeTab === "all" && selectedCategory !== "all") {
      clubsToFilter = clubsToFilter.filter(club => club.category === selectedCategory);
    }

    if (activeTab === "all" && recruitmentFilter !== "all") {
      clubsToFilter = clubsToFilter.filter(club => {
        const start = new Date(club.registrationStart);
        const end = new Date(club.registrationEnd);
        const isRecruiting = CURRENT_DATE >= start && CURRENT_DATE <= end;
        return recruitmentFilter === "recruiting" ? isRecruiting : !isRecruiting;
      });
    }

    // Sort by stars descending
    clubsToFilter = [...clubsToFilter].sort((a, b) => b.stars - a.stars);

    return clubsToFilter.filter(club => 
      club.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      club.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      club.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  }, [activeTab, recommendedClubs, searchQuery, selectedCategory, recruitmentFilter]);

  const likedClubs = useMemo(() => {
    return CLUBS.filter(club => likedClubIds.includes(club.id))
      .sort((a, b) => new Date(a.registrationEnd).getTime() - new Date(b.registrationEnd).getTime());
  }, [likedClubIds]);

  const categoryCoverage = useMemo(() => {
    const uniqueCategories = new Set(likedClubs.map(club => club.category));
    return uniqueCategories.size;
  }, [likedClubs]);

  const handleSetupComplete = (newInterests: string[], traits: string[]) => {
    setInterests(newInterests);
    setQuizTraits(traits);
    setIsSetup(true);
    setIsEditingInterests(false);
  };

  if (!isSetup || isEditingInterests) {
    return (
      <InterestSelector 
        onComplete={handleSetupComplete} 
        initialInterests={interests} 
      />
    );
  }

  return (
    <div className="min-h-screen bg-brutal-white text-brutal-black font-display relative">
      <BackgroundDecor />
      <Marquee />
      
      {/* Navbar */}
      <nav className="sticky top-0 z-40 bg-brutal-white border-b-4 border-brutal-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-24 flex items-center justify-between">
          <div 
            className="flex items-center gap-4 cursor-pointer group"
            onClick={() => setCurrentView("home")}
          >
            <div className="w-12 h-12 bg-brutal-yellow border-4 border-brutal-black flex items-center justify-center shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] group-hover:translate-x-[-2px] group-hover:translate-y-[-2px] group-hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transition-all">
              <Sparkles className="w-8 h-8" />
            </div>
            <span className="text-2xl font-black italic uppercase tracking-tighter hidden sm:block">社团招新匹配平台</span>
          </div>

          <div className="flex-1 max-w-md mx-8 hidden md:block">
            <div className="relative group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-brutal-black" />
              <input 
                type="text"
                placeholder="搜索社团、关键词..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="brutal-input w-full pl-12 pr-4 py-3 text-lg font-bold"
              />
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-6">
            <button 
              onClick={() => setCurrentView("map")}
              className={cn(
                "w-10 h-10 sm:w-12 sm:h-12 border-4 border-brutal-black flex items-center justify-center transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:shadow-none active:translate-x-[4px] active:translate-y-[4px]",
                currentView === "map" ? "bg-brutal-green text-brutal-black" : "bg-brutal-white text-brutal-black hover:bg-brutal-green"
              )}
              title="线下摆点地图"
            >
              <MapIcon className="w-6 h-6 sm:w-8 sm:h-8" />
            </button>
            <button 
              onClick={() => setIsEditingInterests(true)}
              className="p-2 sm:p-3 border-4 border-brutal-black bg-brutal-white hover:bg-brutal-yellow transition-colors shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:shadow-none active:translate-x-[4px] active:translate-y-[4px]"
              title="修改兴趣"
            >
              <Settings className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>
            <button 
              onClick={() => setCurrentView("profile")}
              className={cn(
                "w-10 h-10 sm:w-12 sm:h-12 border-4 border-brutal-black flex items-center justify-center transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:shadow-none active:translate-x-[4px] active:translate-y-[4px]",
                currentView === "profile" ? "bg-brutal-blue text-white" : "bg-brutal-white text-brutal-black hover:bg-brutal-pink hover:text-white"
              )}
            >
              <User className="w-6 h-6 sm:w-8 sm:h-8" />
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 relative z-10">
        <AnimatePresence mode="wait">
          {currentView === "home" ? (
            <motion.div
              key="home"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="space-y-16"
            >
              {/* Header Section */}
              <div className="space-y-12">
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-12">
                  <div className="space-y-6 max-w-4xl">
                    <motion.div 
                      initial={{ x: -50, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      className="inline-block px-4 py-1 bg-brutal-pink text-white border-4 border-brutal-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] font-black uppercase tracking-widest text-sm"
                    >
                      WELCOME TO CLUB CONNECT 2026
                    </motion.div>
                    <h2 className="text-4xl md:text-8xl font-black italic uppercase tracking-tighter leading-[0.85] text-brutal-black">
                      发现你的<br />
                      <span className="text-brutal-blue underline decoration-[8px] md:decoration-[12px] underline-offset-[8px] md:underline-offset-[12px]">无限可能</span>
                    </h2>
                    <p className="text-lg md:text-2xl font-bold bg-brutal-yellow inline-block px-4 py-2 border-4 border-brutal-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
                      基于你的兴趣，帮你挑选最适合的社团
                    </p>
                  </div>
                  
                  <div className="flex border-4 border-brutal-black bg-brutal-black p-1 sm:p-2 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] sm:shadow-[10px_10px_0px_0px_rgba(0,0,0,1)] self-start lg:self-end">
                    <button 
                      onClick={() => setActiveTab("recommended")}
                      className={cn(
                        "px-4 sm:px-8 py-2 sm:py-3 font-black uppercase tracking-widest text-xs sm:text-sm transition-all",
                        activeTab === "recommended" ? "bg-brutal-white text-brutal-black" : "text-white hover:bg-gray-800"
                      )}
                    >
                      智能推荐
                    </button>
                    <button 
                      onClick={() => setActiveTab("all")}
                      className={cn(
                        "px-4 sm:px-8 py-2 sm:py-3 font-black uppercase tracking-widest text-xs sm:text-sm transition-all",
                        activeTab === "all" ? "bg-brutal-white text-brutal-black" : "text-white hover:bg-gray-800"
                      )}
                    >
                      全部社团
                    </button>
                  </div>
                </div>

                {/* Category Filters for "All" tab */}
                {activeTab === "all" && (
                  <div className="space-y-6">
                    <motion.div 
                      initial={{ opacity: 0, y: -20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex flex-wrap gap-4 pt-4"
                    >
                      <button
                        onClick={() => setSelectedCategory("all")}
                        className={cn(
                          "px-6 py-2 border-4 border-brutal-black font-black uppercase tracking-widest transition-all",
                          selectedCategory === "all" 
                            ? "bg-brutal-black text-white shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]" 
                            : "bg-white text-brutal-black hover:bg-brutal-yellow hover:translate-y-[-2px]"
                        )}
                      >
                        全部类别
                      </button>
                      {CATEGORIES.map(cat => (
                        <button
                          key={cat.id}
                          onClick={() => setSelectedCategory(cat.id)}
                          className={cn(
                            "px-6 py-2 border-4 border-brutal-black font-black uppercase tracking-widest transition-all",
                            selectedCategory === cat.id 
                              ? "bg-brutal-blue text-white shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]" 
                              : "bg-white text-brutal-black hover:bg-brutal-yellow hover:translate-y-[-2px]"
                          )}
                        >
                          {cat.name}
                        </button>
                      ))}
                    </motion.div>

                    <motion.div 
                      initial={{ opacity: 0, y: -20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex gap-4 p-2 bg-brutal-black border-4 border-brutal-black w-fit shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]"
                    >
                      <button
                        onClick={() => setRecruitmentFilter("all")}
                        className={cn(
                          "px-4 py-1 font-black uppercase tracking-widest text-xs transition-all",
                          recruitmentFilter === "all" ? "bg-brutal-white text-brutal-black" : "text-white hover:bg-gray-800"
                        )}
                      >
                        全部状态
                      </button>
                      <button
                        onClick={() => setRecruitmentFilter("recruiting")}
                        className={cn(
                          "px-4 py-1 font-black uppercase tracking-widest text-xs transition-all",
                          recruitmentFilter === "recruiting" ? "bg-brutal-green text-brutal-black" : "text-white hover:bg-gray-800"
                        )}
                      >
                        招新中
                      </button>
                      <button
                        onClick={() => setRecruitmentFilter("closed")}
                        className={cn(
                          "px-4 py-1 font-black uppercase tracking-widest text-xs transition-all",
                          recruitmentFilter === "closed" ? "bg-brutal-pink text-white" : "text-white hover:bg-gray-800"
                        )}
                      >
                        未在招新
                      </button>
                    </motion.div>
                  </div>
                )}

                {/* Mobile Search */}
                <div className="md:hidden relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-brutal-black" />
                  <input 
                    type="text"
                    placeholder="搜索社团..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="brutal-input w-full pl-12 pr-4 py-4 font-bold"
                  />
                </div>
              </div>

              {/* Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-12">
                <AnimatePresence mode="popLayout">
                  {filteredClubs.map((club) => (
                    <motion.div
                      key={club.id}
                      layout
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      onClick={() => setSelectedClub(club)}
                      className="group brutal-card overflow-hidden cursor-pointer relative flex flex-col"
                    >
                        <div className="relative h-56 border-b-4 border-brutal-black overflow-hidden">
                          <img 
                            src={club.imageUrl} 
                            alt={club.name} 
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute top-4 right-4 z-10 flex flex-col items-end gap-2">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleLike(club.id);
                              }}
                              className={cn(
                                "w-12 h-12 flex items-center justify-center border-4 border-brutal-black transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:shadow-none active:translate-x-[4px] active:translate-y-[4px]",
                                likedClubIds.includes(club.id) 
                                  ? "bg-brutal-pink text-white" 
                                  : "bg-white/80 text-brutal-black"
                              )}
                            >
                              <Heart className={cn("w-5 h-5", likedClubIds.includes(club.id) && "fill-current")} />
                            </button>
                            <div className="bg-white border-4 border-brutal-black p-1 flex items-center justify-center shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                              <StarRating stars={club.stars} />
                            </div>
                          </div>
                          {interests.includes(club.subCategory) && (
                            <div className="absolute top-4 left-4 px-4 py-1 bg-brutal-yellow border-4 border-brutal-black flex items-center gap-2 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] z-10">
                              <Sparkles className="w-4 h-4 text-brutal-black" />
                              <span className="text-xs font-black uppercase tracking-widest">推荐</span>
                            </div>
                          )}
                          <div className="absolute bottom-4 left-4 flex flex-col gap-2 z-10">
                            <div className={cn(
                              "px-4 py-1 border-4 border-brutal-black font-black uppercase tracking-widest text-[10px] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]",
                              getRecruitmentStatus(club).color
                            )}>
                              {getRecruitmentStatus(club).label}
                            </div>
                            {getDaysRemaining(club.registrationEnd) <= 3 && getDaysRemaining(club.registrationEnd) >= 0 && (
                              <div className="px-4 py-1 bg-brutal-pink text-white border-4 border-brutal-black font-black uppercase tracking-widest text-[10px] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] animate-pulse">
                                仅剩 {getDaysRemaining(club.registrationEnd)} 天
                              </div>
                            )}
                          </div>
                          <div className="absolute bottom-4 right-4 px-4 py-1 bg-brutal-black text-white border-2 border-white z-10">
                            <span className="text-[10px] font-black uppercase tracking-[0.2em]">
                              {CATEGORIES.find(c => c.id === club.category)?.name}
                            </span>
                          </div>
                        </div>
                        
                        <div className="p-8 space-y-6 flex-1 flex flex-col">
                          <div className="space-y-2">
                            <div className="flex justify-between items-start">
                              <h3 className="text-2xl font-black italic uppercase tracking-tighter group-hover:text-brutal-blue transition-colors leading-tight">{club.name}</h3>
                            </div>
                            <div className="flex justify-between items-center">
                              <p className="text-xs font-black uppercase tracking-widest text-gray-500">{club.department}</p>
                              <div className="flex items-center gap-1">
                                {getDaysRemaining(club.registrationEnd) <= 3 && getDaysRemaining(club.registrationEnd) >= 0 && (
                                  <AlertCircle className="w-4 h-4 text-brutal-pink animate-bounce" />
                                )}
                                <p className="text-[10px] font-black text-brutal-pink">
                                  DDL: {club.registrationEnd}
                                </p>
                              </div>
                            </div>
                          </div>
                        
                        <p className="text-brutal-black font-bold text-sm line-clamp-3 leading-snug flex-1">
                          {club.description}
                        </p>

                        <div className="flex items-center justify-between pt-4 border-t-4 border-brutal-black">
                          <div className="flex items-center gap-2">
                            <div className="w-10 h-10 border-4 border-brutal-black bg-brutal-yellow flex items-center justify-center shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                              <User className="w-6 h-6 text-brutal-black" />
                            </div>
                            <div className="flex flex-col">
                              <span className="text-lg font-black italic leading-none">{club.memberCount}</span>
                              <span className="text-[8px] font-black uppercase tracking-widest text-gray-500">总人数</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 font-black uppercase tracking-widest text-xs group-hover:translate-x-1 transition-transform">
                            详情 <ArrowRight className="w-4 h-4" />
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>

              {filteredClubs.length === 0 && (
                <div className="py-32 text-center space-y-8 brutal-card bg-white">
                  <div className="w-24 h-24 bg-brutal-pink border-4 border-brutal-black flex items-center justify-center mx-auto shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
                    <Search className="w-12 h-12 text-white" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-4xl font-black italic uppercase tracking-tighter">未找到相关社团</h3>
                    <p className="text-xl font-bold">换个关键词或分类试试，或者大声呼喊！</p>
                  </div>
                  <button 
                    onClick={() => {setSearchQuery(""); setActiveTab("all"); setSelectedCategory("all");}}
                    className="brutal-btn bg-brutal-yellow text-brutal-black text-lg"
                  >
                    重置筛选
                  </button>
                </div>
              )}
            </motion.div>
          ) : currentView === "map" ? (
            <CampusMapView onSelectClub={setSelectedClub} />
          ) : (
            <motion.div
              key="profile"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -50 }}
              className="space-y-16"
            >
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6">
                <button 
                  onClick={() => setCurrentView("home")}
                  className="p-3 sm:p-4 bg-brutal-white border-4 border-brutal-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:shadow-none active:translate-x-[4px] active:translate-y-[4px] transition-all"
                >
                  <ArrowLeft className="w-5 h-5 sm:w-6 sm:h-6" />
                </button>
                <h2 className="text-4xl md:text-6xl font-black italic uppercase tracking-tighter">个人中心</h2>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">
                {/* User Info Card */}
                <div className="lg:col-span-1 space-y-10">
                  <div className="brutal-card p-10 space-y-10 bg-brutal-white">
                    <div className="flex flex-col items-center text-center space-y-8">
                      <div className="relative">
                        <div className="w-40 h-40 bg-brutal-blue border-8 border-brutal-black flex items-center justify-center text-white shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] relative z-10">
                          <User className="w-20 h-20" />
                        </div>
                        <div className="absolute -top-4 -right-4 w-12 h-12 bg-brutal-yellow border-4 border-brutal-black flex items-center justify-center z-20 rotate-12">
                          <Sparkles className="w-6 h-6" />
                        </div>
                      </div>
                      <div className="space-y-4">
                        <h3 className="text-5xl font-black italic uppercase tracking-tighter">校园新生</h3>
                        <p className="text-xl font-bold bg-brutal-yellow px-4 py-2 border-4 border-brutal-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">2026级 · 梦想起航</p>
                      </div>
                    </div>

                    <div className="space-y-6 pt-8 border-t-4 border-brutal-black">
                      <div className="flex items-center justify-between">
                        <span className="text-lg font-black uppercase tracking-widest">我的兴趣</span>
                        <button 
                          onClick={() => setIsEditingInterests(true)}
                          className="text-sm font-black text-brutal-blue hover:underline underline-offset-4 decoration-4"
                        >
                          修改
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-3">
                        {interests.map(id => (
                          <span key={id} className="px-4 py-2 bg-brutal-black text-white text-xs font-black uppercase tracking-widest border-2 border-brutal-white">
                            {CATEGORIES.flatMap(c => c.subCategories).find(s => s.id === id)?.name}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-6 pt-8">
                      <div className="bg-brutal-pink p-6 border-4 border-brutal-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] text-center text-white">
                        <p className="text-4xl font-black italic">{likedClubIds.length}</p>
                        <p className="text-[10px] font-black uppercase tracking-widest">收藏社团</p>
                      </div>
                      <div className="bg-brutal-green p-6 border-4 border-brutal-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] text-center text-brutal-black">
                        <p className="text-4xl font-black italic">{categoryCoverage}</p>
                        <p className="text-[10px] font-black uppercase tracking-widest">涵盖类型</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Liked Clubs List */}
                <div className="lg:col-span-2 space-y-10">
                  <div className="flex items-center gap-4">
                    <Heart className="w-8 h-8 text-brutal-pink fill-current" />
                    <h3 className="text-4xl font-black italic uppercase tracking-tighter">我收藏的社团</h3>
                  </div>

                  {likedClubs.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                      {likedClubs.map(club => (
                        <motion.div
                          key={club.id}
                          layout
                          onClick={() => setSelectedClub(club)}
                          className="group brutal-card p-4 sm:p-6 flex flex-col sm:flex-row gap-4 sm:gap-6 cursor-pointer relative"
                        >
                          <img 
                            src={club.imageUrl} 
                            alt={club.name} 
                            className="w-full sm:w-24 h-40 sm:h-24 border-4 border-brutal-black object-cover"
                            referrerPolicy="no-referrer"
                          />
                          <div className="flex-1 space-y-2">
                            <div className="flex justify-between items-start">
                              <h4 className="text-xl sm:text-2xl font-black italic uppercase tracking-tighter group-hover:text-brutal-blue transition-colors leading-none">{club.name}</h4>
                              <div className="bg-brutal-yellow px-1 border-2 border-brutal-black">
                                <StarRating stars={club.stars} />
                              </div>
                            </div>
                            <div className="flex justify-between items-center">
                              <p className="text-[10px] sm:text-xs font-black uppercase tracking-widest text-gray-500">{club.department}</p>
                              <div className="flex items-center gap-1">
                                {getDaysRemaining(club.registrationEnd) <= 3 && getDaysRemaining(club.registrationEnd) >= 0 && (
                                  <AlertCircle className="w-3 h-3 sm:w-4 sm:h-4 text-brutal-pink animate-bounce" />
                                )}
                                <p className={cn(
                                  "text-[8px] sm:text-[10px] font-black",
                                  getDaysRemaining(club.registrationEnd) <= 3 ? "text-brutal-pink" : "text-gray-400"
                                )}>
                                  DDL: {club.registrationEnd}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-3 pt-1 sm:pt-2">
                              <span className="text-[8px] sm:text-[10px] px-2 sm:px-3 py-1 bg-brutal-black text-white font-black uppercase tracking-widest">
                                {CATEGORIES.find(c => c.id === club.category)?.name}
                              </span>
                            </div>
                          </div>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleLike(club.id);
                            }}
                            className="absolute -top-3 -right-3 sm:-top-4 sm:-right-4 p-2 sm:p-3 bg-brutal-pink text-white border-4 border-brutal-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[-2px] hover:translate-y-[-2px] transition-all"
                          >
                            <Heart className="w-4 h-4 sm:w-5 sm:h-5 fill-current" />
                          </button>
                        </motion.div>
                      ))}
                    </div>
                  ) : (
                    <div className="brutal-card p-20 bg-white text-center space-y-8">
                      <div className="w-24 h-24 bg-gray-100 border-4 border-brutal-black flex items-center justify-center mx-auto shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] text-gray-400">
                        <Bookmark className="w-12 h-12" />
                      </div>
                      <p className="text-2xl font-bold italic">还没有收藏任何社团，快去探索吧！</p>
                      <button 
                        onClick={() => setCurrentView("home")}
                        className="brutal-btn bg-brutal-blue text-white text-xl"
                      >
                        去逛逛
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="bg-brutal-black text-white py-20 mt-32 relative z-10 border-t-[10px] border-brutal-yellow">
        <div className="max-w-7xl mx-auto px-4 text-center space-y-6">
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Sparkles className="w-8 h-8 sm:w-10 sm:h-10 text-brutal-yellow" />
            <span className="text-2xl sm:text-4xl font-black italic uppercase tracking-tighter">社团招新智能匹配平台</span>
          </div>
          <p className="text-gray-400 text-sm sm:text-lg font-bold tracking-widest uppercase">© 2026 高校社团联合会 · 为每一份热爱寻找归宿</p>
          <div className="flex justify-center gap-10 pt-6">
            <div className="w-12 h-12 border-2 border-white rotate-45" />
            <div className="w-12 h-12 border-2 border-white -rotate-12" />
            <div className="w-12 h-12 border-2 border-white rotate-90" />
          </div>
        </div>
      </footer>

      {/* Modals */}
      <AnimatePresence>
        {selectedClub && (
          <ClubDetailModal 
            club={selectedClub} 
            isLiked={likedClubIds.includes(selectedClub.id)}
            onToggleLike={toggleLike}
            onClose={() => setSelectedClub(null)} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}
