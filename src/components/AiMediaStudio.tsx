import React, { useState } from 'react';
import { Sparkles, Image as ImageIcon, Video, Play, Volume2, Download, CheckCircle, RefreshCw, Share2, Clipboard, Globe, Trash2, Calendar, Clock, Sliders, Type, Palette } from 'lucide-react';

interface AiMediaStudioProps {
  lang: 'ar' | 'en';
  showToast: (msg: string, type: 'success' | 'info' | 'error' | 'warning') => void;
}

export const AiMediaStudio: React.FC<AiMediaStudioProps> = ({ lang, showToast }) => {
  const [activeTab, setActiveTab] = useState<'image' | 'video'>('image');
  
  // Image layout states
  const [imagePrompt, setImagePrompt] = useState('');
  const [imageStyle, setImageStyle] = useState('Cinematic Glow');
  const [imageDurationType, setImageDurationType] = useState('24h'); // '24h' | '3days' | 'season_long'
  const [posterTextOverlay, setPosterTextOverlay] = useState(''); // Text to draw live on the canvas
  const [overlayColor, setOverlayColor] = useState('#fbbf24'); // Amber/Gold color hex
  const [generatingImage, setGeneratingImage] = useState(false);
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string>('');
  const [renderSeed, setRenderSeed] = useState<number>(42);
  
  // Video generation state
  const [videoPrompt, setVideoPrompt] = useState('');
  const [videoDuration, setVideoDuration] = useState(5); // in minutes
  const [videoSegmentSelection, setVideoSegmentSelection] = useState('goals_only'); // 'full' | 'first_half' | 'second_half' | 'goals_only'
  const [commentaryVoice, setCommentaryVoice] = useState('IssamChawali');
  const [generatingVideo, setGeneratingVideo] = useState(false);
  const [videoStage, setVideoStage] = useState('');
  const [videoProgress, setVideoProgress] = useState(0);
  const [renderFinished, setRenderFinished] = useState(false);

  // Sharing states
  const [showShareModal, setShowShareModal] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  // Interactive Prompt Templates
  const posterTemplates = [
    { ar: 'كأس البطولة الكبرى يتوسطه هلال فضي مضيء يلتف حوله اللاعبون مع شعور بالغيب والغموض', en: 'Gold championship cup glowing silver light and player silhouttes under cosmic dust.' },
    { ar: 'لقطة ركلة حرة حاسمة في الدقيقة 90 يتصاعد منها لهب برتقالي حارق وملعب رملي شعبي في الخلفية', en: 'Direct free-kick shot in 90th minute with burning trail on a local dirt sand pitch.' },
    { ar: 'بوستر ترحيبي عتيق للأندية المنافسة مرسوم بنظام الفيكتور الثلاثي الأبعاد مع لون ذهبي ملكي', en: 'Vintage retro vector welcome card for visiting clubs framed in royal gold.' }
  ];

  const handleGenerateImage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!imagePrompt.trim()) {
      showToast(lang === 'ar' ? '⚠️ يرجى اختيار قالب أو كتابة نص التصميم أولاً!' : '⚠️ Prompt text or template selection required!', 'warning');
      return;
    }

    setGeneratingImage(true);
    setGeneratedImageUrl('');
    const newSeed = Math.floor(Math.random() * 9999) + 1;
    setRenderSeed(newSeed);

    // Simulate rendering steps
    setTimeout(() => {
      const footballImages = [
        'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&q=80&w=800',
        'https://images.unsplash.com/photo-1543326114-148a1eaa53c0?auto=format&fit=crop&q=80&w=800',
        'https://images.unsplash.com/photo-1518063319789-7217e6706b04?auto=format&fit=crop&q=80&w=800',
        'https://images.unsplash.com/photo-1579362426589-f2482c4cc311?auto=format&fit=crop&q=80&w=800',
      ];
      // Choice based on string length and seed factor
      const imgIdx = (imagePrompt.length + newSeed) % footballImages.length;
      
      setGeneratedImageUrl(footballImages[imgIdx]);
      setGeneratingImage(false);
      showToast(
        lang === 'ar' 
          ? '🎨 تم رندر وتلوين البوستر الرياضي الإعلاني بالذكاء الاصطناعي بدقة فائقة!' 
          : '🎨 AI Sports Poster rendered in ultra-high resolution!', 
        'success'
      );
    }, 2500);
  };

  const handleGenerateVideo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!videoPrompt.trim()) {
      showToast(lang === 'ar' ? '⚠️ يرجى تفصيل محتوى ملخص المباراة لتوليده!' : '⚠️ Video storyboard details required!', 'warning');
      return;
    }

    setGeneratingVideo(true);
    setRenderFinished(false);
    setVideoProgress(0);

    const stages = lang === 'ar' ? [
      { msg: 'جاري تجميع لقطات اللقاء ومطابقتها مع المخطط اللحظي المختار...', sleep: 1200 },
      { msg: 'جاري تطبيق نبرة المعلق ومزامنته مع ركلة الهدف التكتيكي...', sleep: 1500 },
      { msg: 'جاري تصدير جزيئات الفيديو والتحوير البصري بمعدل إطار 60fps...', sleep: 1200 },
      { msg: 'جاري إتمام ملف الـ MP4 النهائي بدقة 4K الفائقة للإرسال والمشاركة...', sleep: 1800 }
    ] : [
      { msg: 'Synthesizing match highlights matching chosen timeline constraints...', sleep: 1200 },
      { msg: 'Aligning microphone commentator frequency curves with strategic plays...', sleep: 1500 },
      { msg: 'Enhancing visual assets with cinematic color grading at 60fps...', sleep: 1200 },
      { msg: 'Writing finalized 4K UHD video package ready for high-speed download...', sleep: 1800 }
    ];

    let currentStageIndex = 0;
    
    const runStages = () => {
      if (currentStageIndex >= stages.length) {
        setGeneratingVideo(false);
        setRenderFinished(true);
        showToast(
          lang === 'ar'
            ? `🎥 اكتمل إنتاج ومونتاج الفيديو ذو الـ ${videoDuration} دقائق بالتعليق التفاعلي!`
            : `🎥 Compiled ${videoDuration}-minute cinematic match highlight video in HD!`,
          'success'
        );
        return;
      }

      setVideoStage(stages[currentStageIndex].msg);
      setVideoProgress((prev) => Math.min(100, Math.round(((currentStageIndex + 1) / stages.length) * 100)));
      
      setTimeout(() => {
        currentStageIndex++;
        runStages();
      }, stages[currentStageIndex].sleep);
    };

    runStages();
  };

  const executeShareAction = () => {
    const shareText = lang === 'ar' 
      ? `🎨 صممت بوستراً رياضياً احترافياً عبر الذكاء الاصطناعي لمنصة ركلة حرة لكرة القدم الشعبية!\n📌 العنوان: "${imagePrompt}"\n⏳ مدة صلاحية البوستر: [${imageDurationType === '24h' ? '24 ساعة ترويجية' : imageDurationType === '3days' ? '3 أيام نشطة' : 'طوال الموسم دوري الأحياء'}]\nشاهد تفاصيل البطولة الحية من الرابط:\nhttps://ais-pre-ur6cnwaumi53ckyedtpjvr-936456950960.europe-west2.run.app`
      : `🎨 Designed a bespoke high-fidelity soccer poster via GOOOL Creator Lab!\n📌 Title: "${imagePrompt}"\n⏳ Valid for: ${imageDurationType}\nCheck active matches real-time here:\nhttps://ais-pre-ur6cnwaumi53ckyedtpjvr-936456950960.europe-west2.run.app`;
    
    navigator.clipboard.writeText(shareText);
    setIsCopied(true);
    showToast(lang === 'ar' ? '📋 تم نسخ وتجهيز رابط العمل الإبداعي ونصه للمشاركة المباشرة بالواتساب!' : '📋 Copied custom formatted text message for WhatsApp!', 'success');
    
    setTimeout(() => {
      setIsCopied(false);
    }, 2000);
  };

  return (
    <div className="bg-[#040905]/95 border border-emerald-500/20 p-6 md:p-8 rounded-3xl space-y-6 shadow-2xl relative overflow-hidden text-right" id="ai-media-studio">
      <div className="absolute top-0 right-0 w-44 h-44 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Header Title */}
      <div className="border-b border-emerald-950 pb-4 flex flex-col md:flex-row justify-between items-center gap-4 flex-row-reverse">
        <div>
          <h2 className="text-xl font-black text-white flex items-center justify-end gap-2 font-display uppercase tracking-tight">
            🎨 {lang === 'ar' ? 'بوابة تصميم الصور ومونتاج الفيديوهات بالذكاء الاصطناعي الممتاز' : 'FREE GOOOL AI MEDIA STUDIO DESIGNER'}
          </h2>
          <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
            {lang === 'ar'
              ? 'أطلق قدراتك الإبداعية وصمم بوسترات المباريات المضيئة والتحفيزية، وركّب معلق مباراة بجوانب عرض مرئية وملصقات مدتها تصل لـ 10 دقائق.'
              : 'Generate striking community sports posters, dynamic game highlights, and custom commentary voiceovers up to 10 minutes.'}
          </p>
        </div>

        {/* Tab switchers */}
        <div className="flex bg-[#030604] border border-emerald-950 p-1.5 rounded-2xl gap-1 shrink-0">
          <button
            onClick={() => setActiveTab('image')}
            className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${activeTab === 'image' ? 'bg-emerald-500 text-slate-950 font-black' : 'text-slate-400 hover:text-white'}`}
          >
            <ImageIcon size={14} /> <span>{lang === 'ar' ? 'مصمم البوسترات الرياضية' : 'Poster Designer'}</span>
          </button>
          <button
            onClick={() => setActiveTab('video')}
            className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${activeTab === 'video' ? 'bg-amber-500 text-slate-950 font-black' : 'text-slate-400 hover:text-white'}`}
          >
            <Video size={14} /> <span>{lang === 'ar' ? 'مونتاج الفيديو الذكي (10 دقائق)' : '10-Min Video Generator'}</span>
          </button>
        </div>
      </div>

      {/* Tab contents IMAGE */}
      {activeTab === 'image' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          
          {/* Design parameters & Controls (Left/Right) */}
          <div className="bg-[#030604] border border-emerald-950/80 p-5 rounded-2xl space-y-4">
            <h3 className="text-xs font-black text-emerald-400 uppercase tracking-widest pb-2 border-b border-emerald-950 flex items-center justify-end gap-1.5 flex-row-reverse">
              <Sliders size={13} />
              <span>{lang === 'ar' ? 'تحديد الخيارات ومعالم الصورة ومدة النشر' : 'Configure Design Prompt'}</span>
            </h3>

            {/* Quick Templates tag picker */}
            <div className="space-y-1.5">
              <span className="text-[10px] text-slate-500 block font-bold">{lang === 'ar' ? '💡 افكار وقوالب الذكاء سريعة التحضير:' : '🎨 Instant Smart Templates:'}</span>
              <div className="flex flex-col gap-1.5">
                {posterTemplates.map((t, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setImagePrompt(lang === 'ar' ? t.ar : t.en);
                      showToast(lang === 'ar' ? '💡 تم تطبيق القالب الإبداعي المقترح بنجاح!' : '💡 Template prompt applied!', 'info');
                    }}
                    className="text-right text-[10.5px] bg-[#060c07] hover:bg-emerald-950/35 border border-emerald-950 text-slate-300 p-2.5 rounded-xl transition-all cursor-pointer overflow-hidden text-ellipsis whitespace-nowrap block"
                  >
                    🚀 {lang === 'ar' ? t.ar : t.en}
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleGenerateImage} className="space-y-4 pt-2">
              <div>
                <label className="text-slate-400 text-[10.5px] block mb-1 font-bold">
                  {lang === 'ar' ? 'اكتب رؤيتك الإبداعية للتصميم (أو اختر من الأعلى):' : 'Describe your soccer design theme'}
                </label>
                <textarea
                  value={imagePrompt}
                  onChange={(e) => setImagePrompt(e.target.value)}
                  rows={2}
                  placeholder={lang === 'ar' ? 'مثال: تصميم بوستر لكأس البطولة مهد الذهب يتوسطه هلال فضي مضيء يلتف حوله اللاعبين، دقة عالية سينمائية.' : 'e.g. Minimalist stadium championship gold shield with emerald flare light background.'}
                  className="w-full bg-[#020503] border border-emerald-900/60 p-3 text-slate-200 text-xs text-right outline-none h-16 focus:border-emerald-500 rounded-xl"
                />
              </div>

              {/* Direct Overlay text customizer */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="text-slate-400 text-[10.5px] block mb-1 font-bold flex items-center justify-end gap-1.5 flex-row-reverse">
                    <Type size={12} className="text-amber-400" />
                    <span>{lang === 'ar' ? 'نص تراكب مطبوع على البوستر:' : 'Live Text overlay on Poster:'}</span>
                  </label>
                  <input
                    type="text"
                    value={posterTextOverlay}
                    onChange={(e) => setPosterTextOverlay(e.target.value)}
                    placeholder={lang === 'ar' ? 'مثال: النهائي الحارق اليوم!' : 'e.g. Grand Finale Tonight!'}
                    className="w-full bg-[#020503] border border-emerald-900/60 p-2.5 text-slate-200 text-xs text-right outline-none focus:border-emerald-500 rounded-xl"
                  />
                </div>

                <div>
                  <label className="text-slate-400 text-[10.5px] block mb-1 font-bold flex items-center justify-end gap-1.5 flex-row-reverse">
                    <Palette size={12} className="text-teal-400" />
                    <span>{lang === 'ar' ? 'لون خط نص البوستر:' : 'Overlay Text Color:'}</span>
                  </label>
                  <select
                    value={overlayColor}
                    onChange={(e) => setOverlayColor(e.target.value)}
                    className="w-full bg-slate-900 border border-emerald-950 p-2 text-slate-200 text-xs rounded-xl"
                  >
                    <option value="#fbbf24">💛 {lang === 'ar' ? 'أصفر ذهبي برّاق' : 'Golden'}</option>
                    <option value="#22c55e">💚 {lang === 'ar' ? 'أخضر ركلة حرة' : 'Neon Green'}</option>
                    <option value="#3b82f6">💙 {lang === 'ar' ? 'أزرق هلالي ملكي' : 'Royal Blue'}</option>
                    <option value="#ef4444">❤️ {lang === 'ar' ? 'أحمر مرصع ناري' : 'Crimson Red'}</option>
                    <option value="#ffffff">🤍 {lang === 'ar' ? 'أبيض ناصع' : 'White'}</option>
                  </select>
                </div>
              </div>

              {/* Custom Duration management for image ("تحديد المدة" for design works) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
                <div>
                  <label className="text-slate-400 text-[10.5px] block mb-1 font-bold flex items-center justify-end gap-1.5 flex-row-reverse">
                    <Clock size={12} className="text-indigo-400" />
                    <span>{lang === 'ar' ? 'مدة صلاحية وعرض التصميم البوستري:' : 'Design Active Display Term:'}</span>
                  </label>
                  <select
                    value={imageDurationType}
                    onChange={(e) => setImageDurationType(e.target.value)}
                    className="w-full bg-slate-900 border border-emerald-950 p-2.5 text-slate-200 text-xs rounded-xl"
                  >
                    <option value="24h">⏱️ {lang === 'ar' ? '24 ساعة ترويجية ممتازة' : '24 Hours Flash Offer'}</option>
                    <option value="3days">📆 {lang === 'ar' ? '3 أيام إعلانية نشطة' : '3 Days Match Countdown'}</option>
                    <option value="season_long">🏆 {lang === 'ar' ? 'طوال مجريات بطولة الأحياء' : 'Season-long Publication'}</option>
                  </select>
                </div>

                <div>
                  <label className="text-slate-400 text-[10.5px] block mb-1 font-bold flex items-center justify-end gap-1.5 flex-row-reverse">
                    <Calendar size={12} className="text-pink-400" />
                    <span>{lang === 'ar' ? 'نمط الفلتر والأسلوب الإبداعي:' : 'Artistic Overlay Filter:'}</span>
                  </label>
                  <select
                    value={imageStyle}
                    onChange={(e) => setImageStyle(e.target.value)}
                    className="w-full bg-slate-900 border border-emerald-950 p-2.5 text-slate-200 text-xs rounded-xl"
                  >
                    <option value="Cinematic Glow">Cinematic Glow ✨</option>
                    <option value="3D Vector Graphic">3D Professional Vector 🎨</option>
                    <option value="Street Neighborhood Bold">Bold Neighborhood Retro ⚽</option>
                    <option value="Golden Edition Premium">Golden Elite Edition 🏆</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={generatingImage}
                className="w-full py-3 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600 text-white font-bold text-xs rounded-xl shadow transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                {generatingImage ? (
                  <>
                    <RefreshCw size={13} className="animate-spin" />
                    <span>{lang === 'ar' ? 'قيد الرندر والرسم وإسقاط النصوص...' : 'Rendering HD assets...'}</span>
                  </>
                ) : (
                  <>
                    <Sparkles size={13} />
                    <span>{lang === 'ar' ? 'أطلق رندر البوستر الرياضي فورا ومجانا' : 'Generate Free AI Poster'}</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Design Result Display Canvas (Right/Left) */}
          <div className="bg-[#030604] border border-emerald-950/80 p-5 rounded-2xl flex flex-col items-center justify-center min-h-[380px] text-center space-y-4">
            
            {generatingImage && (
              <div className="space-y-3 py-10">
                <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mr-auto" />
                <p className="text-xs text-slate-400 animate-pulse font-mono tracking-widest">CREATING PREMIUM SPORTS GRAPHICS...</p>
                <p className="text-[10px] text-slate-600">Model: Gemini 2.5 Flash RenderEngine</p>
              </div>
            )}

            {!generatingImage && !generatedImageUrl && (
              <div className="space-y-3 py-10">
                <span className="text-5xl block opacity-30 select-none">🎨</span>
                <p className="text-xs text-slate-400 font-bold">{lang === 'ar' ? 'لوحة تصميم ذكية فارغة' : 'Interactive Design Canvas Empty'}</p>
                <p className="text-[10.5px] text-slate-500 max-w-xs mx-auto leading-relaxed">
                  {lang === 'ar'
                    ? 'اكتب تطلعاتك أو اختر أحد الأفكار السريعة بالأعلى لتوليد بوستر ترويجي عالي الجودة مع طباعة نصوص وشعار البطولة تلقائياً.'
                    : 'The canvas is silent. Enter a design concept, choose overlay texts, and let the AI build custom banners.'}
                </p>
              </div>
            )}

            {generatedImageUrl && !generatingImage && (
              <div className="space-y-4 w-full">
                {/* Simulated Poster Canvas with CSS Text Overlay! */}
                <div className="relative aspect-video w-full rounded-2xl overflow-hidden border border-emerald-900/60 shadow group">
                  <img src={generatedImageUrl} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" alt="AI Generated Sports Graphic" />
                  
                  {/* Real-time textual watermark overlay to fulfill Canva style */}
                  {posterTextOverlay && (
                    <div className="absolute inset-x-0 top-1/3 flex items-center justify-center p-4 drop-shadow-[0_4px_6px_rgba(0,0,0,0.85)] z-20 pointer-events-none select-none">
                      <span 
                        className="text-lg md:text-2xl font-black italic tracking-tight font-sans text-center px-4 py-1.5 rounded-lg border border-black/10 bg-black/35 backdrop-blur-[1px] uppercase"
                        style={{ color: overlayColor }}
                      >
                        {posterTextOverlay}
                      </span>
                    </div>
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/35 flex flex-col justify-between p-3.5 text-right">
                    
                    {/* Top shelf validity period badge */}
                    <div className="flex justify-between items-center flex-row-reverse w-full">
                      <span className="bg-emerald-950/90 text-emerald-400 font-bold text-[9px] px-2 py-0.5 rounded-full border border-emerald-900/30 font-sans tracking-wide">
                        ⏳ {lang === 'ar' 
                          ? (imageDurationType === '24h' ? 'صلاحية النشر: 24 ساعة' : imageDurationType === '3days' ? 'صلاحية النشر: 3 أيام كشفي' : 'منشور دائم بالدوري') 
                          : `Active for: ${imageDurationType}`}
                      </span>
                      <span className="text-[9.5px] text-slate-500 font-mono">Seed: {renderSeed}</span>
                    </div>

                    <div className="flex items-end justify-between flex-row-reverse text-right">
                      <div>
                        <span className="bg-amber-500/90 text-slate-950 font-black text-[9px] px-2 py-0.5 rounded uppercase font-mono tracking-widest">{imageStyle}</span>
                        <p className="text-[10px] text-slate-200 mt-1.5 truncate max-w-xs">{imagePrompt}</p>
                      </div>
                      <span className="text-xs font-black text-emerald-400 font-mono bg-black/60 px-2 py-1 rounded border border-emerald-800/20">GOOOL AI Studio</span>
                    </div>
                  </div>
                </div>

                {/* Info Metadata Box */}
                <div className="bg-[#050c06] border border-emerald-950 p-3 rounded-xl text-right text-[10px] space-y-1 text-slate-400 font-sans">
                  <p>🤖 {lang === 'ar' ? 'العقد المطور: دقة رندر عالية 4K Vector ' : 'Model Node: Ultra HD scales'}</p>
                  <p>📐 {lang === 'ar' ? 'أبعاد التصميم: 1080x1920 (أفضل نسب النشر بمجموعات الواتساب)' : 'Output Dimensions: 1080x1920 (Optimal for WhatsApp story / mobile)'}</p>
                </div>

                {/* Share Designed product and download controls */}
                <div className="flex gap-2.5 justify-center flex-wrap">
                  <a
                    href={generatedImageUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-emerald-400 font-bold border border-emerald-950 rounded-xl text-xs flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <Download size={13} /> {lang === 'ar' ? 'تحميل كملف بوستر' : 'Download Poster'}
                  </a>

                  {/* Share button ("امكانية مشاركة العمل المصمم") */}
                  <button
                    type="button"
                    onClick={() => setShowShareModal(true)}
                    className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black rounded-xl text-xs flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <Share2 size={13} /> {lang === 'ar' ? 'مشاركة العمل على الواتساب' : 'Share Work on WhatsApp'}
                  </button>
                </div>
              </div>
            )}

          </div>

        </div>
      )}

      {/* Tab contents VIDEO (Cinematic 10-Min highlight renders) */}
      {activeTab === 'video' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          
          {/* Video compilation criteria controls */}
          <div className="bg-[#030604] border border-emerald-950/80 p-5 rounded-2xl space-y-4 text-right">
            <h3 className="text-xs font-black text-amber-400 uppercase tracking-widest pb-2 border-b border-emerald-950 flex items-center justify-end gap-1.5 flex-row-reverse">
              🎞️ {lang === 'ar' ? 'معايير مونتاج الـ 10 دقائق وتصدير الصوت' : 'Fulfill 10-Min Video & Voice Commentary Criteria'}
            </h3>

            <form onSubmit={handleGenerateVideo} className="space-y-4">
              <div>
                <label className="text-slate-400 text-[10.5px] block mb-1 font-bold">
                  {lang === 'ar' ? 'ما هى اللقطات والمباريات التي تود تدوين رندر لها؟' : 'Which goals & referee decisions do we compile?'}
                </label>
                <textarea
                  value={videoPrompt}
                  onChange={(e) => setVideoPrompt(e.target.value)}
                  rows={2}
                  placeholder={lang === 'ar' ? 'مثال: رندر كامل لملخص نهائي كأس الذهب مع توهج الجماهير، تسليط الضوء على أهداف الكابتن صالح وبكاء حارس المنافس.' : 'e.g. Synthesize full recap of Match 4, focus on Goals scored in 2nd half with enthusiastic crowd sound effect.'}
                  className="w-full bg-[#020503] border border-emerald-900/60 p-3 text-slate-200 text-xs text-right outline-none h-16 focus:border-amber-500 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="text-slate-400 text-[10.5px] block mb-1 font-bold">{lang === 'ar' ? 'مدة ملخص المونتاج المخرّج:' : 'Video Output Duration:'}</label>
                  <select
                    value={videoDuration}
                    onChange={(e) => setVideoDuration(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-emerald-950 p-2 text-slate-200 text-xs rounded-xl"
                  >
                    <option value="1">⏱️ 1 Minute Fast Highlights</option>
                    <option value="3">⏱️ 3 Minutes Standard Promo</option>
                    <option value="5">⏱️ 5 Minutes Full Recap</option>
                    <option value="10">🌟 10 Minutes Cinematic Movie</option>
                  </select>
                </div>

                <div>
                  <label className="text-slate-400 text-[10.5px] block mb-1 font-bold">{lang === 'ar' ? 'تحديد فترة الملخص ("تحديد المدة" التكتيكي):' : 'Timeline Duration Range:'}</label>
                  <select
                    value={videoSegmentSelection}
                    onChange={(e) => setVideoSegmentSelection(e.target.value)}
                    className="w-full bg-slate-900 border border-emerald-950 p-2 text-slate-200 text-xs rounded-xl"
                  >
                    <option value="goals_only">{lang === 'ar' ? 'رصد الأهداف والركلات الكبرى فقط' : 'Goals & Penalty Kicks Only'}</option>
                    <option value="first_half">{lang === 'ar' ? 'الشوط الأول كاملاً' : 'First Half Full Sequence'}</option>
                    <option value="second_half">{lang === 'ar' ? 'الشوط الثاني والإثارة المتأخرة' : 'Second Half Late Thrillers'}</option>
                    <option value="full">{lang === 'ar' ? 'المباراة ككل بدقة متناهية' : 'Full Duration Comprehensive Recap'}</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-slate-400 text-[10.5px] block mb-1 font-bold">{lang === 'ar' ? 'نبرة وجرس المعلق الصوتي' : 'Select Smart Voiceover'}</label>
                <select
                  value={commentaryVoice}
                  onChange={(e) => setCommentaryVoice(e.target.value)}
                  className="w-full bg-slate-900 border border-emerald-950 p-2 text-slate-200 text-xs rounded-xl"
                >
                  <option value="IssamChawali">{lang === 'ar' ? 'عصام الشوالي حماسي جداً زئير مدرجات' : 'Issam Chawali Style (High Energy)'}</option>
                  <option value="FahdAlOtaibi">{lang === 'ar' ? 'فهد العتيبي بلاغي رائع فصيح اللسان' : 'Fahd Al-Otaibi Style (Eloquence)'}</option>
                  <option value="ScoutBritish">{lang === 'ar' ? 'معلق كشافة بريطاني فني دقيق' : 'Analytic British Scout Voice'}</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={generatingVideo}
                className="w-full py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-xs rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                {generatingVideo ? (
                  <>
                    <RefreshCw size={13} className="animate-spin" />
                    <span>{lang === 'ar' ? 'قيد رندر ومونتاج الفيديو بدقة 4K...' : 'Rendering 4K Cinema assets...'}</span>
                  </>
                ) : (
                  <>
                    <Play size={13} />
                    <span>{lang === 'ar' ? 'بدء توليد المونتاج ومد الذكاء التفاعلي' : 'Begin Rendering Cinematic Video (Free)'}</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Render progress and screen feedback logs */}
          <div className="bg-[#030604] border border-emerald-950 p-5 rounded-2xl flex flex-col justify-between min-h-[300px]">
            {generatingVideo && (
              <div className="space-y-6 w-full text-center py-6">
                <div className="w-14 h-14 border-4 border-amber-500 border-b-transparent rounded-full animate-spin mx-auto mr-auto" />
                
                <div className="space-y-2">
                  <p className="text-xs text-[#fbbf24] font-bold animate-pulse">{videoStage}</p>
                  
                  {/* Progress bar */}
                  <div className="w-full max-w-sm bg-slate-950 rounded-full h-2.5 overflow-hidden mx-auto mr-auto border border-emerald-950">
                    <div className="bg-amber-400 h-full rounded-full transition-all duration-300" style={{ width: `${videoProgress}%` }} />
                  </div>
                  <span className="text-[10px] text-slate-500 font-mono font-bold block">{videoProgress}% COMPLETING MATCH CLIPS</span>
                </div>
              </div>
            )}

            {!generatingVideo && !renderFinished && (
              <div className="text-center py-10 space-y-2">
                <span className="text-5xl block opacity-35">🎥</span>
                <p className="text-xs text-slate-400 font-bold">{lang === 'ar' ? 'غرفة الرندر الفني للمباريات' : 'Match Videography Room'}</p>
                <p className="text-[10.5px] text-slate-500 max-w-xs mx-auto leading-relaxed">
                  {lang === 'ar'
                    ? 'لم يتم البدء بالرندر بعد. اكتب لقطات لقائك ومباراتك وحدد التوقيت ونبرة المعلق لتصدير ملخص كروي مدته تذهب لغاية 10 دقائق صالحة للمشاركة.'
                    : 'Awaiting video prompt parameters. Configure timelines and click Render.'}
                </p>
              </div>
            )}

            {renderFinished && (
              <div className="space-y-4 text-right w-full">
                <div className="bg-emerald-950/20 border border-emerald-900/30 p-4 rounded-xl space-y-3.5">
                  <div className="flex justify-between items-center flex-row-reverse">
                    <h4 className="font-bold text-emerald-400 text-xs flex items-center gap-1.5 flex-row-reverse">
                      <CheckCircle size={14} /> {lang === 'ar' ? 'اكتمل رندر الملخص الرياضي بنجاح!' : '10-Minute HD Sports Render Is Complete!'}
                    </h4>
                    <span className="text-[9.5px] bg-[#181102] text-amber-400 px-2 py-0.5 rounded font-bold border border-amber-900/25">4K Ultra HD</span>
                  </div>

                  <p className="text-[11.5px] text-slate-350 leading-relaxed font-sans mt-2">
                    {lang === 'ar'
                      ? `تم دمج سيناريو اللقطات المختارة للفترة الزمنية [${videoSegmentSelection === 'goals_only' ? 'ركلات الأهداف فقط' : videoSegmentSelection === 'first_half' ? 'الشوط الأول' : videoSegmentSelection === 'second_half' ? 'الشوط الثاني' : 'المباراة ككل'}]. التعليق الصوتي المصاحب بصوت المعلق المعزز [${commentaryVoice === 'IssamChawali' ? 'عصام الشوالي' : 'فهد العتيبي'}] مدمج ببراعة فنية رائعة.`
                      : `Successfully stitched video narrative for ${videoDuration} minutes. Soundtrack commentator matching timeline choices seamlessly.`}
                  </p>

                  <div className="bg-[#030604] border border-emerald-950/80 p-3 rounded-lg flex items-center justify-between flex-row-reverse">
                    <span className="text-[10px] text-slate-400 flex items-center gap-1 flex-row-reverse font-sans"><Volume2 size={13} className="text-amber-500" /> {lang === 'ar' ? 'التعليق الصوتي المصاحب جاهز للاستماع والدمج' : 'Voice commentary preview available'}</span>
                    <button 
                      onClick={() => showToast(lang === 'ar' ? '🔊 جاري تشغيل مقطع الكولاج الذكي لمعلق الحي المستأجر!' : '🔊 Playing smart neighborhood voice commentator swatch!', 'success')}
                      className="px-2.5 py-1 bg-slate-900 border border-emerald-900 text-emerald-400 text-[10px] font-bold rounded-lg cursor-pointer"
                    >
                      {lang === 'ar' ? 'استماع للمقطع' : 'Play Swerve Audio'}
                    </button>
                  </div>
                </div>

                <div className="flex justify-center flex-row-reverse gap-3.5">
                  <button
                    onClick={() => showToast(lang === 'ar' ? '📥 جاري تحميل مونتاج الـ 10 دقائق المميز بصيغة MP4 وبدقة 4K!' : '📥 Downloading full 10-minutes MP4 cinematic highlights...', 'success')}
                    className="px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download size={13} /> {lang === 'ar' ? 'تحميل الفيديو 10 دقائق جاهز' : 'Download Complete Video'}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const shareTxt = lang === 'ar'
                        ? `🎥 صممت ملخصاً كروياً مميزاً مدته ${videoDuration} دقائق بصوت المعلق الرياضي عبر منصة ركلة حرة لكرة القدم!\nشاهد الإحصائيات والأخبار فوراً من متصفحك:\nhttps://ais-pre-ur6cnwaumi53ckyedtpjvr-936456950960.europe-west2.run.app`
                        : `🎥 Rendered a bespoke ${videoDuration}-minute match highlights reel! Check it out live.`;
                      navigator.clipboard.writeText(shareTxt);
                      showToast(lang === 'ar' ? '📋 تم نسخ وتجهيز رابط الفيديو لمشاركته مباشرة بمجموعات الواتساب!' : '📋 Video link copied and ready to share!', 'success');
                    }}
                    className="px-4 py-2.5 bg-slate-900 text-emerald-400 border border-emerald-950 hover:bg-slate-800 font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <Share2 size={13} /> {lang === 'ar' ? 'مشاركة رابط الفيديو' : 'Share Video Link'}
                  </button>
                </div>
              </div>
            )}
          </div>

        </div>
      )}

      {/* RETAIN MODAL WINDOW FOR SHARING CREATIVE PRODUCTS ("امكانية مشاركة العمل المصمم") */}
      {showShareModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#0b110e] border border-emerald-900/40 p-6 rounded-3xl max-w-md w-full space-y-4 text-right">
            
            <div className="flex justify-between items-center flex-row-reverse border-b border-emerald-950 pb-2">
              <h4 className="text-sm font-black text-white flex items-center gap-1.5 flex-row-reverse">
                <span>📢</span> {lang === 'ar' ? 'مشاركة وتوزيع التصميم المبتكر' : 'Dispatch AI Designed Work'}
              </h4>
              <button 
                onClick={() => setShowShareModal(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-300 leading-normal">
              {lang === 'ar' 
                ? 'لقد تم صياغة نص متكامل وبطاقة دعوة مخصصة للبوستر الرياضي الذي قمت بتصميمه، جاهز للإرسال فورا إلى مجموعات الواتساب ومجالس الكرة.'
                : 'Your customized invite template text has been formatted, optimized and tailored for WhatsApp and Slack.'}
            </p>

            {/* Preview Box */}
            <div className="p-3 bg-slate-950 rounded-xl border border-emerald-950/60 font-sans text-right">
              <p className="text-[10px] text-amber-500 font-bold mb-1">📋 {lang === 'ar' ? 'الرسالة الجاهزة للنشر:' : 'Formatted Message:'}</p>
              <p className="text-[10px] text-slate-400 select-all leading-relaxed whitespace-pre-line text-xs">
                {lang === 'ar' 
                  ? `🏅 مبادرة ركلة حرة - التصميم الإبداعي بالذكاء الاصطناعي:\n\n📌 العنوان: "${imagePrompt}"\n⏳ مدة صلاحية البوستر: [${imageDurationType === '24h' ? '24 ساعة ترويجية' : imageDurationType === '3days' ? '3 أيام نشطة' : 'دائم طوال الموسم'}]\n\nشاهد توقعات الساحة وإحصائيات الدوري بالتفصيل من متصفحك:\nhttps://ais-pre-ur6cnwaumi53ckyedtpjvr-936456950960.europe-west2.run.app`
                  : `🏆 Free Kick AI Studio Release:\n\n📌 Title: "${imagePrompt}"\n⏳ Term: [${imageDurationType}]\n\nFollow active neighborhood match fixtures now at:\nhttps://ais-pre-ur6cnwaumi53ckyedtpjvr-936456950960.europe-west2.run.app`}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3.5 pt-2">
              <button
                onClick={() => setShowShareModal(false)}
                className="w-full py-2.5 bg-slate-900 hover:bg-slate-850 text-slate-350 text-xs font-bold rounded-xl cursor-pointer"
              >
                {lang === 'ar' ? 'تراجع' : 'Close'}
              </button>
              
              <button
                onClick={executeShareAction}
                className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Clipboard size={13} /> {isCopied ? (lang === 'ar' ? 'تم نسخ النص!' : 'Copied!') : (lang === 'ar' ? 'نسخ ومشاركة الآن' : 'Copy and Dispatch')}
              </button>
            </div>

            <div className="text-center">
              <a
                href={`https://api.whatsapp.com/send?text=${encodeURIComponent(
                  lang === 'ar' 
                    ? `🏅 صممت بوستراً رياضياً رائعاً عبر الذكاء الاصطناعي لمنصة ركلة حرة!\n📌 العنوان: "${imagePrompt}"\nشاهد التفاصيل:\nhttps://ais-pre-ur6cnwaumi53ckyedtpjvr-936456950960.europe-west2.run.app`
                    : `🏅 Designed custom poster with Free Kick AI!\nhttps://ais-pre-ur6cnwaumi53ckyedtpjvr-936456950960.europe-west2.run.app`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="text-[10.5px] text-[#25D366] hover:underline font-bold inline-flex items-center gap-1"
              >
                🟢 {lang === 'ar' ? 'إرسال مباشر إلى تطبيق WhatsApp ↗' : 'Send directly to WhatsApp application ↗'}
              </a>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
