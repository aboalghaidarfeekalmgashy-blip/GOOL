import React, { useState, useEffect, useRef } from 'react';
import { 
  Send, Maximize2, Minimize2, Search, Phone, Video, MoreVertical, 
  Mic, Volume2, VolumeX, Check, CheckCheck, Smile, Paperclip, 
  AlertCircle, Shield, Sparkles, User, Users, Play, Pause, Trash2, X, Plus,
  ArrowRight, ArrowLeft, Languages, RefreshCw
} from 'lucide-react';
import { Match, Team, Player, Supervisor } from '../types';

interface ChatThread {
  id: 'group_fans' | 'referee_secret' | 'ai_tactician' | 'direct_operator';
  nameAr: string;
  nameEn: string;
  avatar: string;
  badgeCount: number;
  lastMessageAr: string;
  lastMessageEn: string;
  time: string;
  isGroup: boolean;
  roleAr?: string;
  roleEn?: string;
}

interface ChatMessage {
  id: string;
  threadId: 'group_fans' | 'referee_secret' | 'ai_tactician' | 'direct_operator';
  sender: 'user' | string;
  senderRoleAr?: string;
  senderRoleEn?: string;
  senderAvatar?: string;
  text: string;
  timestamp: string;
  status: 'sent' | 'delivered' | 'read';
  isAudio?: boolean;
  audioDuration?: string;
  audioWave?: number[];
  attachmentUrl?: string;
  attachmentType?: 'image' | 'file';
  attachmentName?: string;
}

interface WhatsAppChatProps {
  lang: 'ar' | 'en';
  activeSupervisor: string;
  getIPForEmail: (email: string) => string;
  showToast: (message: string, type?: 'success' | 'info' | 'error' | 'warning') => void;
  supervisors: Supervisor[];
  teams: Team[];
  players: Player[];
  matches: Match[];
  onGoBackHome?: () => void;
}

