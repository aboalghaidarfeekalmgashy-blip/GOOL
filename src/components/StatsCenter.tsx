import React, { useState } from 'react';
import { Player, Team } from '../types';
import { Trophy, Award, Target, Shield, Heart, HelpCircle, ArrowUpRight } from 'lucide-react';

interface StatsCenterProps {
  players: Player[];
  teams: Team[];
  lang: 'ar' | 'en';
}

export const StatsCenter: React.FC<StatsCenterProps> = ({ players, teams, lang }) => {
  const [activeLeaderboard, setActiveLeaderboard] = useState<'goals' | 'assists' | 'clean' | 'fair'>('goals');

  // Compute stats lists
  const topScorers = [...players].sort((a, b) => b.goals - a.goals || b.rating - a.rating).slice(0, 10);
  const topAssistors = [...players].sort((a, b) => b.assists - a.assists || b.rating - a.rating).slice(0, 10);
  const topCleanSheets = [...players].sort((a, b) => {
    const aClean = a.cleanSheets || 0;
    const bClean = b.cleanSheets || 0;
    return bClean - aClean || b.rating - a.rating;
  }).slice(0, 10);

  // Fair Play (Lowest total cards: yellow = 1pt, red = 3pt)
  const fairPlayTeams = [...teams].map(t => {
    const penaltyPoints = (t.stats.yellowCards || 0) * 1 + (t.stats.redCards || 0) * 3;
    return { ...t, penaltyPoints };
  }).sort((a, b) => a.penaltyPoints - b.penaltyPoints);

  // Max score for relative percentages
  const maxGoals = topScorers[0]?.goals || 1;
  const maxAssists = topAssistors[0]?.assists || 1;
  const maxCleans = topCleanSheets[0]?.cleanSheets || 1;

  return (
    <div className="bg-[#040a05]/90 border border-emerald-500/10 p-6 md:p-8 rounded-3xl space-y-6 shadow-xl" id="league-stats-center">
      
      {/* Visual Header Block */}
      <div className="border-b border-emerald-950 pb-5 flex flex-col md:flex-row justify-between items-center gap-4 text-center md:text-right flex-row-reverse">
        <div>
          <h2 className="text-xl font-black text-white flex items-center justify-center md:justify-end gap-2 text-right">
            🏆 {lang === 'ar' ? 'مركز إحصائيات وأرقام البطولة الرسمية' : 'Tournament Leaders & Playmaker Stats'}
          </h2>
          <p className="text-[11px] text-slate-400 mt-1">
            {lang === 'ar' 
              ? 'متابعة مباشرة ومحدثة لمتصدري الهدافين وصناع اللعب والمدافعين الأكثر انضباطاً وتأثيراً بالأحياء.'
              : 'Live performance audit of local village leagues. Tracks top playmakers, strikers, and defensive walls.'}
          </p>
        </div>

        {/* Quick stat switchers tab list */}
        <div className="flex bg-[#030604] border border-emerald-950 p-1.5 rounded-2xl gap-1">
          <button
            onClick={() => setActiveLeaderboard('goals')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${activeLeaderboard === 'goals' ? 'bg-emerald-500 text-slate-950 font-black shadow' : 'text-slate-400 hover:text-white'}`}
          >
            ⚽ {lang === 'ar' ? 'الهدافين' : 'Goals'}
          </button>
          <button
            onClick={() => setActiveLeaderboard('assists')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${activeLeaderboard === 'assists' ? 'bg-emerald-500 text-slate-950 font-black' : 'text-slate-400 hover:text-white'}`}
          >
            👟 {lang === 'ar' ? 'صناع اللعب' : 'Assists'}
          </button>
          <button
            onClick={() => setActiveLeaderboard('clean')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${activeLeaderboard === 'clean' ? 'bg-emerald-500 text-slate-950 font-black' : 'text-slate-400 hover:text-white'}`}
          >
            🧤 {lang === 'ar' ? 'نظافة الشباك' : 'Clean Sheets'}
          </button>
          <button
            onClick={() => setActiveLeaderboard('fair')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${activeLeaderboard === 'fair' ? 'bg-amber-500 text-slate-950 font-black' : 'text-slate-400 hover:text-white'}`}
          >
            🛡️ {lang === 'ar' ? 'اللعب النظيف' : 'Fair Play'}
          </button>
        </div>
      </div>

      {/* Grid: 2/3 Leaderboard view + 1/3 Team ratings */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Interactive leaderboards (2/3) */}
        <div className="lg:col-span-2 space-y-4">
          
          {/* Active Leaders container */}
          <div className="bg-[#030604]/80 border border-emerald-950 p-5 rounded-2xl text-right">
            
            {activeLeaderboard === 'goals' && (
              <div className="space-y-4">
                <p className="text-xs font-black text-emerald-400 uppercase tracking-wider border-b border-emerald-950 pb-2">{lang === 'ar' ? 'ترتيب هدافي الدوري العام' : 'Top Strikers & Golden Boot Standings'}</p>
                <div className="space-y-3.5">
                  {topScorers.map((pl, idx) => (
                    <div key={pl.id} className="group flex justify-between items-center flex-row-reverse text-right bg-slate-950/40 p-3 rounded-2xl border border-emerald-950/60 hover:border-emerald-500/20 transition-all">
                      <div className="flex items-center gap-3.5 justify-end">
                        <span className="text-sm font-black text-slate-500 w-5">#{idx + 1}</span>
                        <img src={pl.photo} className="w-10 h-10 rounded-full object-cover border border-emerald-900/30" />
                        <div>
                          <h4 className="text-xs font-bold text-slate-100">{pl.name}</h4>
                          <span className="text-[10px] text-slate-400">{pl.currentTeamName} • {pl.position}</span>
                        </div>
                      </div>

                      {/* Stat bar */}
                      <div className="flex items-center gap-4 flex-1 max-w-xs md:max-w-md px-4">
                        <div className="w-full bg-emerald-950/40 h-2 rounded-full overflow-hidden">
                          <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${(pl.goals / maxGoals) * 100}%` }} />
                        </div>
                        <span className="text-sm font-black text-emerald-400 font-mono shrink-0">{pl.goals}⚽</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeLeaderboard === 'assists' && (
              <div className="space-y-4">
                <p className="text-xs font-black text-emerald-400 uppercase tracking-wider border-b border-emerald-950 pb-2">{lang === 'ar' ? 'صناع الألعاب وصناع البسمة بالبطولة' : 'Top Playmaking Architects'}</p>
                <div className="space-y-3.5">
                  {topAssistors.map((pl, idx) => (
                    <div key={pl.id} className="group flex justify-between items-center flex-row-reverse text-right bg-slate-950/40 p-3 rounded-2xl border border-emerald-950/60 hover:border-emerald-500/20 transition-all">
                      <div className="flex items-center gap-3.5 justify-end">
                        <span className="text-sm font-black text-slate-500 w-5">#{idx + 1}</span>
                        <img src={pl.photo} className="w-10 h-10 rounded-full object-cover border border-emerald-900/30" />
                        <div>
                          <h4 className="text-xs font-bold text-slate-100">{pl.name}</h4>
                          <span className="text-[10px] text-slate-400">{pl.currentTeamName} • {pl.position}</span>
                        </div>
                      </div>

                      {/* Stat bar */}
                      <div className="flex items-center gap-4 flex-1 max-w-xs md:max-w-md px-4">
                        <div className="w-full bg-cyan-950/40 h-2 rounded-full overflow-hidden">
                          <div className="bg-cyan-400 h-full rounded-full" style={{ width: `${(pl.assists / maxAssists) * 100}%` }} />
                        </div>
                        <span className="text-sm font-black text-cyan-300 font-mono shrink-0">{pl.assists}👟</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeLeaderboard === 'clean' && (
              <div className="space-y-4">
                <p className="text-xs font-black text-emerald-400 uppercase tracking-wider border-b border-emerald-950 pb-2">{lang === 'ar' ? 'الحارس القفاز الذهبي (نظافة الشباك)' : 'Golden Gloves & Clean Sheet Leaders'}</p>
                <div className="space-y-3.5">
                  {topCleanSheets.map((pl, idx) => {
                    const cleanVal = pl.cleanSheets || 0;
                    return (
                      <div key={pl.id} className="group flex justify-between items-center flex-row-reverse text-right bg-slate-950/40 p-3 rounded-2xl border border-emerald-950/60 hover:border-emerald-500/20 transition-all">
                        <div className="flex items-center gap-3.5 justify-end">
                          <span className="text-sm font-black text-slate-500 w-5">#{idx + 1}</span>
                          <img src={pl.photo} className="w-10 h-10 rounded-full object-cover border border-emerald-900/30" />
                          <div>
                            <h4 className="text-xs font-bold text-slate-100">{pl.name}</h4>
                            <span className="text-[10px] text-slate-400">{pl.currentTeamName} • {pl.position}</span>
                          </div>
                        </div>

                        {/* Stat bar */}
                        <div className="flex items-center gap-4 flex-1 max-w-xs md:max-w-md px-4">
                          <div className="w-full bg-slate-800/50 h-2 rounded-full overflow-hidden">
                            <div className="bg-amber-400 h-full rounded-full" style={{ width: `${(cleanVal / Math.max(1, maxCleans)) * 100}%` }} />
                          </div>
                          <span className="text-sm font-black text-amber-300 font-mono shrink-0">{cleanVal}🧤</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {activeLeaderboard === 'fair' && (
              <div className="space-y-4">
                <p className="text-xs font-black text-amber-400 uppercase tracking-wider border-b border-emerald-950 pb-2">{lang === 'ar' ? 'سجل الأخلاق وبطاقات اللعب النظيف للفرق' : 'Fair Play & Cleanest Team Standings'}</p>
                <div className="space-y-3">
                  {fairPlayTeams.map((t, idx) => (
                    <div key={t.id} className="flex justify-between items-center bg-slate-950/60 border border-emerald-950 p-3.5 rounded-xl flex-row-reverse text-right">
                      <div className="flex items-center gap-3 justify-end">
                        <span className="text-sm w-5 font-bold text-slate-500">#{idx + 1}</span>
                        <span className="text-2xl filter drop-shadow">{t.logo}</span>
                        <div>
                          <h4 className="text-xs font-bold text-slate-200">{t.name}</h4>
                          <span className="text-[10px] text-slate-500">{lang === 'ar' ? 'أخطاء إنضباطية قليلة' : 'Strict sportsmanship standards'}</span>
                        </div>
                      </div>

                      {/* Penalty tally */}
                      <div className="flex gap-4 items-center">
                        <div className="bg-amber-600/10 border border-amber-500/20 text-amber-400 text-[10px] font-mono px-2.5 py-1 rounded-lg">
                          🟨 {t.stats.yellowCards} {lang === 'ar' ? 'صفراء' : 'Yellow'}
                        </div>
                        <div className="bg-red-600/10 border border-red-500/20 text-red-450 text-[10px] font-mono px-2.5 py-1 rounded-lg">
                          🟥 {t.stats.redCards} {lang === 'ar' ? 'حمراء' : 'Red'}
                        </div>
                        <span className="text-xs font-bold text-slate-400 font-mono shrink-0">PTS: {t.penaltyPoints}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>

        </div>

        {/* Right Column: Special award notes & general stats facts (1/3) */}
        <div className="space-y-6 text-right">
          
          {/* Fun facts stats */}
          <div className="bg-[#030604] border border-emerald-950 rounded-2xl p-5 space-y-4 text-right">
            <h4 className="text-xs font-black text-emerald-400 uppercase tracking-wider border-b border-emerald-950 pb-2">
              📊 {lang === 'ar' ? 'إجماليات البطولة الكشفية' : 'Tournament Telemetry Recap'}
            </h4>

            <div className="space-y-3 font-sans">
              <div className="bg-emerald-900/10 p-3 rounded-xl flex justify-between items-center flex-row-reverse">
                <span className="text-xs text-slate-400">{lang === 'ar' ? 'إجمالي الأندية المشاركة' : 'Total Seeded Teams'}</span>
                <span className="text-base font-black text-slate-100 font-mono">{teams.length} 🏟️</span>
              </div>
              <div className="bg-emerald-900/10 p-3 rounded-xl flex justify-between items-center flex-row-reverse">
                <span className="text-xs text-slate-400">{lang === 'ar' ? 'إجمالي اللاعبين المعتمدين' : 'Active Registered Squads'}</span>
                <span className="text-base font-black text-slate-100 font-mono">{players.length} 🏃</span>
              </div>
              <div className="bg-emerald-900/10 p-3 rounded-xl flex justify-between items-center flex-row-reverse">
                <span className="text-xs text-slate-400">{lang === 'ar' ? 'متوسط الأهداف لكل مباراة' : 'Average Goal Rate'}</span>
                <span className="text-base font-black text-emerald-400 font-mono">2.8 ⚽</span>
              </div>
            </div>
          </div>

          {/* Local Patrons Banner */}
          <div className="bg-gradient-to-br from-amber-950/20 to-[#030604] border border-amber-500/20 rounded-2xl p-5 space-y-3">
            <h5 className="text-[12px] font-black text-amber-400 flex items-center justify-end gap-1.5 flex-row-reverse font-mono uppercase">
              ⭐ {lang === 'ar' ? 'جائزة الكابتن عبد اللطيف الفخري السنوية' : 'Annual Golden Talent Award nomination'}
            </h5>
            <p className="text-[10.5px] text-slate-350 leading-relaxed font-sans">
              {lang === 'ar'
                ? 'تُمنح هذه الجائزة السنوية بالتعاون مع لجنة المنظمين والداعمين للشخصيات واللاعبين الأكثر تميزًا رياضياً وأخلاقياً طوال الموسم الرياضي بالأحياء المقاومة.'
                : 'Granted in unison with local neighborhood sports patrons. Celebrates highest goal scorer & fairest playing roster.'}
            </p>
          </div>

        </div>

      </div>

    </div>
  );
};
