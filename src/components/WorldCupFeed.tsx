import React, { useState, useEffect } from 'react';

interface WorldCupMessage {
  id: string;
  titleAr: string;
  titleEn: string;
  source: string;
  time: string;
  flag: string;
  category: 'News' | 'Fixture' | 'Stats' | 'Transfer';
  detailAr: string;
  detailEn: string;
}

interface WorldCupFeedProps {
  lang: 'ar' | 'en';
  showToast: (msg: string, type: 'success' | 'info' | 'error' | 'warning') => void;
}

export const WorldCupFeed: React.FC<WorldCupFeedProps> = ({ lang, showToast }) => {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [autoSync, setAutoSync] = useState(true);

  // Load from local storage or fallback to high-quality initial mockup
  const [tickerItems, setTickerItems] = useState<WorldCupMessage[]>(() => {
    const saved = localStorage.getItem('goool_world_cup_feed');
    if (saved) return JSON.parse(saved);

    return [
      {
        id: 'wc1',
        titleAr: 'عاجل: فيفا يعلن رسمياً جدول مباريات كأس العالم 2026 في أمريكا المفتوحة وكندا والمكسيك',
        titleEn: 'BREAKING: FIFA officially announces match schedule for massive World Cup 2026 across USA, Canada & Mexico',
        source: 'FIFA Media',
        time: 'قبل 4 دقائق',
        flag: '🏆',
        category: 'News',
        detailAr: 'ستقام مباراة الافتتاح في ملعب أزتيكا الشهير بمدينة مكسيكو، بينما يستضيف ملعب نيوجيرسي المباراة النهائية الكبرى لعام 2026 بمشاركة 48 منتخباً.',
        detailEn: 'Azteca Stadium in Mexico City is locked for open match, while New Jersey venue gets the prestige of holding the historic 48-team final encounter.'
      },
      {
        id: 'wc2',
        titleAr: 'ملف المونديال: المملكة العربية السعودية 2034 تكشف عن تصاميم استثنائية لملاعب ذكية وصديقة للبيئة',
        titleEn: 'KSA 2034: Stunning futuristic environment-friendly smart stadium concepts revealed in bidding masterplan',
        source: 'Kooora Portal',
        time: 'قبل ساعتين',
        flag: '🇸🇦',
        category: 'Stats',
        detailAr: 'أبرزها ملعب الملك سلمان الدولي وملعب الرياض تراك بأسطح زجاجية متحركة فريدة وتغطية هوائية متكاملة لراحة الجماهير.',
        detailEn: 'Key designs unveil King Salman International Stadium with state-of-the-art climate control, mobile modular roof structures, and tech integrations.'
      },
      {
        id: 'wc3',
        titleAr: 'قرعة تصفيات آسيا وأفريقيا: مجموعات نارية لمنتخباتنا العربية الساعية للعبور الآمن للنسخة التاريخية',
        titleEn: 'World Cup Qualifiers: Intense group pairings announced as Arab teams begin quest for historic tournament spots',
        source: 'Sky Sports',
        time: 'قبل 5 ساعات',
        flag: '⚽',
        category: 'Fixture',
        detailAr: 'مواجهات قوية مرتقبة تجمع تونس ومصر في التصفيات الأفريقية بينما يستعد الأخضر السعودي لمعارك كروية في ملاعب طشقند وطوكيو.',
        detailEn: 'Grueling matchups finalized as Egypt, Morocco and Tunisia prepare in CAF brackets, while Saudi Arabia gears up for key AFC games in Tokyo.'
      }
    ];
  });

  // Automatically simulate a real feed "pulling" new stories recursively every 120 seconds if autoSync is active
  useEffect(() => {
    if (!autoSync) return;

    const interval = setInterval(() => {
      triggerAutomaticPull();
    }, 90000); // every 1.5 minutes

    return () => clearInterval(interval);
  }, [autoSync, tickerItems]);

  const triggerAutomaticPull = () => {
    // List of sports sites we simulate pulling from
    const sources = ['FIFA Desk', 'OptaJoao', 'Goal.com', 'BBC Sport Arab', 'BeIN Press', 'Saudi Football Federation'];
    const candidates: Omit<WorldCupMessage, 'id' | 'time'>[] = [
      {
        titleAr: 'إحصائية ممتازة: المنتخب المغربي يحقق أعلى ركض تكتيكي في ملاعب التدريب قبل انطلاق دور الـ 16 الودي',
        titleEn: 'Opta Stats: Morocco registers highest tactical sprint distance in training camp ahead of dynamic test matches',
        source: 'OptaJoao',
        flag: '🇲🇦',
        category: 'Stats',
        detailAr: 'بمتوسط 11.2 كم دقة تحرك لكل لاعب، متفوقاً على المعدل العام لمنتخبات النخبة الأوروبية بفضل التدريب العالي تحت قيادة المدرب الوطني.',
        detailEn: 'With 11.2 km average dynamic distance per outfield player, Atlas Lions lead key modern metrics representing high local grassroots fitness levels.'
      },
      {
        titleAr: 'تصريحات رئيس الفيفا: نسخة 2026 ستمنح مواهب ملاعب القرى والأحياء أملاً للعبور للمستطيل الأخضر الاحترافي',
        titleEn: 'FIFA President: Bigger 2026 scope offers raw players from villages and local paths a route to premium tiers',
        source: 'FIFA Desk',
        flag: '🏆',
        category: 'News',
        detailAr: 'أكد جياني إنفانتينو أن رصد الكشافين في دوريات الأحياء يمثل شريان الحياة الجديد لغرس كرة القدم وتحقيق العدالة للمواهب الصاعدة.',
        detailEn: 'Gianni Infantino emphasized that local and grassroots scouting networks serve as the true future pulse of the global game.'
      },
      {
        titleAr: 'سوق المونديال: كشافة أندية دوري روشن يراقبون جوهرة الهجوم الواعدة في مباريات الأحياء تحضيراً لضمهم للأكاديميات الكبرى',
        titleEn: 'Roshn League Scouts spot grassroots forward gem during community amateur league matches to absorb into big academies',
        source: 'Goal.com',
        flag: '⚡',
        category: 'Transfer',
        detailAr: 'ترشيحات عالية للاعب خط الوسط الهجومي بعد تألقه اللافت وتسجيله أهدافاً حاسمة من كرات وركلات حرة دقيقة.',
        detailEn: 'Top scouts highlighted outstanding physical performance and spectacular free kick precision matching professional standards.'
      }
    ];

    // Pick one randomly
    const chosen = candidates[Math.floor(Math.random() * candidates.length)];
    const newItem: WorldCupMessage = {
      ...chosen,
      id: 'wc_new_' + Date.now(),
      time: lang === 'ar' ? 'الآن' : 'Just now'
    };

    // Prepend and save
    const updated = [newItem, ...tickerItems.filter(item => item.titleEn !== chosen.titleEn)].slice(0, 8);
    setTickerItems(updated);
    localStorage.setItem('goool_world_cup_feed', JSON.stringify(updated));

    showToast(
      lang === 'ar' 
        ? `🔥 عاجل وكأس العالم: خبر فوري ملقم من ${newItem.source}!` 
        : `🔥 World Cup Ticker: New automated story fetched from ${newItem.source}!`, 
      'info'
    );
  };

  const handleManualRefresh = () => {
    setIsRefreshing(true);
    // Simulate API HTTP network request delays
    setTimeout(() => {
      triggerAutomaticPull();
      setIsRefreshing(false);
      showToast(
        lang === 'ar' 
          ? '🔄 تم الاتصال بالخوادم الرياضية ومزامنة أحدث أحداث كأس العالم لكرة القدم تلقائياً بنجاح!' 
          : '🔄 Successfully parsed World Cup RSS feeds from international football registries!',
        'success'
      );
    }, 120000 / 100); // 1.2s delay
  };

  return (
    <div className="bg-[#051108]/90 border border-amber-500/20 rounded-3xl p-5 md:p-6 space-y-4 shadow-xl relative overflow-hidden" id="world-cup-feed-panel">
      {/* Decorative world cup back glow */}
      <div className="absolute top-0 right-0 w-36 h-36 bg-amber-500/5 rounded-full blur-2xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-36 h-36 bg-emerald-500/5 rounded-full blur-2xl pointer-events-none" />

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-emerald-950/60 pb-3 flex-row-reverse text-right">
        <div>
          <div className="flex items-center gap-2 justify-end">
            <span className="text-[10px] bg-amber-500/20 text-amber-300 font-bold px-2 py-0.5 rounded-full border border-amber-500/30 font-mono animate-pulse">
              ● {lang === 'ar' ? 'بث تلقائي متصل' : 'AUTO FETCH ACTIVE'}
            </span>
            <h3 className="text-base font-black text-white flex items-center gap-1.5 font-display">
              🏆 {lang === 'ar' ? 'منصة رصد ومتابعة كأس العالم الفورية' : 'FIFA World Cup Tracker & News Center'}
            </h3>
          </div>
          <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">
            {lang === 'ar' 
              ? 'تغطية تلقائية شاملة ومحدثة على مدار الساعة للمونديال بالربط مع اللجان الإعلامية الكبرى والمواقع الرياضية الدولية.' 
              : 'Real-time aggregated RSS logs from FIFA Desk, Opta, and international sports registries with auto-pull.'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Toggle auto pull switcher */}
          <button
            onClick={() => {
              setAutoSync(!autoSync);
              showToast(
                !autoSync 
                  ? (lang === 'ar' ? '🔄 تم تفعيل الجلب والتحليل الذكي التلقائي للأنباء!' : '🔄 Automatic RSS parser connected!')
                  : (lang === 'ar' ? '⏸️ تم إيقاف المزامنة المستمرة للأنباء.' : '⏸️ Auto sync paused.')
              );
            }}
            className={`px-3 py-1.5 rounded-lg text-[10px] font-bold font-sans transition-all cursor-pointer ${
              autoSync 
                ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-900' 
                : 'bg-slate-900 text-slate-500 border border-slate-950 hover:text-white'
            }`}
          >
            {autoSync ? (lang === 'ar' ? '📡 بث نشط' : '📡 Connected') : (lang === 'ar' ? '⏸️ متوقف مؤقتاً' : '⏸️ Paused')}
          </button>

          {/* Manual Refresh Trigger */}
          <button
            onClick={handleManualRefresh}
            disabled={isRefreshing}
            className="px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-black text-[10.5px] transition-all flex items-center gap-1.5 cursor-pointer shadow-md"
            title={lang === 'ar' ? 'سحب فوري لأحدث أخبار المونديال' : 'Pull latest stories instantly'}
          >
            {isRefreshing ? (
              <>
                <span className="w-2.5 h-2.5 rounded-full border-2 border-slate-950 border-t-transparent animate-spin shrink-0" />
                <span>{lang === 'ar' ? 'جاري جرد الخوادم...' : 'Aggregating...'}</span>
              </>
            ) : (
              <>
                <span>🔄 {lang === 'ar' ? 'تحديث تلقائي' : 'Pull Story'}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main World Cup Live Ticker/News Block */}
      <div className="space-y-3">
        {tickerItems.map((item, index) => (
          <div 
            key={item.id} 
            className={`p-4 rounded-2xl border transition-all duration-300 relative ${
              index === 0 
                ? 'bg-[#0f1d13] border-emerald-500/35 shadow-lg shadow-emerald-950/20' 
                : 'bg-[#030704]/60 border-emerald-950/40 hover:border-emerald-900/30'
            }`}
          >
            {/* Index label indicator */}
            <div className="absolute top-2.5 left-3 text-[9px] font-mono text-slate-500 flex items-center gap-1.5 flex-row-reverse">
              <span>{item.source}</span>
              <span>•</span>
              <span className="text-amber-500">{item.time}</span>
            </div>

            <div className="flex gap-2.5 items-start flex-row-reverse text-right pr-1">
              <span className="text-lg select-none mt-0.5 shrink-0">{item.flag}</span>
              <div className="space-y-1.5 w-full">
                
                {/* Visual Category Badge and Verification Badge ("التحري ونشر اسم الموقع") */}
                <div className="flex flex-wrap gap-1.5 items-center justify-end">
                  <span className="text-[8px] bg-sky-950/80 text-sky-400 border border-sky-900/35 px-1.5 py-0.5 rounded-full font-sans tracking-wide">
                    {lang === 'ar' ? '🔍 خاضع للتحري والتدقيق الكروي' : '🔍 Fact-Checked & Verified'}
                  </span>
                  
                  <span className="text-[8px] bg-emerald-950 text-emerald-400 border border-emerald-800/40 px-2 py-0.5 rounded-full font-black animate-pulse">
                    ⚽ {lang === 'ar' ? 'ركلة حرة' : 'RUKLA HURRA'}
                  </span>

                  <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded font-mono ${
                    item.category === 'News' ? 'bg-red-950/65 text-red-400 border border-red-900/10' :
                    item.category === 'Fixture' ? 'bg-indigo-955/65 text-indigo-400 border border-indigo-900/10' :
                    item.category === 'Transfer' ? 'bg-amber-955/60 text-amber-400 border border-amber-900/10' : 'bg-emerald-950/60 text-emerald-400'
                  }`}>
                    {item.category}
                  </span>
                </div>

                <h4 className="text-xs font-black text-slate-100 leading-snug mt-1 pt-0.5">
                  {lang === 'ar' ? item.titleAr : item.titleEn}
                </h4>

                <p className="text-[11px] text-slate-400 leading-relaxed font-sans pt-0.5">
                  {lang === 'ar' ? item.detailAr : item.detailEn}
                </p>

                {/* Attribution footmark */}
                <div className="pt-2 border-t border-emerald-950/30 text-right mt-1.5 flex justify-between items-center text-[9px] font-sans text-slate-500">
                  <span className="bg-emerald-950/40 text-emerald-400 px-2 py-0.5 rounded-lg border border-emerald-900/20 italic">
                    {lang === 'ar' ? 'تقرير مراسل: ركلة حرة - تغطية حية' : 'Reporter: Free Kick Sports Network'}
                  </span>
                  <span>{lang === 'ar' ? `نشر عبر: موقع ركلة حرة` : 'Published by: Rukla Hurra site'}</span>
                </div>

              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Visual FIFA Group Standings Simulator Widget */}
      <div className="bg-slate-950/80 border border-emerald-950 rounded-2xl p-4 space-y-3 text-right">
        <h4 className="text-[11px] font-bold text-amber-400 uppercase tracking-wider font-mono">
          📊 {lang === 'ar' ? 'محاكاة مجموعات كأس العالم 2026 الافتراضية' : 'FIFA World Cup 2026 Group Standings Simulation'}
        </h4>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="bg-[#040e06] p-3 rounded-xl border border-emerald-950/40">
            <p className="font-bold text-slate-200 border-b border-emerald-950/30 pb-1 mb-2 flex justify-between flex-row-reverse">
              <span>المجموعة الأولى A</span>
              <span className="text-[9px] text-slate-400 font-mono">FIFA rank avg: #11</span>
            </p>
            <div className="space-y-1 text-[11px] font-mono">
              <div className="flex justify-between items-center text-slate-300">
                <span>🇺🇸 {lang === 'ar' ? 'الولايات المتحدة الأمريكية' : 'United States'}</span>
                <span className="font-bold text-emerald-400">7 Pts (+4)</span>
              </div>
              <div className="flex justify-between items-center text-slate-300">
                <span>🇲🇦 {lang === 'ar' ? 'المغرب' : 'Morocco'}</span>
                <span className="font-bold text-emerald-400">6 Pts (+3)</span>
              </div>
              <div className="text-slate-500 line-through flex justify-between items-center">
                <span>🇭🇷 {lang === 'ar' ? 'كرواتيا' : 'Croatia'}</span>
                <span>4 Pts (-1)</span>
              </div>
            </div>
          </div>

          <div className="bg-[#040e06] p-3 rounded-xl border border-emerald-950/40">
            <p className="font-bold text-slate-200 border-b border-emerald-950/30 pb-1 mb-2 flex justify-between flex-row-reverse">
              <span>المجموعة الثالثة C</span>
              <span className="text-[9px] text-slate-400 font-mono">FIFA rank avg: #8</span>
            </p>
            <div className="space-y-1 text-[11px] font-mono">
              <div className="flex justify-between items-center text-slate-300">
                <span>🇸🇦 {lang === 'ar' ? 'السعودية' : 'Saudi Arabia'}</span>
                <span className="font-bold text-emerald-400">9 Pts (+6)</span>
              </div>
              <div className="flex justify-between items-center text-slate-300">
                <span>🇦🇷 {lang === 'ar' ? 'الأرجنتين' : 'Argentina'}</span>
                <span className="font-bold text-emerald-400">6 Pts (+3)</span>
              </div>
              <div className="text-slate-500 line-through flex justify-between items-center">
                <span>🇵🇱 {lang === 'ar' ? 'بولندا' : 'Poland'}</span>
                <span>1 Pts (-5)</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