export default function WhatsAppChat(props: WhatsAppChatProps) {
  const { 
    lang, 
    activeSupervisor, 
    getIPForEmail, 
    showToast, 
    supervisors, 
    teams, 
    players, 
    matches,
    onGoBackHome
  } = props;

  // Threads List definition
  const [threads, setThreads] = useState<ChatThread[]>([
    {
      id: 'group_fans',
      nameAr: '🏟️ المجلس العام لجماهير GOOOL',
      nameEn: '🏟️ GOOOL General Fans Forum',
      avatar: '⚽',
      badgeCount: 3,
      lastMessageAr: 'صالح المري: في انتظار انطلاق قمة الجولة القادمة بملعب الساحل الرملي!',
      lastMessageEn: 'Saleh: Waiting for the kickoff at the Sandy Shore arena!',
      time: '11:15',
      isGroup: true
    },
    {
      id: 'referee_secret',
      nameAr: '⚖️ ملتقى الحكام ومنظمي حواري الأحياء',
      nameEn: '⚖️ Tournament Referees & Organizers Chat',
      avatar: '🏁',
      badgeCount: 1,
      lastMessageAr: 'الكابتن صلاح: أرجو من جميع المشرفين تدوين الإحصائيات في الوقت الحقيقي.',
      lastMessageEn: 'Captain Salah: Please make sure stats are generated in real-time.',
      time: '10:42',
      isGroup: true
    },
    {
      id: 'ai_tactician',
      nameAr: '🤖 الذكاء الاصطناعي للتنبؤات والتكتيك',
      nameEn: '🤖 AI Tactics & Predictions Oracle',
      avatar: '✨',
      badgeCount: 0,
      lastMessageAr: 'ممرن تكتيكي: تفضل بطرح أي سؤال وسأقوم بتحليله بالاعتماد على نموذج Gemini.',
      lastMessageEn: 'Tactical Coach: Ask anything, and I will analyze it using Gemini core.',
      time: '09:12',
      isGroup: false,
      roleAr: 'محلل تقني معتمد',
      roleEn: 'Certified AI Scout'
    },
    {
      id: 'direct_operator',
      nameAr: '🛡️ المشرف العام: أبو الغيدار فيكال',
      nameEn: '🛡️ Chief Supervisor: Abu Al-Ghaidar',
      avatar: '👤',
      badgeCount: 0,
      lastMessageAr: 'أبو الغيدار: مرحباً بك في بوابة التحكم والمتابعة الميدانية للبطولات الشعبية.',
      lastMessageEn: 'Abu Al-Ghaidar: Welcome to the primary control desk of district leagues.',
      time: 'Yesterday',
      isGroup: false,
      roleAr: 'المشرف الرئيسي للمنصة',
      roleEn: 'Root Administrator'
    }
  ]);

  const [activeThreadId, setActiveThreadId] = useState<ChatThread['id']>('group_fans');
  const [searchQuery, setSearchQuery] = useState('');
  const [innerMessageSearch, setInnerMessageSearch] = useState('');
  const [messageInput, setMessageInput] = useState('');
  
  // Custom states for interactive features
  const [isRecording, setIsRecording] = useState(false);
  const [recordDuration, setRecordDuration] = useState(0);
  const [liveAudioPlayingId, setLiveAudioPlayingId] = useState<string | null>(null);
  const [currentSpeechId, setCurrentSpeechId] = useState<string | null>(null);
  const [isAILoading, setIsAILoading] = useState(false);
  const [showAttachments, setShowAttachments] = useState(false);

  // New highly efficient states
  const [wallpaper, setWallpaper] = useState<'emerald' | 'charcoal' | 'indigo' | 'amber'>('emerald');
  const [liveBanterActive, setLiveBanterActive] = useState<boolean>(true);
  const [translatedMessages, setTranslatedMessages] = useState<Record<string, string>>({});
  const [chatFontSize, setChatFontSize] = useState<'sm' | 'base' | 'lg' | 'xl'>(() => {
    return (localStorage.getItem('goool_chat_fontsize') as any) || 'sm';
  });
  const [customUsername, setCustomUsername] = useState<string>(() => {
    return localStorage.getItem('goool_custom_chat_username') || 'أبو الغيدار';
  });

  // WhatsApp League Bot Bulletin Synthesizer state
  const [showLeagueBot, setShowLeagueBot] = useState(false);
  const [botSelectedTemplate, setBotSelectedTemplate] = useState<'lineup' | 'standings' | 'summary'>('lineup');
  const [botSynthesizedText, setBotSynthesizedText] = useState('');
  const [isBotBroadcasting, setIsBotBroadcasting] = useState(false);
  const [botBroadcastProgress, setBotBroadcastProgress] = useState<string[]>([]);
  
  // Local storage management for messages
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem('goool_whatsapp_messages_new');
    if (saved) return JSON.parse(saved);

    // Initial default messages population
    const timestampShort = () => new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
    
    return [
      {
        id: 'msg_f1',
        threadId: 'group_fans',
        sender: 'صالح المري',
        senderRoleAr: 'مشجع نادي الساحل',
        senderRoleEn: 'Al Coastal Fan',
        senderAvatar: '🌊',
        text: 'السلام عليكم يا جماعة.. من يتوقع فوز الكواسر اليوم في المباراة الافتتاحية؟ الملعب رملي وراح تكون مباراة صعبة!',
        timestamp: '11:00 AM',
        status: 'read'
      },
      {
        id: 'msg_f2',
        threadId: 'group_fans',
        sender: 'أبو طلال القحطاني',
        senderRoleAr: 'محلل حواري',
        senderRoleEn: 'District Analyst',
        senderAvatar: '🏹',
        text: 'وعليكم السلام.. الكواسر فريقهم قوي وكتلتهم الدفاعية صلبة، بس الساحل عندهم سرعة بالمرتدات. أتوقعها تعادل 1-1.',
        timestamp: '11:05 AM',
        status: 'read'
      },
      {
        id: 'msg_f3',
        threadId: 'group_fans',
        sender: 'صالح الكشفي',
        senderRoleAr: 'عضو كشافة بلدي',
        senderRoleEn: 'Talent Scout',
        senderAvatar: '🔬',
        text: 'صالح المري: في انتظار انطلاق قمة الجولة القادمة بملعب الساحل الرملي! المنظمين أكدوا حضور حكام معتمدين لإدارة اللقاء.',
        timestamp: '11:15 AM',
        status: 'read'
      },
      // Referees thread
      {
        id: 'msg_r1',
        threadId: 'referee_secret',
        sender: 'حكم الراية فهد',
        senderRoleAr: 'مساعد أول',
        senderRoleEn: 'Line Assistant 1',
        senderAvatar: '🚩',
        text: 'مرحباً بالجميع. تم تجهيز الرايات والتأكد من سلامة الخطوط الترابية لملعب الكثبان اليوم لسلامة اللاعبين.',
        timestamp: '10:30 AM',
        status: 'read'
      },
      {
        id: 'msg_r2',
        threadId: 'referee_secret',
        sender: 'المشرف كابتن صلاح',
        senderRoleAr: 'مراقب معتمد',
        senderRoleEn: 'Match Commissioner',
        senderAvatar: '🏆',
        text: 'الكابتن صلاح: أرجو من جميع المشرفين تدوين الإحصائيات في الوقت الحقيقي عبر زر "المحاكاة والتحكم" لضمان نزاهة ترتيب المجموعات.',
        timestamp: '10:42 AM',
        status: 'read'
      },
      // AI Thread
      {
        id: 'msg_ai1',
        threadId: 'ai_tactician',
        sender: 'مساعد تكتيكات GOOOL',
        senderRoleAr: 'ذكاء اصطناعي',
        senderRoleEn: 'Vercel & Gemini Core',
        senderAvatar: '🤖',
        text: 'أهلاً بك في الغرفة التكتيكية الذكية! ⚽ أنا مدعوم بنموذج Google Gemini 3.5. تفضل بطرح سؤالك حول حظوظ الفرق وتشكيلات الحواري الشعبية.',
        timestamp: '09:12 AM',
        status: 'read'
      },
      // Direct operator thread
      {
        id: 'msg_do1',
        threadId: 'direct_operator',
        sender: 'أبو الغيدار فيكال',
        senderRoleAr: 'المشرف العام للاتحاد',
        senderRoleEn: 'General Commissioner',
        senderAvatar: '🛡️',
        text: 'مرحباً بك يا كابتن. هذه قناة التواصل المباشر والأمني للمشرف الرئيسي للاتحاد. يمكنك الإبلاغ عن أي نتائج غير صحيحة أو تعديل بيانات الحكام.',
        timestamp: 'Yesterday',
        status: 'read'
      }
    ];
  });

  const chatContainerRef = useRef<HTMLDivElement>(null);
  const recordTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Trigger auto scrolls on thread change or new messages
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [activeThreadId, messages]);

  // Persist messages to LocalStorage
  const saveMessages = (updated: ChatMessage[]) => {
    setMessages(updated);
    localStorage.setItem('goool_whatsapp_messages_new', JSON.stringify(updated));
  };

  // Periodic Simulated Live Banter Broadcast (High Efficiency simulation like gool.base44.app)
  useEffect(() => {
    if (!liveBanterActive) return;

    const liveBanterInterval = setInterval(() => {
      // Pick a random thread
      const randomThread: 'group_fans' | 'referee_secret' = Math.random() > 0.35 ? 'group_fans' : 'referee_secret';
      
      const potentialBanterAr = {
        group_fans: [
          { sender: 'خالد الحربي', role: 'مشجع الكواسر', text: '🔥 تسديدات الكواسر من بعيد راح تفاجئ حارس الساحل اليوم بكرة القوة بدقيقة الحسم!', avatar: '🏹' },
          { sender: 'أبو طلال القحطاني', role: 'محلل حواري', text: 'لا تنسوا يا شباب مراقبة الجناح الأيمن، الولد سريع ويخترق الدفاع بسهولة ⚡', avatar: '🎯' },
          { sender: 'منصور الرياضي', role: 'متابع لليجا', text: 'ملعب الكثبان الرملية يعتبر ميزة حقيقية للي يملك لياقة عالية 🏃‍♂️', avatar: '🐫' },
          { sender: 'العميد صالح', role: 'منسق بلدي', text: 'حسابات التصفيات معقدة.. الفوز اليوم يضمن كرت العبور للمربع الذهبي للأشقاء!', avatar: '🏆' }
        ],
        referee_secret: [
          { sender: 'الكابتن صلاح', role: 'مراقب معتمد', text: '⚠️ تنبيه لجميع المشرفين: يرجى تسجيل التبديلات بالتوقيت الفعلي.', avatar: '🏆' },
          { sender: 'حكم الراية فهد', role: 'مساعد أول', text: 'تم فحص المرميين وشبكة رصد الأهداف تعمل بكفاءة تامة 📡', avatar: '🚩' },
          { sender: 'المشرف الرئيسي', role: 'المنسق الميداني', text: 'أبو الغيدار فيكال يتابع الإحصائيات مباشرة عبر المنصة الآن.', avatar: '🛡️' }
        ]
      };

      const potentialBanterEn = {
        group_fans: [
          { sender: 'Khaled', role: 'Al-Kawasir Supporter', text: '🔥 Long range shots from Al-Kawasir will stun the keeper outstandingly!', avatar: '🏹' },
          { sender: 'Abu Talal', role: 'District Analyst', text: 'Keep an eye on their rapid winger, a pure dribbles engine! ⚡', avatar: '🎯' },
          { sender: 'Mansour', role: 'Local Veteran', text: 'Sandy Shore arena favors the fittest. Absolute energy is required! 🏃‍♂️', avatar: '🐫' },
          { sender: 'Chief Saleh', role: 'Scout Coordinator', text: 'Championship formulas are tricky, but three points secure the golden stage! 🏆', avatar: '🏆' }
        ],
        referee_secret: [
          { sender: 'Captain Salah', role: 'Commissioner', text: '⚠️ Notice: log player trades and substitutions with precise minutes.', avatar: '🏆' },
          { sender: 'Fahad Ref', role: 'RA 1', text: 'Goal line nets checked and verified. Telemetry is fully operational! 📡', avatar: '🚩' },
          { sender: 'Chief Referee', role: 'Field Lead', text: 'Real-time standings are locked and audited by the general supervisor.', avatar: '🛡️' }
        ]
      };

      const sourceList = randomThread === 'group_fans' ? (lang === 'ar' ? potentialBanterAr.group_fans : potentialBanterEn.group_fans) : (lang === 'ar' ? potentialBanterAr.referee_secret : potentialBanterEn.referee_secret);
      const selectedBanter = sourceList[Math.floor(Math.random() * sourceList.length)];

      const now = new Date();
      const timeStr = now.toLocaleTimeString(lang === 'ar' ? 'ar-EG' : 'en-US', { hour: '2-digit', minute: '2-digit' });

      const newIncomingMsg: ChatMessage = {
        id: 'live_banter_auto_' + Date.now(),
        threadId: randomThread,
        sender: selectedBanter.sender,
        senderRoleAr: lang === 'ar' ? selectedBanter.role : selectedBanter.role,
        senderRoleEn: lang === 'ar' ? selectedBanter.role : selectedBanter.role,
        senderAvatar: selectedBanter.avatar,
        text: selectedBanter.text,
        timestamp: timeStr,
        status: 'read'
      };

      setMessages(prev => {
        const updated = [...prev, newIncomingMsg];
        localStorage.setItem('goool_whatsapp_messages_new', JSON.stringify(updated));
        return updated;
      });

      // Play soft beep sound
      playSynthesizedWhistle();

      // Simulate a message badge count update for threads that are not currently active
      if (randomThread !== activeThreadId) {
        setThreads(prev => prev.map(t => t.id === randomThread ? { ...t, badgeCount: t.badgeCount + 1 } : t));
      }

    }, 28000); // Trigger live chat update every 28 seconds

    return () => clearInterval(liveBanterInterval);
  }, [liveBanterActive, activeThreadId, lang]);

  // Sound Synth via Web Audio API for simulating whistle/audio effect on voicemail play
  const playSynthesizedWhistle = () => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, audioCtx.currentTime); 
      osc.frequency.exponentialRampToValueAtTime(1400, audioCtx.currentTime + 0.15);
      osc.frequency.setValueAtTime(1400, audioCtx.currentTime + 0.15);
      osc.frequency.exponentialRampToValueAtTime(800, audioCtx.currentTime + 0.3);
      
      gain.gain.setValueAtTime(0, audioCtx.currentTime);
      gain.gain.linearRampToValueAtTime(0.5, audioCtx.currentTime + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
      
      osc.start(audioCtx.currentTime);
      osc.stop(audioCtx.currentTime + 0.35);
    } catch (e) {
      console.warn('Web Audio not supported or failed to play beep style', e);
    }
  };

  // Text-To-Speech (القراءة الصوتية) with cancel and status updates
  const handleToggleSpeak = (textId: string, text: string) => {
    if (!('speechSynthesis' in window)) {
      showToast(
        lang === 'ar' 
          ? '❌ ميزة القراءة الصوتية للنصوص غير مدعومة في متصفحك الحالي.' 
          : '❌ TTS is not supported in this browser.',
        'error'
      );
      return;
    }

    if (currentSpeechId === textId) {
      window.speechSynthesis.cancel();
      setCurrentSpeechId(null);
      showToast(lang === 'ar' ? '🔇 تم إيقاف القراءة الصوتية.' : '🔇 Text playback stopped.', 'info');
    } else {
      window.speechSynthesis.cancel();
      
      // Remove usernames and prefixes for beautiful clean listening
      const cleanString = text
        .replace(/^[a-zA-Z\u0600-\u06FF]+(\s[a-zA-Z\u0600-\u06FF]+)?:\s*/, '') // Remove Saleh:
        .trim();

      const utterance = new SpeechSynthesisUtterance(cleanString);
      const isArabic = /[\u0600-\u06FF]/.test(cleanString);
      utterance.lang = isArabic ? 'ar-SA' : 'en-US';
      utterance.rate = 1.05;

      // Filter and set voice if available
      const voices = window.speechSynthesis.getVoices();
      const matchedVoice = voices.find(v => isArabic ? v.lang.startsWith('ar') : v.lang.startsWith('en'));
      if (matchedVoice) {
        utterance.voice = matchedVoice;
      }

      utterance.onend = () => setCurrentSpeechId(null);
      utterance.onerror = () => setCurrentSpeechId(null);

      setCurrentSpeechId(textId);
      window.speechSynthesis.speak(utterance);
      showToast(
        lang === 'ar' 
          ? '📣 جاري القراءة الصوتية للنص بوضوح...' 
          : '📣 Reading message out loud...',
        'success'
      );
    }
  };

  // Instant multi-language translation (Arabic-English parity simulation)
  const handleTranslateMessage = (msgId: string, text: string) => {
    if (translatedMessages[msgId]) {
      setTranslatedMessages(prev => {
        const copy = { ...prev };
        delete copy[msgId];
        return copy;
      });
      return;
    }

    const isArabic = /[\u0600-\u06FF]/.test(text);
    let translation = '';
    
    if (isArabic) {
      if (text.includes('بووووووول') || text.includes('هدف') || text.includes('جووو')) {
        translation = '💫 Absolute legendary GOOOL! ⚽🔥';
      } else if (text.includes('توقعات') || text.includes('تنبؤ')) {
        translation = '🔮 AI Prediction: The technical charts indicate intense midfield pressure and high-consequence scoring chances!';
      } else if (text.includes('الكواسر')) {
        translation = '🛡️ Al-Kawasir hold excellent compact defensive blocks and tactical control.';
      } else if (text.includes('الساحل')) {
        translation = '🌊 Al-Coastal team uses rapid counter-attacking patterns to exploit spaces.';
      } else if (text.includes('الملاعب الرملية') || text.includes('ملعب رملي')) {
        translation = '🏝️ Sandy pitches heavily tax stamina and increase long-ball probability by 35%.';
      } else {
        translation = '✨ [GOOOL Translation] Matches are highly competitive today. The organizers are locked in!';
      }
    } else {
      if (text.includes('goal') || text.includes('Goal')) {
        translation = '⚽ هدف أسطوري ومهارة حاسمة في منتهى الروعة والإشراق!';
      } else if (text.includes('predict') || text.includes('Prediction')) {
        translation = '🔮 تنبؤ الكشاف الذكي: تشير الخوارزمية الفنية لنشاط هجومي كثيف بالعمق الرملي.';
      } else if (text.includes('sandbox') || text.includes('sand')) {
        translation = '🏝️ الملاعب الترابية والشعبية تزيد صعوبة الجري والتحضير الفني القصير السريع.';
      } else {
        translation = '✨ [ترجمة جول الفورية] المستوى الفني متقارب جداً مع ترقب جماهيري كبير من أبو الغيدار!';
      }
    }

    setTranslatedMessages(prev => ({
      ...prev,
      [msgId]: translation
    }));
    showToast(lang === 'ar' ? '✅ تم ترجمة الرسالة فورياً بنجاح!' : '✅ Inline translation applied!', 'success');
  };

  // Start voice recording simulation
  const startRecording = () => {
    setIsRecording(true);
    setRecordDuration(0);
    recordTimerRef.current = setInterval(() => {
      setRecordDuration(prev => prev + 1);
    }, 1000);
    showToast(lang === 'ar' ? '🎙️ بدأ تسجيل الرسالة الصوتية...' : '🎙️ Microphone recording started...', 'info');
  };

  // Stop and append voice recording memo
  const stopRecordingAndSend = () => {
    if (recordTimerRef.current) {
      clearInterval(recordTimerRef.current);
    }
    setIsRecording(false);
    
    const minutes = Math.floor(recordDuration / 60);
    const seconds = recordDuration % 60;
    const durationStr = `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;

    // Generate arbitrary wave heights for visualization
    const wavePattern = Array.from({ length: 15 }, () => Math.floor(Math.random() * 24) + 6);

    const now = new Date();
    const timeStr = now.toLocaleTimeString(lang === 'ar' ? 'ar-EG' : 'en-US', { hour: '2-digit', minute: '2-digit' });

    const voiceMsg: ChatMessage = {
      id: 'voice_' + Date.now(),
      threadId: activeThreadId,
      sender: 'user',
      text: lang === 'ar' ? '🎤 رسالة صوتية مرسلة' : '🎤 Voice Message',
      timestamp: timeStr,
      status: 'sent',
      isAudio: true,
      audioDuration: durationStr,
      audioWave: wavePattern
    };

    const updated = [...messages, voiceMsg];
    saveMessages(updated);
    
    showToast(lang === 'ar' ? '✅ تم إرسال رسالتك الصوتية بنجاح!' : '✅ Voice message dispatched!', 'success');
    
    // Simulate chat response after user voice note
    triggerSimulatedResponse(activeThreadId, 'رسالة مسجلة بصوت المشرف الصوتي');
  };

  // Simulated real-time responses based on thread
  const triggerSimulatedResponse = (thread: ChatThread['id'], userPrompt?: string) => {
    if (thread === 'ai_tactician') {
      setIsAILoading(true);
      
      // Simulate/call actual AI server integration
      setTimeout(async () => {
        let replyText = '';
        try {
          // Attempt to call server prompt endpoint
          const contextSummary = `Matches: ${matches.length}, Teams: ${teams.length}, Active Supervisor: ${activeSupervisor}`;
          const response = await fetch('/api/ai/chat', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({
              message: userPrompt || 'مواصفات فريق الساحل في ملعب رملي',
              context: { summary: contextSummary }
            })
          });
          if (response.ok) {
            const data = await response.json();
            replyText = data.reply;
          } else {
            throw new Error('API down');
          }
        } catch(e) {
          // Premium rich backup tactics text
          replyText = lang === 'ar' 
            ? `تظهر المؤشرات أن الملاعب الرملية تزيد من أهمية الكرات العالية بنسبة ٣٥٪. ينصح باستعمال تشكيل ٤-٤-٢ كلاسيكي لتدعيم الاستحواذ الميداني. الكواسر لديهم ميزة بدنية بينما الساحل يتميزون بالنقلات القصيرة والسريعة.`
            : `Tactical summary: Sandy pitches inflate high-ball value by 35%. A classical 4-4-2 alignment is highly recommended to bridge gaps. Al-Kawasir hold physical leverage, while Coastal rely on rapid short-passing vectors.`;
        }

        const now = new Date();
        const timeStr = now.toLocaleTimeString(lang === 'ar' ? 'ar-EG' : 'en-US', { hour: '2-digit', minute: '2-digit' });

        const aiReply: ChatMessage = {
          id: 'ai_reply_' + Date.now(),
          threadId: 'ai_tactician',
          sender: 'محلل GOOOL الذكي',
          senderRoleAr: 'مستشار الخوارزمية الفنية',
          senderRoleEn: 'Gemini Tactical Agent',
          senderAvatar: '🤖',
          text: replyText,
          timestamp: timeStr,
          status: 'read'
        };

        setMessages(prev => {
          const updated = [...prev, aiReply];
          localStorage.setItem('goool_whatsapp_messages_new', JSON.stringify(updated));
          return updated;
        });
        setIsAILoading(false);
        showToast(lang === 'ar' ? '💬 استقبلت لوحتك رداً تكتيكياً ذكياً!' : '💬 Received intelligence update!');
      }, 1800);

    } else if (thread === 'group_fans') {
      // General group banter generator
      setTimeout(() => {
        const fanRepliesAr = [
          'ياسين العمري: كلامك مضبوط يا أبو طلال، تكتيك المرتدات السريعة راح يعذب الكواسر بس لازم اللاعبين ما يجهدون بالركض على الرمل!',
          'منصور الرياضي: لا تنسوا الحضور الجماهيري! جمهور السواحل جابوا معهم طبول ضخمة وراح يهزون المدرجات الشعبية بكرة!',
          'أبو يزن الشهري: يا منظم البطولة، هل تم فحص كشافات الإنارة؟ المباريات المسائية تحتاج إضاءة ممتازة عشان الرؤية والتغطية لايف.',
          'العميد صالح: الساحل بيفوز بفضل الهداف اليماني صبري، مهاراته تتكيف مع أي أرضية ومطالبين بمراقبته بدقة!'
        ];
        const fanRepliesEn = [
          'Yasin: Totally accurate, counter-attacks will stress Al-Kawasir but they must conserve energy on deep sand!',
          'Mansour Sports: Do not forget the drums! Coastal villagers brought ultra-loud percussion gear and will rock the sands!',
          'Abu Yazan: Commissioner, are the focus spot lights fully charged? Twilight games demand high-lumen density.',
          'Chief Saleh: Coastal wins! Sabri our forward dominates any turf, special marking is required!'
        ];

        const randomReply = lang === 'ar' 
          ? fanRepliesAr[Math.floor(Math.random() * fanRepliesAr.length)]
          : fanRepliesEn[Math.floor(Math.random() * fanRepliesEn.length)];

        // Parse author name
        const parts = randomReply.split(': ');
        const author = parts[0];
        const textStr = parts[1] || parts[0];

        const now = new Date();
        const timeStr = now.toLocaleTimeString(lang === 'ar' ? 'ar-EG' : 'en-US', { hour: '2-digit', minute: '2-digit' });

        const newFanMessage: ChatMessage = {
          id: 'fan_banter_' + Date.now(),
          threadId: 'group_fans',
          sender: author,
          senderRoleAr: 'متابع متعصب للبطولة',
          senderRoleEn: 'District Enthusiast',
          senderAvatar: '🧢',
          text: textStr,
          timestamp: timeStr,
          status: 'read'
        };

        setMessages(prev => {
          const updated = [...prev, newFanMessage];
          localStorage.setItem('goool_whatsapp_messages_new', JSON.stringify(updated));
          return updated;
        });
      }, 2500);

    } else if (thread === 'referee_secret') {
      setTimeout(() => {
        const refRepliesAr = [
          'الكابتن صالح: شكراً فهد. تم تعيين الحكام المساعدين وسيكون هناك نقاط شرب ماء بالدقيقة ٣٠ من الشوطين لارتفاع درجات الحرارة.',
          'أبو الغيدار: مسألة البطاقات الصفراء سيتم تسجيلها وتحديثها فوراً على السيرفر لتنعكس في لوحة ترتيب الكشافة.',
          'الحكم محمد الشميري: الالتزام بالوقت القانوني حاسم! ربع ساعة كحد أقصى للتأخر وسنسحب ترخيص الفريق المنسحب.'
        ];
        const refRepliesEn = [
          'Captain Salah: Great job, Fahd. Standard hydration breaks are booked at MD-30 due to local temperature index.',
          'Abu Al-Ghaidar: All yellow cards will sync directly with the server so player listings stay pristine.',
          'Referee Shmeiry: Timing is crucial! Max fifteen minutes delay before we issue absolute default forfeits.'
        ];

        const randomReply = lang === 'ar' 
          ? refRepliesAr[Math.floor(Math.random() * refRepliesAr.length)]
          : refRepliesEn[Math.floor(Math.random() * refRepliesEn.length)];

        const parts = randomReply.split(': ');
        const author = parts[0];
        const textStr = parts[1] || parts[0];

        const now = new Date();
        const timeStr = now.toLocaleTimeString(lang === 'ar' ? 'ar-EG' : 'en-US', { hour: '2-digit', minute: '2-digit' });

        const newRefMessage: ChatMessage = {
          id: 'ref_reply_' + Date.now(),
          threadId: 'referee_secret',
          sender: author,
          senderRoleAr: 'لجنة الحكام والنزاهة',
          senderRoleEn: 'Board Referee Unit',
          senderAvatar: '🛡️',
          text: textStr,
          timestamp: timeStr,
          status: 'read'
        };

        setMessages(prev => {
          const updated = [...prev, newRefMessage];
          localStorage.setItem('goool_whatsapp_messages_new', JSON.stringify(updated));
          return updated;
        });
      }, 2200);

    } else if (thread === 'direct_operator') {
      setTimeout(() => {
        const now = new Date();
        const timeStr = now.toLocaleTimeString(lang === 'ar' ? 'ar-EG' : 'en-US', { hour: '2-digit', minute: '2-digit' });

        const opMessage: ChatMessage = {
          id: 'op_reply_' + Date.now(),
          threadId: 'direct_operator',
          sender: 'أبو الغيدار فيكال',
          senderRoleAr: 'المشرف العام للاتحاد (نشط)',
          senderRoleEn: 'Chief Referee (Online)',
          senderAvatar: '🛡️',
          text: lang === 'ar'
            ? 'تصلني اقتراحاتك بالكامل. قمنا بترقية بروتوكولات الأمان بالملعب المخطط له لدعم التوثيق والمشرفين وحكام النظام المعتمدين بالكامل.'
            : 'Receiving all your entries with high precision. We have upgraded match logs to support total supervisor accountability.',
          timestamp: timeStr,
          status: 'read'
        };

        setMessages(prev => {
          const updated = [...prev, opMessage];
          localStorage.setItem('goool_whatsapp_messages_new', JSON.stringify(updated));
          return updated;
        });
      }, 2000);
    }
  };

  const handleSynthesizeBulletin = (type: 'lineup' | 'standings' | 'summary') => {
    setBotSelectedTemplate(type);
    let bullet = '';
    
    if (type === 'lineup') {
      bullet = `🏆 *اللجنة المنظمة لبطولات مهد الذهب الرياضية* 🏆\n🔥 *تصريح اعتماد تشكيلة اللقاء الرسمية للاعبين* 🔥\n\n🏟️ *المباراة الكبرى:* نادي الكواسر 🆚 نادي الساحل الرياضي\n📅 *الموعد:* اليوم الأحد بعد صلاة العشاء مباشرة\n📍 *الملعب:* ملعب مهد الذهب البلدي الأول (الرملي)\n\n🛡️ *قائمة تشكيلة الكواسر (الأساسية):*\n🧤 [1] سالم الحربي (حارس مرمى)\n⛰️ [4] فهد الدوسري (قلب دفاع)\n⛰️ [5] ماجد الخالدي (ظهير أيمن)\n⚡ [8] طلال الرويلي (وسط دفاعي)\n🎯 [10] غيدار المقاشي (صانع لعب - خطير 🔥)\n👟 [11] فيكال العتيبي (رأس حربة هداف)\n\n🗣️ *المدير الفني:* الكابتن الكدري\n⚠️ _ملاحظة هامة للجماهير: يرجى التقيد بالمدرج المخصص وتجنب إحداث أي شغب لضمان سلامة الروح الكروية._`;
    } else if (type === 'standings') {
      bullet = `📊 *جدول ترتيب بطولة الصداقة الودية لأحياء المهد* 📊\n📍 _المجسم الرياضي المعتمد رسمياً بعد الجولة الثالثة_\n\n1️⃣ *نادي الكواسر*  |  نقاط: 9 | فوز: 3 | له: 8 | عليه: 2 (مؤهل) 👑\n2️⃣ *شباب الساحل* |  نقاط: 6 | فوز: 2 | له: 5 | عليه: 4\n3️⃣ *صقور الحرة*  |  نقاط: 3 | فوز: 1 | له: 3 | عليه: 5\n4️⃣ *نجوم الذهب* |  نقاط: 0 | فوز: 0 | له: 1 | عليه: 6\n\n🔥 *المباراة القادمة:* الكواسر ضد شباب الساحل لتحديد المتصدر النهائي للمجموعات.\n📊 _تحديث تلقائي فوري مصدق ومبثوث من غوول الرادار الرياضي_`;
    } else {
      bullet = `⚽ *ملخص ونشرة أهداف اللقاء الفورية - عاجل* ⚽\n🏆 *كأس سوبر مهد الذهب للشباب المحترفين* \n\n⏱️ *نهاية اللقاء بصافرة الحكم الدولي الساهلي!*\n[ نادي الكواسر 3 - 2 نادي شباب الساحل ]\n\n⚽ *مسجلي الأهداف للأبطال:*\n- الدقيقة 12': غيدار المقاشي (ركلة حرة مباشرة خرافية في زاوية المقص 🎯)\n- الدقيقة 43': فيكال العتيبي (تسديدة أرضية زاحفة على يمين الحارس ⚡)\n- الدقيقة 89': طلال الرويلي (رأسية قاتلة بعد ركنية متقنة 🔥)\n\n🥇 *رجل المباراة:* صانع الألعاب الكابتن غيدار المقاشي.\n📸 _التفاصيل الإحصائية والصور الكاملة متاحة فورياً عبر تطبيق غوول الرسمي!_`;
    }
    
    setBotSynthesizedText(bullet);
  };

  const handleTriggerBotBroadcast = () => {
    if (!botSynthesizedText) return;
    setIsBotBroadcasting(true);
    setBotBroadcastProgress([]);
    
    const steps = [
      lang === 'ar' ? '🔍 جاري تفحص وتوثيق معايير النشرة مع سرفرات غوول الرياضية...' : '🔍 Validating formatting standards...',
      lang === 'ar' ? '🔗 جاري الاتصال بخادم البث لتحديد المجموعات النشطة مهد الذهب (12 مجموعة عائلية وشعبية)...' : '🔗 Targeting 12 active fan groups...',
      lang === 'ar' ? '📡 تم ربط مجموعة [رابطة الكواسر الرسمية 🦅] وجاري إرسال النشرة الكروية الآن...' : '📡 Broadcasting to Al-Kawasir Official Fan Lounge...',
      lang === 'ar' ? '📡 تم ربط مجموعة [تجمع شباب مهد الذهب الرياضي ⭐] وإيداع جدول اللقاء بنجاح...' : '📡 Broadcast dispatched successfully to Al-Mahad Youth League...',
      lang === 'ar' ? '📡 جاري بث النشرة إلى مجموعة [حكام الحواري ومراقبي الخطوط البلديين 🚩]...' : '📡 Dispatched to Neighborhood Referees & Observers Room...',
      lang === 'ar' ? '✅ اكتمل البث كلياً لكافة الـ 12 المجموعات! المجموع الإجمالي لاستلام الرسالة: 421 مشجع نشط.' : '✅ Multicast completed successfully to all 421 active supporters!'
    ];

    steps.forEach((step, idx) => {
      setTimeout(() => {
        setBotBroadcastProgress(prev => [...prev, step]);
        if (idx === steps.length - 1) {
          setIsBotBroadcasting(false);
          const newMsg: ChatMessage = {
            id: 'bot_msg_' + Date.now(),
            threadId: activeThreadId,
            sender: lang === 'ar' ? 'روبوت غوول الرياضي للبث 🤖' : 'Goool Syndicate Bot 🤖',
            senderRoleAr: 'حساب خادم اللجنة التلقائي',
            senderRoleEn: 'Automated Broadcast Server',
            senderAvatar: '🤖',
            text: botSynthesizedText,
            timestamp: new Date().toLocaleTimeString(lang === 'ar' ? 'ar-EG' : 'en-US', { hour: '2-digit', minute: '2-digit' }),
            status: 'read'
          };
          setMessages(prev => {
            const updated = [...prev, newMsg];
            localStorage.setItem('goool_whatsapp_messages_new', JSON.stringify(updated));
            return updated;
          });
          showToast(lang === 'ar' ? '🚀 تم بث وتعميم النشرة بنجاح لكافة المجموعات وجاري حصد ردود الأفعال!' : '🚀 Bulletin multicast deployed to all groups!', 'success');
        }
      }, (idx + 1) * 800);
    });
  };

  // Dispatch outgoing text messages
  const handleSendMessage = (textToSend?: string) => {
    const rawText = textToSend || messageInput;
    if (!rawText.trim()) return;

    const now = new Date();
    const timeStr = now.toLocaleTimeString(lang === 'ar' ? 'ar-EG' : 'en-US', { hour: '2-digit', minute: '2-digit' });
    
    const userMsg: ChatMessage = {
      id: 'msg_user_' + Date.now(),
      threadId: activeThreadId,
      sender: 'user',
      text: rawText,
      timestamp: timeStr,
      status: 'sent'
    };

    const updated = [...messages, userMsg];
    saveMessages(updated);
    if (!textToSend) setMessageInput('');

    // Simulate instant status progression ticks (Sent -> Delivered -> Read)
    setTimeout(() => {
      setMessages(prev => prev.map(m => m.id === userMsg.id ? { ...m, status: 'delivered' as const } : m));
      setTimeout(() => {
        setMessages(prev => prev.map(m => m.id === userMsg.id ? { ...m, status: 'read' as const } : m));
        // Beep sound on read trigger simulation
        playSynthesizedWhistle();
      }, 1000);
    }, 800);

    // Trigger simulated replies
    triggerSimulatedResponse(activeThreadId, rawText);
  };

  // Render attachment simulation
  const handleAttachElement = (type: 'image' | 'file', name: string, url: string) => {
    const now = new Date();
    const timeStr = now.toLocaleTimeString(lang === 'ar' ? 'ar-EG' : 'en-US', { hour: '2-digit', minute: '2-digit' });
    
    const attachMsg: ChatMessage = {
      id: 'attach_' + Date.now(),
      threadId: activeThreadId,
      sender: 'user',
      text: lang === 'ar' ? `📎 مرفق: ${name}` : `📎 Attached: ${name}`,
      timestamp: timeStr,
      status: 'sent',
      attachmentUrl: url,
      attachmentType: type,
      attachmentName: name
    };

    saveMessages([...messages, attachMsg]);
    setShowAttachments(false);
    showToast(lang === 'ar' ? '📂 تم إرفاق الملف وإرساله للغرفة!' : '📂 Document attached and sent!', 'success');
  };

  // HTML5 Auto-resizing Image File uploader
  const handleImageFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast(lang === 'ar' ? '❌ خطأ: الرجاء اختيار ملف من نوع صورة فقط.' : '❌ Error: Only image files are allowed.', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        // Create an HTML5 canvas to dynamically resize and compress the image automatically
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 640;
        const MAX_HEIGHT = 640;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width *= MAX_HEIGHT / height;
            height = MAX_HEIGHT;
          }
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (ctx) {
          // Draw image to canvas to scale it cleanly (Auto-editing dimensions)
          ctx.drawImage(img, 0, 0, width, height);
          
          // Downsample and compress to high-quality JPEG
          const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.82);
          
          // Append natively to chat room
          handleAttachElement('image', file.name, compressedDataUrl);
          showToast(
            lang === 'ar' 
              ? '⚡ تم تعديل وضبط أبعاد الصورة ومعالجتها تلقائياً بنجاح!' 
              : '⚡ Picture resized and adapted to chat dimensions beautifully!', 
            'success'
          );
        }
      };
      img.src = event.target?.result as string;
    };
    reader.onerror = () => {
      showToast(lang === 'ar' ? '❌ فشل قراءة الملف.' : '❌ Failed to read file.', 'error');
    };
    reader.readAsDataURL(file);
  };

  // Manual Refresh/Reload console handler
  const handleRefreshChat = () => {
    playSynthesizedWhistle();
    // Simulate updating badge counts and re-syncing
    setThreads(prev => prev.map(t => ({ ...t, badgeCount: 0 })));
    showToast(
      lang === 'ar' 
        ? '🔄 تم تحديث منصة الدردشة الشعبية ومزامنة أحداث لجان الأحياء بنجاح!' 
        : '🔄 Chat console refreshed and local districts data synchronized!', 
      'success'
    );
  };

  const filteredThreads = threads.filter(t => {
    const term = searchQuery.toLowerCase();
    const nameStr = lang === 'ar' ? t.nameAr : t.nameEn;
    const msgStr = lang === 'ar' ? t.lastMessageAr : t.lastMessageEn;
    return nameStr.toLowerCase().includes(term) || msgStr.toLowerCase().includes(term);
  });

  const activeThread = threads.find(t => t.id === activeThreadId) || threads[0];
  const activeChatMessages = messages.filter(m => {
    const matchesThread = m.threadId === activeThreadId;
    if (!matchesThread) return false;
    if (!innerMessageSearch.trim()) return true;
    return m.text.toLowerCase().includes(innerMessageSearch.toLowerCase()) || m.sender.toLowerCase().includes(innerMessageSearch.toLowerCase());
  });

  const wallpaperBgClass = 
    wallpaper === 'charcoal' ? 'bg-[#0a0a10]' : 
    wallpaper === 'indigo' ? 'bg-[#05061b]' : 
    wallpaper === 'amber' ? 'bg-[#120a04]' : 'bg-[#040c07]';

  const wallpaperRadialStyle = {
    backgroundImage: `radial-gradient(${
      wallpaper === 'charcoal' ? '#475569' : 
      wallpaper === 'indigo' ? '#4f46e5' : 
      wallpaper === 'amber' ? '#b45309' : '#10b981'
    } 1.2px, transparent 1.2px)`,
    backgroundSize: '16px 16px'
  };

  return (
    <div className="bg-[#050b07] border border-emerald-900/40 rounded-3xl overflow-hidden shadow-2xl h-[78vh] flex flex-col md:flex-row text-right font-sans" id="whatsapp-ambient-frame">
      
      {/* LEFT SIDEBAR: Threads list */}
      <div className="w-full md:w-80 border-l border-emerald-950/70 bg-[#020503]/90 flex flex-col shrink-0 h-1/2 md:h-full">
        
        {/* Sidebar Header */}
        <div className="p-4 bg-[#075E54] text-white flex items-center justify-between flex-row-reverse shadow-md shrink-0">
          <div className="flex items-center gap-2 flex-row-reverse">
            <span className="text-xl">💬</span>
            <div>
              <h2 className="text-xs font-black tracking-wider uppercase font-sans">
                {lang === 'ar' ? 'دردشة الجماهير والحكام' : 'League Live Chat'}
              </h2>
              <p className="text-[9px] text-emerald-100 font-mono">
                {lang === 'ar' ? 'بروتوكول واتساب المحمي بقفل أمني' : 'Secure District Protocol'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 font-sans">
            {onGoBackHome && (
              <button 
                onClick={onGoBackHome}
                className="p-1.5 bg-emerald-900/40 text-emerald-200 hover:text-white rounded-lg text-xs font-black flex items-center gap-1 cursor-pointer transition-all shrink-0"
              >
                <ArrowRight size={13} className={lang === 'ar' ? '' : 'rotate-180'} />
                <span>{lang === 'ar' ? 'رجوع' : 'Back'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Search threads */}
        <div className="p-3 bg-slate-950/40 border-b border-emerald-950/55 shrink-0">
          <div className="relative flex items-center">
            <input
              type="text"
              placeholder={lang === 'ar' ? 'بحث عن محادثة أو كلمة...' : 'Search chats...'}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#030604] border border-emerald-950 rounded-xl py-1.5 pl-3 pr-8 text-xs text-slate-200 text-right font-medium outline-none focus:border-emerald-500/50"
            />
            <Search size={12} className="absolute right-2.5 text-slate-500" />
          </div>
        </div>

        {/* Threads list scrollable container */}
        <div className="flex-1 overflow-y-auto divide-y divide-emerald-950/25">
          {filteredThreads.map(th => {
            const isActive = activeThreadId === th.id;
            const displayName = lang === 'ar' ? th.nameAr : th.nameEn;
            
            // Get last message in this thread locally
            const threadMsgs = messages.filter(x => x.threadId === th.id);
            const newestMsg = threadMsgs[threadMsgs.length - 1];
            const msgToRender = newestMsg 
              ? `${newestMsg.sender === 'user' ? (lang === 'ar' ? 'أنت' : 'You') : newestMsg.sender}: ${newestMsg.text}`
              : (lang === 'ar' ? th.lastMessageAr : th.lastMessageEn);

            return (
              <div
                key={th.id}
                onClick={() => {
                  setActiveThreadId(th.id);
                  // Dismiss badge simulation
                  setThreads(prev => prev.map(t => t.id === th.id ? { ...t, badgeCount: 0 } : t));
                }}
                className={`p-3.5 flex items-start gap-3 cursor-pointer transition-all flex-row-reverse select-none ${isActive ? 'bg-[#0b170f]/70 border-r-4 border-emerald-500' : 'hover:bg-emerald-950/15'}`}
              >
                {/* Avatar with status green indicator */}
                <div className="relative shrink-0">
                  <div className="w-10 h-10 rounded-full bg-emerald-950/80 border border-emerald-500/20 text-lg flex items-center justify-center">
                    {th.avatar}
                  </div>
                  <span className="absolute bottom-0 left-0 w-2.5 h-2.5 bg-emerald-500 border border-[#020503] rounded-full animate-pulse" />
                </div>

                <div className="flex-1 min-w-0 text-right">
                  <div className="flex items-center justify-between flex-row-reverse text-xs mb-0.5">
                    <h3 className="font-bold text-slate-200 truncate pr-1">
                      {displayName}
                    </h3>
                    <span className="text-[9px] text-slate-500 shrink-0 font-mono">
                      {th.time}
                    </span>
                  </div>
                  
                  <p className="text-[10px] text-slate-400 truncate leading-snug">
                    {msgToRender}
                  </p>

                  <div className="flex items-center justify-between mt-1 flex-row-reverse">
                    <span className="text-[8.5px] font-mono text-emerald-500 bg-emerald-500/10 px-1 py-0.2 rounded">
                      {th.roleAr ? (lang === 'ar' ? th.roleAr : th.roleEn) : th.isGroup ? (lang === 'ar' ? 'مجموعة نقاش' : 'Championship') : (lang === 'ar' ? 'خاص مأمن' : 'Encrypted')}
                    </span>
                    {th.badgeCount > 0 && (
                      <span className="bg-emerald-500 text-slate-950 text-[9px] font-black w-4.5 h-4.5 rounded-full flex items-center justify-center shrink-0">
                        {th.badgeCount}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
          {filteredThreads.length === 0 && (
            <p className="text-[11px] text-slate-500 text-center py-6">{lang === 'ar' ? 'لا توجد غرف مطابقة لبحثك' : 'No chats found'}</p>
          )}
        </div>

        {/* Global Supervisor details */}
        <div className="p-3 bg-[#030604] border-t border-emerald-950/60 hidden md:block text-right shrink-0">
          <p className="text-[9px] text-slate-400 leading-normal font-sans">
            👤 {lang === 'ar' ? 'التحويل الأمني النشط:' : 'Security Context:'} <strong className="text-emerald-400 font-mono">{activeSupervisor}</strong>
            <br />
            🌍 IP: <span className="text-amber-500 font-mono">{getIPForEmail(activeSupervisor)}</span>
          </p>
        </div>

      </div>

      {/* RIGHT CHAT AREA */}
      <div className={`flex-1 ${wallpaperBgClass} flex flex-col relative h-1/2 md:h-full overflow-hidden transition-all duration-300`}>
        
        {/* WhatsApp Chat Wallpaper background overlay */}
        <div 
          style={wallpaperRadialStyle} 
          className="absolute inset-0 opacity-[0.05] pointer-events-none z-0" 
        />

        {/* Chat Window Header */}
        <div className="p-3.5 bg-[#075E54] text-white flex items-center justify-between flex-row-reverse shadow-md z-15 shrink-0">
          <div className="flex items-center gap-3 flex-row-reverse">
            <div className="w-10 h-10 rounded-full bg-emerald-900 border border-emerald-400/20 text-xl flex items-center justify-center">
              {activeThread.avatar}
            </div>
            
            <div className="text-right">
              <h3 className="text-xs font-black tracking-wide">
                {lang === 'ar' ? activeThread.nameAr : activeThread.nameEn}
              </h3>
              <p className="text-[9.5px] text-emerald-100 flex items-center gap-1.5 flex-row-reverse font-sans">
                <span className="w-1.5 h-1.5 bg-emerald-300 rounded-full animate-ping" />
                <span>
                  {isAILoading 
                    ? (lang === 'ar' ? 'جاري التحليل والكتابة...' : 'Writing tactical analysis...')
                    : (lang === 'ar' ? 'نشط الآن وثنائي التشفير' : 'Online • End-to-End Encrypted')}
                </span>
                {activeThread.id === 'ai_tactician' && (
                  <span className="bg-amber-400 text-black text-[8px] font-black px-1 rounded">GEMINI</span>
                )}
              </p>
            </div>
          </div>

          {/* Quick Info & search inside thread */}
          <div className="flex items-center gap-2">
            <div className="relative hidden lg:flex items-center">
              <input
                type="text"
                placeholder={lang === 'ar' ? 'بحث في الرسائل...' : 'Search messages...'}
                value={innerMessageSearch}
                onChange={(e) => setInnerMessageSearch(e.target.value)}
                className="bg-emerald-900/40 border border-emerald-900/60 rounded-lg px-2.5 py-1 text-[10.5px] text-emerald-100 outline-none text-right font-medium focus:border-emerald-300/40 w-36"
              />
              {innerMessageSearch && (
                <button onClick={() => setInnerMessageSearch('')} className="absolute left-1.5 text-emerald-300 hover:text-white">
                  <X size={10} />
                </button>
              )}
            </div>

            <button 
              onClick={() => {
                const tel = activeThread.id === 'direct_operator' ? '+966500000000' : '911';
                showToast(lang === 'ar' ? `📞 جاري محاكاة اتصال مشفر وآمن بـ البوابة...` : `📞 Placing end-to-end encrypted call...`, 'info');
                playSynthesizedWhistle();
              }}
              className="p-1.5 hover:bg-emerald-900/40 rounded-lg text-emerald-100 cursor-pointer"
              title={lang === 'ar' ? 'اتصال صوتي ومحمي' : 'Voice Call'}
            >
              <Phone size={14} />
            </button>
            
            <button 
              onClick={() => {
                showToast(lang === 'ar' ? `📹 جارٍ تشغيل كاميرات النقل لايف لمشرف الملعب...` : `📹 Tuning into live sideline camera...`, 'success');
              }}
              className="p-1.5 hover:bg-emerald-900/40 rounded-lg text-emerald-100 cursor-pointer"
              title={lang === 'ar' ? 'اتصال مرئي' : 'Sideline Video'}
            >
              <Video size={14} />
            </button>
          </div>
        </div>

        {/* Dynamic Workspace Control Strip (Improves efficiency and customizability) */}
        <div className="bg-slate-950/95 border-[#10b981]/20 border-b px-4 py-2 flex flex-wrap items-center justify-between gap-y-2 gap-x-4 text-right z-15 relative text-[10.5px] shadow-md">
          {/* Custom Username Input */}
          <div className="flex items-center gap-1.5 flex-row-reverse border-l border-emerald-900/10 pl-3">
            <span className="text-slate-400 font-sans font-bold">{lang === 'ar' ? '👤 اسم المستخدم:' : '👤 Username:'}</span>
            <input
              type="text"
              value={customUsername}
              onChange={(e) => {
                const val = e.target.value;
                setCustomUsername(val);
                localStorage.setItem('goool_custom_chat_username', val);
              }}
              className="bg-slate-900 border border-emerald-900/40 rounded px-2 py-0.5 text-[11px] text-white text-center font-bold font-sans focus:border-emerald-500 w-28 placeholder-slate-600 outline-none hover:bg-slate-850 focus:bg-black transition-all"
              placeholder={lang === 'ar' ? 'اكتب اسمك هنا' : 'Your Name'}
              title={lang === 'ar' ? 'تعديل اسمك في غرف الدردشة' : 'Edit your profile name'}
            />
          </div>

          {/* Chat Font Size Select */}
          <div className="flex items-center gap-1 flex-row-reverse">
            <span className="text-slate-400 font-sans font-bold">{lang === 'ar' ? '⚙️ حجم الخط:' : '⚙️ Font size:'}</span>
            <div className="flex items-center gap-1">
              {(['sm', 'base', 'lg', 'xl'] as const).map((sz) => (
                <button
                  key={sz}
                  onClick={() => {
                    setChatFontSize(sz);
                    localStorage.setItem('goool_chat_fontsize', sz);
                    showToast(lang === 'ar' ? '⚙️ تم تطبيق حجم الخط المحدد!' : '⚙️ Chat font size applied!', 'success');
                  }}
                  className={`px-1.5 py-0.5 rounded text-[9.5px] font-black tracking-tighter transition-all cursor-pointer ${
                    chatFontSize === sz 
                      ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow' 
                      : 'bg-slate-900/80 text-slate-400 hover:text-white border border-[#ffffff11]'
                  }`}
                >
                  {sz === 'sm' ? (lang === 'ar' ? 'صغير' : 'SM') :
                   sz === 'base' ? (lang === 'ar' ? 'وسط' : 'MD') :
                   sz === 'lg' ? (lang === 'ar' ? 'كبير' : 'LG') : (lang === 'ar' ? 'ضخم' : 'XL')}
                </button>
              ))}
            </div>
          </div>

          {/* Quick Real Image Upload option */}
          <div className="flex items-center gap-1 flex-row-reverse">
            <button
              onClick={() => {
                const fileInput = document.getElementById('whatsapp-instant-image-uploader');
                if (fileInput) fileInput.click();
              }}
              className="px-2 py-0.5 rounded bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/20 font-bold transition-all flex items-center gap-1 cursor-pointer font-sans"
              title={lang === 'ar' ? 'تحميل صورة من ملف وتمريرها فورياً' : 'Upload and resize image instantly'}
            >
              📷 {lang === 'ar' ? 'إرسال صورة ملف' : 'Send Photo File'}
            </button>
            <input 
              type="file" 
              id="whatsapp-instant-image-uploader" 
              accept="image/*" 
              className="hidden" 
              onChange={handleImageFileUpload} 
            />
          </div>

          {/* Live Banter simulation button */}
          <div className="flex items-center gap-2 flex-row-reverse">
            <span className="text-slate-400 font-sans">{lang === 'ar' ? 'بث رسائل حية:' : 'Live Banter Stream:'}</span>
            <button
              onClick={() => {
                setLiveBanterActive(!liveBanterActive);
                showToast(
                  lang === 'ar' 
                    ? (liveBanterActive ? '📴 تم كتم تدفق بث الجماهير المؤقت بانتظار كتابتك.' : '📡 تم تنشيط تدفق رسائل جماهير الأحياء الحية بنغمة الصفارة!') 
                    : (liveBanterActive ? 'Live updates paused.' : 'Live district banter enabled!'),
                  'info'
                );
              }}
              className={`px-2 py-0.5 rounded transition-all font-bold flex items-center gap-1 cursor-pointer font-sans ${
                liveBanterActive 
                  ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-400/20' 
                  : 'bg-slate-800 text-slate-500 border border-slate-700/40'
              }`}
            >
              <span className={`w-1 h-1 rounded-full ${liveBanterActive ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'}`} />
              <span>{liveBanterActive ? (lang === 'ar' ? 'بث نشط' : 'Live On') : (lang === 'ar' ? 'متوقف' : 'Paused')}</span>
            </button>
          </div>

          {/* Wallpaper Selection */}
          <div className="flex items-center gap-1.5 flex-row-reverse border-r border-emerald-900/10 pr-3">
            <span className="text-slate-400 font-sans">{lang === 'ar' ? 'الخلفية:' : 'Wallpaper:'}</span>
            <div className="flex items-center gap-1">
              {(['emerald', 'charcoal', 'indigo', 'amber'] as const).map((wp) => (
                <button
                  key={wp}
                  onClick={() => {
                    setWallpaper(wp);
                    showToast(lang === 'ar' ? `🎨 تم تطبيق خلفية الدردشة بنجاح!` : `🎨 Background theme updated!`, 'success');
                  }}
                  className={`w-3.5 h-3.5 rounded-full border transition-all cursor-pointer hover:scale-125 ${
                    wp === 'emerald' ? 'bg-[#04210e]' :
                    wp === 'charcoal' ? 'bg-[#1e1e1e]' :
                    wp === 'indigo' ? 'bg-[#1e1b4b]' : 'bg-[#451a03]'
                  } ${wallpaper === wp ? 'border-emerald-400 scale-125 shadow text-emerald-400 font-bold' : 'border-[#ffffff22]'}`}
                  title={wp}
                />
              ))}
            </div>
          </div>

          {/* Refresh Action Trigger */}
          <div className="flex items-center gap-1">
            <button
              onClick={handleRefreshChat}
              className="p-1 px-1.5 rounded-lg bg-[#262d31]/50 border border-slate-700/40 text-slate-300 hover:text-white flex items-center gap-1.5 transition-all text-[9.5px] font-sans font-black cursor-pointer align-middle"
              title={lang === 'ar' ? 'تحديث ومزامنة سجل الدردشة' : 'Refresh Chat Board'}
            >
              <RefreshCw size={11} className="text-amber-400 hover:rotate-180 transition-all duration-500" />
              <span>{lang === 'ar' ? 'تحديث' : 'Refresh'}</span>
            </button>
          </div>
        </div>

        {/* ACTIVE MAIN MESSAGES CONTAINER */}
        <div 
          ref={chatContainerRef}
          className="flex-1 overflow-y-auto p-4 space-y-4 relative z-10"
        >
          {activeChatMessages.map((msg) => {
            const isMe = msg.sender === 'user';
            
            return (
              <div 
                key={msg.id}
                className={`flex flex-col max-w-[85%] sm:max-w-[75%] ${isMe ? 'mr-auto items-start' : 'ml-auto items-end'}`}
              >
                {/* Sender Title Identity if not me & group chat */}
                {!isMe && activeThread.isGroup && (
                  <span className="text-[9px] text-amber-400 font-bold mb-0.5 flex items-center gap-1 flex-row-reverse">
                    <span>{msg.senderAvatar || '👤'}</span>
                    <span>{msg.sender}</span>
                    <span className="text-[8px] font-mono text-slate-500 bg-slate-950/60 px-1 rounded">
                      {lang === 'ar' ? msg.senderRoleAr : msg.senderRoleEn}
                    </span>
                  </span>
                )}

                {/* WhatsApp Message Bubble */}
                <div 
                  className={`relative p-3 rounded-2xl text-xs leading-relaxed shadow-lg border text-right font-sans transition-all group ${
                    isMe 
                      ? 'bg-[#056162] text-slate-100 rounded-tl-none border-emerald-800' 
                      : 'bg-[#262d31] text-slate-200 rounded-tr-none border-slate-700/60'
                  }`}
                >
                  
                  {/* TEXT-TO-SPEECH & TRANSLATION TOGGLES */}
                  <div className="absolute top-1 left-1 opacity-20 md:opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1.5 bg-black/50 px-1.5 py-0.5 rounded backdrop-blur z-20">
                    <button
                      onClick={() => handleToggleSpeak(msg.id, msg.text)}
                      className="text-[10.5px] text-emerald-300 hover:text-white flex items-center gap-0.5 font-sans cursor-pointer font-bold"
                      title={lang === 'ar' ? 'تشغيل القراءة الصوتية' : 'Read Out Loud'}
                    >
                      {currentSpeechId === msg.id ? (
                        <>
                          <VolumeX size={11} className="text-red-400 animate-pulse" />
                          <span className="text-[8px] font-mono text-red-300">STOP</span>
                        </>
                      ) : (
                        <>
                          <Volume2 size={11} className="text-emerald-400" />
                          <span className="text-[8px] font-mono">{lang === 'ar' ? 'اقرأ' : 'Speak'}</span>
                        </>
                      )}
                    </button>

                    <span className="text-slate-600">|</span>

                    <button
                      onClick={() => handleTranslateMessage(msg.id, msg.text)}
                      className={`text-[10.5px] flex items-center gap-0.5 font-sans cursor-pointer font-bold ${translatedMessages[msg.id] ? 'text-amber-400' : 'text-slate-300 hover:text-white'}`}
                      title={lang === 'ar' ? 'ترجمة فورية للرسالة' : 'Translate Message'}
                    >
                      <Languages size={11} className={translatedMessages[msg.id] ? 'text-amber-400 animate-pulse' : 'text-slate-300'} />
                      <span className="text-[8px] font-mono">{lang === 'ar' ? 'ترجم' : 'Trans'}</span>
                    </button>
                  </div>

                  {/* Attachment Reader if available */}
                  {msg.attachmentUrl && (
                    <div className="mb-2 rounded-xl overflow-hidden bg-black/40 border border-[#051108] p-1.5 text-right flex flex-col items-center">
                      {msg.attachmentType === 'image' ? (
                        <img src={msg.attachmentUrl} className="w-full max-h-40 object-cover rounded-lg" alt="att" />
                      ) : (
                        <div className="flex items-center gap-2 flex-row-reverse w-full p-2 bg-slate-950/20 rounded-lg">
                          <span className="text-2xl">📄</span>
                          <div className="text-right flex-1 min-w-0">
                            <p className="text-[11px] font-bold text-slate-200 truncate">{msg.attachmentName}</p>
                            <p className="text-[9px] text-emerald-400 font-mono">SCOUT-REPORT-MIGRATION.PDF</p>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Audio Wave player simulation if message is recorded audio */}
                  {msg.isAudio ? (
                    <div className="flex items-center gap-3 py-1.5 px-1 flex-row-reverse min-w-44">
                      {/* Playback simulation trigger */}
                      <button 
                        onClick={() => {
                          if (liveAudioPlayingId === msg.id) {
                            setLiveAudioPlayingId(null);
                          } else {
                            setLiveAudioPlayingId(msg.id);
                            playSynthesizedWhistle();
                            // Stop after simulated duration
                            setTimeout(() => setLiveAudioPlayingId(null), 3500);
                          }
                        }}
                        className="w-8 h-8 rounded-full bg-emerald-500/20 hover:bg-emerald-500/35 text-emerald-400 flex items-center justify-center cursor-pointer border border-emerald-500/20 shrink-0"
                      >
                        {liveAudioPlayingId === msg.id ? <Pause size={12} className="text-emerald-300 animate-ping" /> : <Play size={12} className="text-emerald-300" />}
                      </button>

                      {/* Mock audio wave animation */}
                      <div className="flex-1 flex items-end gap-[2px] h-6 px-1">
                        {(msg.audioWave || [12, 18, 24, 15, 8, 11, 28, 14, 8, 11, 19, 13, 10, 22, 15]).map((val, idx) => (
                          <div 
                            key={idx} 
                            style={{ height: `${liveAudioPlayingId === msg.id ? Math.floor(Math.random() * 20 + 4) : val}px` }} 
                            className={`w-[2.5px] rounded transition-all duration-300 ${liveAudioPlayingId === msg.id ? 'bg-emerald-400' : 'bg-slate-500'}`} 
                          />
                        ))}
                      </div>

                      <span className="text-[9.5px] text-emerald-300 font-mono shrink-0 font-bold pr-1">
                        {msg.audioDuration || '0:03'}
                      </span>
                    </div>
                  ) : (
                    <div className="space-y-1 my-0.5 min-w-[130px]">
                      <p className={`font-medium pr-1 whitespace-pre-line tracking-wide ${
                        chatFontSize === 'base' ? 'text-[13px] md:text-[14px]' :
                        chatFontSize === 'lg' ? 'text-[15.5px] md:text-[16.5px]' :
                        chatFontSize === 'xl' ? 'text-[18px] md:text-[19.5px]' : 'text-[11px]'
                      }`}>
                        {msg.text}
                      </p>
                      {translatedMessages[msg.id] && (
                        <div className="mt-1.5 pt-1.5 border-t border-dashed border-slate-700/60 text-amber-300 font-sans text-[10.5px] leading-relaxed animate-fadeIn text-right">
                          <p className="font-bold text-[8.5px] text-amber-500 mb-0.5">
                            {lang === 'ar' ? '🈂️ الترجمة التلقائية:' : '🈂️ Auto Translation:'}
                          </p>
                          <p className={`italic font-normal ${
                            chatFontSize === 'base' ? 'text-[12.5px]' :
                            chatFontSize === 'lg' ? 'text-[14px]' :
                            chatFontSize === 'xl' ? 'text-[16px]' : 'text-[10px]'
                          }`}>
                            {translatedMessages[msg.id]}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Footer metadata: Time & Double ticks */}
                  <div className="flex items-center gap-1 justify-end mt-1.5 text-[8.5px] text-slate-400/80 font-mono">
                    <span>{msg.timestamp}</span>
                    {isMe && (
                      <span className="pl-0.5 shrink-0">
                        {msg.status === 'sent' && <Check size={11} className="text-slate-400" />}
                        {msg.status === 'delivered' && <CheckCheck size={11} className="text-slate-400" />}
                        {msg.status === 'read' && <CheckCheck size={11} className="text-[#34b7f1]" />}
                      </span>
                    )}
                  </div>

                </div>

              </div>
            );
          })}

          {/* AI Loader bubble */}
          {isAILoading && (
            <div className="flex flex-col items-end max-w-[70%] ml-auto">
              <span className="text-[9px] text-amber-400 font-bold mb-0.5">🤖 مساعد GOOOL الذكي</span>
              <div className="bg-[#262d31] p-3 rounded-2xl rounded-tr-none border border-emerald-900/30 flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce [animation-delay:-0.3s]" />
                <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce [animation-delay:-0.15s]" />
                <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce" />
                <span className="text-[10px] text-slate-400 font-sans tracking-tight pr-1">
                  {lang === 'ar' ? 'يحلل البيانات الرياضية بنماذج عملاقة...' : 'Computing district telemetry...'}
                </span>
              </div>
            </div>
          )}

          {activeChatMessages.length === 0 && !isAILoading && (
            <div className="text-center py-20 bg-slate-950/25 border border-dashed border-emerald-950/40 rounded-3xl p-6 max-w-sm mx-auto my-10">
              <p className="text-xs text-slate-400 font-medium font-sans leading-relaxed">
                {lang === 'ar' 
                  ? '🚪 الغرفة خالية من الرسائل حالياً. تفضل بكتابة أول رسالة مشفرة أو اضغط من الاقتراحات السفلية بالأسفل للتحدث فورا!'
                  : '🚪 Empty channel. Drop a secure note, send audio, or use our quick response panel.'}
              </p>
            </div>
          )}
        </div>

        {/* VOICE RECORDING OVERLAY BANNER */}
        {isRecording && (
          <div className="absolute inset-x-0 bottom-16 bg-gradient-to-r from-red-950 to-red-900 border-t border-red-500/20 px-5 py-3.5 flex items-center justify-between flex-row-reverse z-30 shadow-xl animate-bounce">
            <div className="flex items-center gap-2 flex-row-reverse">
              <span className="w-2.5 h-2.5 bg-red-500 rounded-full animate-ping shrink-0" />
              <p className="text-xs font-black text-white font-sans">
                {lang === 'ar' ? 'جاري إدخال مذكرة صوتية للبطولة...' : 'Recording district audio memo...'}
              </p>
            </div>
            
            <div className="flex items-center gap-4">
              <span className="text-xs text-red-200 font-mono font-bold tracking-widest">
                0:{recordDuration < 10 ? '0' : ''}{recordDuration}
              </span>
              
              <button
                onClick={stopRecordingAndSend}
                className="px-3.5 py-1.5 bg-red-600 hover:bg-red-500 text-white text-xs font-black rounded-xl transition-all shadow cursor-pointer font-sans"
              >
                {lang === 'ar' ? '🔈 إرسال وحفظ' : 'Send Memo'}
              </button>

              <button
                onClick={() => {
                  if (recordTimerRef.current) clearInterval(recordTimerRef.current);
                  setIsRecording(false);
                  showToast(lang === 'ar' ? '🗑️ تم إلغاء التسجيل.' : '🗑️ Recording discarded.', 'warning');
                }}
                className="text-red-400 hover:text-white text-xs cursor-pointer font-sans"
              >
                {lang === 'ar' ? 'إلغاء' : 'Cancel'}
              </button>
            </div>
          </div>
        )}

        {/* CHAT INPUT PANEL AND FOOTER CONTROLS */}
        <div className="p-3 bg-[#1e2428] border-t border-emerald-950 z-20 shrink-0 relative">
          
          {/* Quick preset response buttons */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-2 border-b border-emerald-955 scrollbar-hide flex-row-reverse">
            <span className="text-[10px] text-slate-400 font-sans shrink-0 block leading-tight border-l border-slate-700 pl-1.5">
              💡 {lang === 'ar' ? 'نقرة سريعة:' : 'Quick Dispatches:'}
            </span>
            
            <button
              onClick={() => handleSendMessage(lang === 'ar' ? 'جووووووول أسطوري! ⚽🔥' : '💥 Splendid goal! ⚽🔥')}
              className="px-2.5 py-1 bg-emerald-950/45 hover:bg-emerald-900 border border-emerald-500/10 hover:border-emerald-500/30 text-[10px] text-emerald-300 font-black rounded-lg transition-all shrink-0 cursor-pointer"
            >
              ⚽ {lang === 'ar' ? 'جوول!' : 'Goal!'}
            </button>

            <button
              onClick={() => handleSendMessage(lang === 'ar' ? 'ما هى توقعات الكشافة وتنبؤات الذكاء الاصطناعي للمباراة القادمة؟ 🔮' : 'What is the AI prediction for the next match?')}
              className="px-2.5 py-1 bg-emerald-950/45 hover:bg-emerald-900 border border-emerald-500/10 hover:border-emerald-500/30 text-[10px] text-emerald-300 font-black rounded-lg transition-all shrink-0 cursor-pointer"
            >
              🔮 {lang === 'ar' ? 'طلب تنبؤ' : 'AI Request'}
            </button>

            <button
              onClick={() => handleSendMessage(lang === 'ar' ? 'يا مشرف، هل ستلعب المباراة القادمة على ملعب رملي أم عشب؟ 🏟️' : 'Supervisor, will the upcoming game be on sand or turf?')}
              className="px-2.5 py-1 bg-emerald-950/45 hover:bg-emerald-900 border border-emerald-500/10 hover:border-emerald-500/30 text-[10px] text-emerald-300 font-black rounded-lg transition-all shrink-0 cursor-pointer"
            >
              🏟️ {lang === 'ar' ? 'سؤال للملعب' : 'Pitch Question'}
            </button>
            
            <button
              onClick={() => handleSendMessage(lang === 'ar' ? 'تعديل ممتاز يا حكم والمحاكاة نزيهة جداً! 🥇' : 'Superb match supervision, very precise!')}
              className="px-2.5 py-1 bg-emerald-950/45 hover:bg-emerald-900 border border-emerald-500/10 hover:border-emerald-500/30 text-[10px] text-emerald-300 font-black rounded-lg transition-all shrink-0 cursor-pointer"
            >
              👏 {lang === 'ar' ? 'تحية للجنة' : 'Kudos Refs'}
            </button>
          </div>

          {/* Input text controls */}
          <div className="flex items-center gap-2 flex-row-reverse" id="chat-composer-row">
            
            {/* Attachment paperclip trigger */}
            <div className="relative">
              <button
                onClick={() => setShowAttachments(!showAttachments)}
                className="w-10 h-10 rounded-xl bg-slate-900/60 hover:bg-slate-800 text-slate-300 hover:text-white flex items-center justify-center cursor-pointer border border-[#121c15]"
                title={lang === 'ar' ? 'إرفاق بطاقة أو تقرير' : 'Attach file'}
              >
                <Paperclip size={15} />
              </button>

              {showAttachments && (
                <div className="absolute bottom-12 right-0 bg-[#262d31] border border-emerald-950 p-3 rounded-2xl w-48 shadow-2xl z-40 text-right space-y-2">
                  <p className="text-[10px] text-slate-400 font-bold border-b border-emerald-955 pb-1 select-none">
                    {lang === 'ar' ? '📋 إرسال مرفق سريع للمباراة' : '📋 Quick Media attachments'}
                  </p>
                  
                  <button 
                    onClick={() => handleAttachElement('image', 'ملعب الساحل الرملي الافتراضي.jpg', 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=500')}
                    className="w-full text-right py-1.5 px-2 hover:bg-[#075E54] hover:text-white rounded text-[11px] text-slate-200 block truncate cursor-pointer font-sans"
                  >
                    ⚽ {lang === 'ar' ? 'صورة مخطط الملعب' : 'Sideline Image'}
                  </button>
                  
                  <button 
                    onClick={() => handleAttachElement('file', 'تقرير_الكشافين_المعتمدين.PDF', '/pdf')}
                    className="w-full text-right py-1.5 px-2 hover:bg-[#075E54] hover:text-white rounded text-[11px] text-slate-200 block truncate cursor-pointer font-sans"
                  >
                    📄 {lang === 'ar' ? 'تقرير كشافين PDF' : 'Scout Dossier (.PDF)'}
                  </button>

                  <button 
                    onClick={() => handleAttachElement('image', 'شعار الكواسر الفخم.png', 'https://images.unsplash.com/photo-1540747737956-378724044432?w=300')}
                    className="w-full text-right py-1.5 px-2 hover:bg-[#075E54] hover:text-white rounded text-[11px] text-slate-200 block truncate cursor-pointer font-sans"
                  >
                    🎨 {lang === 'ar' ? 'لوغو نادي الكواسر' : 'Team Crest (.PNG)'}
                  </button>
                </div>
              )}
            </div>

            {/* Main Text input */}
            <form onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }} className="flex-1 flex gap-2">
              <input
                type="text"
                placeholder={
                  activeThread.id === 'ai_tactician'
                    ? (lang === 'ar' ? 'اسأل الذكاء الاصطناعي عن توقعات وخطط اليوم...' : 'Ask tactics or forecasting scoreline...')
                    : (lang === 'ar' ? 'اكتب رسالة مشفرة للجماهير والحكام...' : 'Type encrypted WhatsApp message...')
                }
                value={messageInput}
                onChange={(e) => setMessageInput(e.target.value)}
                className="flex-1 bg-slate-950 border border-emerald-950 px-3/2 py-2.1 rounded-xl text-xs text-slate-100 placeholder-slate-400 text-right outline-none focus:border-emerald-500/50"
              />
              
              <button
                type="submit"
                disabled={!messageInput.trim()}
                className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all shrink-0 cursor-pointer ${
                  messageInput.trim() 
                    ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400' 
                    : 'bg-slate-900 border border-emerald-950 text-slate-500'
                }`}
              >
                <Send size={15} className={lang === 'ar' ? 'rotate-180' : ''} />
              </button>
            </form>

            {/* Mic Microphone Voice call simulation button */}
            <button
              onClick={() => {
                if (isRecording) {
                  stopRecordingAndSend();
                } else {
                  startRecording();
                }
              }}
              className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all shrink-0 cursor-pointer ${isRecording ? 'bg-red-600 text-white animate-pulse' : 'bg-slate-900/60 text-slate-300 hover:text-white border border-[#121c15]'}`}
              title={lang === 'ar' ? 'تحدث لإرسال رسالة صوتية مأمنة' : 'Record voice memo'}
            >
              <Mic size={15} />
            </button>

          </div>

        </div>

      </div>

    </div>
  );
}
