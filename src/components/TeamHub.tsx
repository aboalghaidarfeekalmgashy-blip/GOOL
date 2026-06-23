import React, { useState, useEffect } from 'react';
import { Team, Match, Player } from '../types';
import { ArrowLeft, Clock, TrendingUp, Users, Target, Shield, MapPin, Sparkles, Trophy, Award, Landmark } from 'lucide-react';

interface TeamHubProps {
  team: Team;
  allMatches: Match[];
  allPlayers: Player[];
  lang: 'ar' | 'en';
  onClose: () => void;
  showToast: (msg: string, type: 'success' | 'info' | 'error' | 'warning') => void;
}

interface ProjectedMatch {
  matchIndex: number;
  opponentName: string;
  opponentLogo: string;
  winChance: number;
  drawChance: number;
  lossChance: number;
  predictedOutcome: 'W' | 'D' | 'L';
  projectedPointsAwarded: number;
  difficulty: 'Easy' | 'Medium' | 'Hard';
}

export const TeamHub: React.FC<TeamHubProps> = ({
  team,
  allMatches,
  allPlayers,
  lang,
  onClose,
  showToast,
}) => {
  const [loading, setLoading] = useState(false);
  const [simulationDetail, setSimulationDetail] = useState<string>('');

  // Find squad members belonging to this team
  const squad = allPlayers.filter((p) => p.currentTeamId === team.id || p.currentTeamName === team.name);

  // Filter recent games of this team
  const recentMatches = allMatches.filter(
    (m) =>
      (m.homeTeamId === team.id || m.awayTeamId === team.id) &&
      m.status === 'FT'
  ).slice(0, 5);

  // Compute Predictive Analytics for the next 5 Matches
  const [projections, setProjections] = useState<ProjectedMatch[]>([]);
  const [projectedTotalPoints, setProjectedTotalPoints] = useState<number>(team.points);

  useEffect(() => {
    // Generate deterministic yet custom analytic predictions based on recent form and goals
    const winRatio = team.stats.wins / Math.max(1, team.stats.wins + team.stats.draws + team.stats.losses);
    const goalsAvg = (team.stats.goalsScored - team.stats.goalsConceded) / Math.max(1, team.stats.wins + team.stats.losses);

    // List of simulated local competitors to play against
    const possibleOpponents = [
      { nameAr: 'نادي مهد الذهب الفخري', nameEn: 'Mahad Gold Elite', logo: '⭐' },
      { nameAr: 'فرسان نجد الشعبي', nameEn: 'Najd Grassroots', logo: '🐎' },
      { nameAr: 'عميد الصحراء الرياضي', nameEn: 'Deanship Desert', logo: '🌴' },
      { nameAr: 'طوق الياسمين', nameEn: 'Yasmine Stars FC', logo: '🌸' },
      { nameAr: 'صقور الخليج المحلية', nameEn: 'Gulf Falcons', logo: '🦅' },
    ];

    let currentPoints = team.points;
    const computedProjections: ProjectedMatch[] = Array.from({ length: 5 }).map((_, idx) => {
      // Slighly adjust chances per match model
      const opponent = possibleOpponents[idx % possibleOpponents.length];
      
      // Base chances modified by goalsAvg and winRatio
      let winChance = Math.min(85, Math.max(15, Math.round(50 + winRatio * 20 + goalsAvg * 5 - idx * 3)));
      let lossChance = Math.min(75, Math.max(10, Math.round(25 - winRatio * 15 - goalsAvg * 4 + idx * 2)));
      let drawChance = 100 - winChance - lossChance;

      let outcome: 'W' | 'D' | 'L' = 'D';
      let pts = 1;
      if (winChance > 48 && winChance > lossChance) {
        outcome = 'W';
        pts = 3;
      } else if (lossChance > 45 && lossChance > winChance) {
        outcome = 'L';
        pts = 0;
      }

      currentPoints += pts;

      const difficulty: 'Easy' | 'Medium' | 'Hard' = 
        winChance > 60 ? 'Easy' : winChance < 38 ? 'Hard' : 'Medium';

      return {
        matchIndex: idx + 1,
        opponentName: lang === 'ar' ? opponent.nameAr : opponent.nameEn,
        opponentLogo: opponent.logo,
        winChance,
        drawChance,
        lossChance,
        predictedOutcome: outcome,
        projectedPointsAwarded: pts,
        difficulty
      };
    });

    setProjections(computedProjections);
    setProjectedTotalPoints(currentPoints);

    // Compute descriptive summary aligned with team profile
    const summaryAr = `عبر خوارزمية GOOOL الكشفية لبيانات الأحياء، يتوقع تسجيل مسار تصاعدي لنادي ${team.name} بمعدل فوز يزيد عن ${Math.round(winRatio * 100)}% بفضل التكتيك العالي والتواؤم مع المهاجمين. التوقعات تشير إلى حصد حوالي ${currentPoints - team.points} نقاط إضافية في الـ 5 مباريات القادمة.`;
    const summaryEn = `Based on GOOOL's customized sports analytics node, ${team.name} is forecasted with an upward performance trend (Win-Rate of ~${Math.round(winRatio * 100)}%). Expected to bag approx. ${currentPoints - team.points} new points over the next 5 local match fixtures.`;
    setSimulationDetail(lang === 'ar' ? summaryAr : summaryEn);
  }, [team, lang]);

  return (
    <div className="bg-[#040e06]/95 border border-emerald-500/20 p-6 md:p-8 rounded-3xl space-y-8 shadow-2xl relative overflow-hidden" id="team-hub-details-viewport">
      {/* Visual glowing design features */}
      <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 left-10 w-48 h-48 bg-amber-500/5 rounded-full blur-3xl pointer-events-none animate-pulse" />

      {/* Main Team Profile Branding Block */}
      <div className="flex flex-col md:flex-row gap-6 items-center justify-between border-b border-emerald-950 pb-6 relative z-10">
        <div className="flex flex-col md:flex-row gap-5 items-center text-center md:text-right flex-row-reverse">
          <span className="text-6xl md:text-7xl filter drop-shadow select-none">{team.logo}</span>
          <div className="space-y-1">
            <div className="flex items-center gap-2 justify-center md:justify-end">
              <span className="bg-amber-500/20 text-amber-300 font-bold text-[10px] px-2 py-0.5 rounded-full border border-amber-500/30 font-mono">
                #{team.standingsPos} {lang === 'ar' ? 'بترتيب الدوري الرياضي' : 'In League Standings'}
              </span>
              <h2 className="text-2xl font-black text-white font-display uppercase tracking-tight">{team.name}</h2>
            </div>
            <p className="text-xs text-slate-400 font-sans">
              📍 {lang === 'ar' ? `الملعب الرسمي: ${team.stadium}` : `Stadium: ${team.stadium}`}
              <span className="mx-2 text-emerald-800">•</span>
              📅 {lang === 'ar' ? `تأسس عام: ${team.founded}` : `Founded: ${team.founded}`}
            </p>
            <p className="text-xs text-emerald-400 font-bold">
              👔 {lang === 'ar' ? `المدير الفني: الكابتن ${team.coach}` : `Head Coach: Coach ${team.coach}`}
            </p>
          </div>
        </div>

        {/* Highlight Stats Dashboard cards */}
        <div className="flex gap-3 text-center">
          <div className="bg-slate-950/60 border border-emerald-950 px-4 py-3 rounded-2xl">
            <span className="text-xs text-slate-500 block">{lang === 'ar' ? 'النقاط الحالية' : 'Current Pts'}</span>
            <span className="text-xl font-black text-emerald-400 font-mono">{team.points}</span>
          </div>
          <div className="bg-slate-950/60 border border-emerald-950 px-4 py-3 rounded-2xl">
            <span className="text-xs text-slate-500 block">{lang === 'ar' ? 'الأهداف +/-' : 'Goal Diff'}</span>
            <span className="text-xl font-black text-slate-100 font-mono">{team.goalsDiff}</span>
          </div>
          <div className="bg-slate-950/60 border border-emerald-950 px-4 py-3 rounded-2xl">
            <span className="text-xs text-slate-500 block">{lang === 'ar' ? 'قوام الفريق' : 'Sqt Size'}</span>
            <span className="text-xl font-black text-amber-300 font-mono">{squad.length}</span>
          </div>
        </div>
      </div>

      {/* Grid: 2/3 Analysis + Predictive Analytics & 1/3 Squad list */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 relative z-10">
        
        {/* Left Column: Analytics & Form (2/3) */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Predictive Analytics panel */}
          <div className="bg-[#030604] border border-amber-500/20 p-5 rounded-3xl space-y-4 shadow-xl">
            <div className="flex justify-between items-start md:items-center gap-3 border-b border-emerald-950 pb-3 flex-row-reverse text-right">
              <div>
                <h3 className="text-sm font-black text-amber-400 flex items-center gap-1.5 justify-end font-mono">
                  📊 {lang === 'ar' ? 'التحليلات التنبؤية ومسار النقاط المستقبلي (الخمس جولات القادمة)' : 'PREDICTIVE ANALYTICS & POINTS PROJECTION'}
                </h3>
                <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">
                  {lang === 'ar' 
                    ? 'الأداء والمسار الفني المتوقع بناءً على التاريخ الإجمالي للمواجهات ومتوسط الأهداف ونسب الاستحواذ.' 
                    : 'Expected points path in next 5 local matches using historical form multipliers and performance telemetry.'}
                </p>
              </div>

              {/* Badges */}
              <div className="bg-amber-500/10 text-amber-300 border border-amber-500/20 px-3 py-1 rounded-xl text-center">
                <span className="text-[9px] block text-slate-400 uppercase tracking-widest">{lang === 'ar' ? 'النقاط المتوقعة' : 'Projected Pts'}</span>
                <span className="text-sm font-black font-mono">{projectedTotalPoints}</span>
              </div>
            </div>

            {/* Simulated Forecast list table */}
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-right">
                <thead>
                  <tr className="text-slate-500 font-bold border-b border-emerald-950 pb-2">
                    <th className="pb-2 pl-3 text-left">{lang === 'ar' ? 'الصعوبة' : 'Match Diff'}</th>
                    <th className="pb-2 text-center">{lang === 'ar' ? 'النتيجة المتوقعة' : 'Forecast Outcome'}</th>
                    <th className="pb-2 text-center">{lang === 'ar' ? 'احتمال فوز / تعادل / خسارة' : 'Chance metrics (W / D / L)'}</th>
                    <th className="pb-2 text-right">{lang === 'ar' ? 'المنافس القادم' : 'Simulated Fixture'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-emerald-950/40 font-sans">
                  {projections.map((proj) => (
                    <tr key={proj.matchIndex} className="hover:bg-emerald-950/10">
                      
                      {/* Difficulty */}
                      <td className="py-3 pl-3 text-left">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          proj.difficulty === 'Easy' ? 'bg-emerald-950 text-emerald-400 border border-emerald-900/30' :
                          proj.difficulty === 'Medium' ? 'bg-amber-950 text-amber-400 border border-amber-900/30' :
                          'bg-red-950 text-red-400 border border-red-900/30'
                        }`}>
                          {lang === 'ar' 
                            ? (proj.difficulty === 'Easy' ? 'سهل' : proj.difficulty === 'Medium' ? 'متوسط' : 'صعب')
                            : proj.difficulty
                          }
                        </span>
                      </td>

                      {/* Forecast Outcome */}
                      <td className="py-3 text-center">
                        <div className="inline-flex items-center gap-1">
                          <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black ${
                            proj.predictedOutcome === 'W' ? 'bg-emerald-500 text-slate-950' :
                            proj.predictedOutcome === 'D' ? 'bg-amber-500 text-slate-950' :
                            'bg-red-500 text-white'
                          }`}>
                            {proj.predictedOutcome}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            {proj.predictedOutcome === 'W' ? (lang === 'ar' ? '+3 نقاط' : '+3 Pts') :
                             proj.predictedOutcome === 'D' ? (lang === 'ar' ? 'نقطة واحدة' : '+1 Pt') : (lang === 'ar' ? '0 نقطة' : '0 Pts')
                            }
                          </span>
                        </div>
                      </td>

                      {/* Chance Meter Bar */}
                      <td className="py-3 text-center max-w-sm">
                        <div className="space-y-1 px-4">
                          <div className="flex h-1.5 rounded-full overflow-hidden bg-emerald-950/60 border border-emerald-900/10">
                            <div className="bg-emerald-500" style={{ width: `${proj.winChance}%` }} title={`Win: ${proj.winChance}%`} />
                            <div className="bg-amber-500" style={{ width: `${proj.drawChance}%` }} title={`Draw: ${proj.drawChance}%`} />
                            <div className="bg-red-500" style={{ width: `${proj.lossChance}%` }} title={`Loss: ${proj.lossChance}%`} />
                          </div>
                          
                          <div className="flex justify-between text-[9px] text-slate-500 font-mono">
                            <span>L: {proj.lossChance}%</span>
                            <span>D: {proj.drawChance}%</span>
                            <span>W: {proj.winChance}%</span>
                          </div>
                        </div>
                      </td>

                      {/* Opponent */}
                      <td className="py-3 font-semibold text-slate-200">
                        <div className="flex items-center gap-2 justify-end">
                          <span className="text-[10px] text-slate-400 font-mono">الجولة {proj.matchIndex}</span>
                          <span>{proj.opponentName}</span>
                          <span className="text-base select-none">{proj.opponentLogo}</span>
                        </div>
                      </td>

                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* AI Summary report */}
            <div className="bg-[#051109] border border-emerald-950/60 p-4 rounded-2xl flex items-start gap-3 flex-row-reverse text-right mt-2">
              <span className="text-lg">✨</span>
              <div className="space-y-1">
                <span className="text-[10px] text-amber-400 uppercase tracking-wider font-mono font-bold flex items-center gap-1 justify-end flex-row-reverse">
                  <Sparkles size={11} /> {lang === 'ar' ? 'توصيات الكشافة والتحليلات' : 'Predictive Scout Recommendations'}
                </span>
                <p className="text-[11px] text-slate-350 leading-relaxed font-sans">
                  {simulationDetail}
                </p>
              </div>
            </div>

          </div>

          {/* Form and historical goals recap */}
          <div className="bg-slate-950/40 border border-emerald-950 p-5 rounded-3xl space-y-4">
            <h4 className="text-xs font-black text-slate-200 uppercase tracking-widest text-right">
              📈 {lang === 'ar' ? 'السجل التاريخي ونشاط المواجهات الأخير' : 'Recent Form & Goal Allocations'}
            </h4>

            {/* Standard stat dials */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div className="bg-emerald-950/10 border border-emerald-950/40 p-4 rounded-2xl">
                <span className="text-[10px] text-slate-500 uppercase block">{lang === 'ar' ? 'الفوز' : 'Wins'}</span>
                <span className="text-lg font-black text-emerald-400 font-mono">{team.stats.wins}</span>
              </div>
              <div className="bg-emerald-950/10 border border-emerald-950/40 p-4 rounded-2xl">
                <span className="text-[10px] text-slate-500 uppercase block">{lang === 'ar' ? 'التعادل' : 'Draws'}</span>
                <span className="text-lg font-black text-slate-300 font-mono">{team.stats.draws}</span>
              </div>
              <div className="bg-[#180a0a]/30 border border-emerald-950/40 p-4 rounded-2xl">
                <span className="text-[10px] text-slate-500 uppercase block">{lang === 'ar' ? 'الخسارة' : 'Losses'}</span>
                <span className="text-lg font-black text-red-400 font-mono">{team.stats.losses}</span>
              </div>
              <div className="bg-emerald-950/10 border border-emerald-950/40 p-4 rounded-2xl">
                <span className="text-[10px] text-slate-500 uppercase block">{lang === 'ar' ? 'الأهداف المسجلة' : 'Goals scored'}</span>
                <span className="text-lg font-black text-slate-100 font-mono">{team.stats.goalsScored}</span>
              </div>
            </div>
          </div>

        </div>

        {/* Right Column: Squad List & Scout Cards (1/3) */}
        <div className="space-y-6">
          <div className="bg-[#030604] border border-emerald-950/80 rounded-3xl p-5 space-y-4">
            <div className="border-b border-emerald-950 pb-2.5 flex justify-between items-center flex-row-reverse text-right">
              <h4 className="text-xs font-black text-slate-200">
                👤 {lang === 'ar' ? 'قائمة النادي الفنية واللاعبين' : 'Active Team Squad'}
              </h4>
              <span className="text-[10px] text-slate-500 font-mono uppercase">{squad.length} {lang === 'ar' ? 'لاعب' : 'players'}</span>
            </div>

            <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-1">
              {squad.length === 0 ? (
                <p className="text-[11px] text-slate-500 text-center py-8 italic">
                  {lang === 'ar' ? 'لا يوجد لاعبين مسجلين في هذا النادي حالياً.' : 'No roster items allocated for this club yet.'}
                </p>
              ) : (
                squad.map((pl) => (
                  <div key={pl.id} className="bg-slate-950/60 p-3 rounded-2xl border border-emerald-950 flex justify-between items-center flex-row-reverse text-right">
                    <div className="flex items-center gap-2.5 justify-end flex-row-reverse">
                      <img src={pl.photo} className="w-10 h-10 rounded-full object-cover border border-emerald-900/30" />
                      <div>
                        <h5 className="text-[11.5px] font-black text-slate-100">{pl.name}</h5>
                        <p className="text-[9.5px] text-slate-400">{pl.position} • #{pl.shirtNumber}</p>
                      </div>
                    </div>

                    {/* Simple performance tags */}
                    <div className="flex gap-2 font-mono text-[9px]">
                      <span className="bg-emerald-950 text-emerald-400 px-1.5 py-0.5 rounded border border-emerald-900/20" title="Goals">
                        ⚽ {pl.goals}
                      </span>
                      <span className="bg-[#081a20]/60 text-cyan-300 px-1.5 py-0.5 rounded border border-cyan-900/20" title="Assists">
                        👟 {pl.assists}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

      </div>

      {/* Footer Return action */}
      <div className="flex justify-start border-t border-emerald-950/50 pt-5 relative z-10">
        <button 
          onClick={onClose}
          className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-xl text-xs font-bold border border-emerald-950 cursor-pointer flex items-center gap-1.5"
        >
          <ArrowLeft size={14} />
          {lang === 'ar' ? 'الرجوع ومتابعة البطولات' : 'Back to Leagues Dashboard'}
        </button>
      </div>
    </div>
  );
};
