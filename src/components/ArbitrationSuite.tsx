import React, { useState, useEffect } from 'react';
import { Match, Team, Player } from '../types';
import { Shield, Award, Users, AlertTriangle, CheckCircle, Save, Plus, Trash2, Sliders } from 'lucide-react';

interface Referee {
  id: string;
  name: string;
  badge: 'FIFA' | 'National' | 'Local Neighbourhood' | 'Assistant';
  matchesCount: number;
  ratingAverage: number;
  yellowsGiven: number;
  redsGiven: number;
}

interface ArbitrationReport {
  id: string;
  matchId: string;
  matchName: string;
  refereeName: string;
  refereeScore: number; // 1-10
  disciplinaryIncidents: string;
  spectatorRating: number; // 1-5 stars
  approvedBySuperAdmin: boolean;
}

interface ArbitrationSuiteProps {
  matches: Match[];
  lang: 'ar' | 'en';
  showToast: (msg: string, type: 'success' | 'info' | 'error' | 'warning') => void;
  appendAdminLog: (log: string) => void;
}

export const ArbitrationSuite: React.FC<ArbitrationSuiteProps> = ({
  matches,
  lang,
  showToast,
  appendAdminLog,
}) => {
  // Load from LocalStorage or default mock referees
  const [referees, setReferees] = useState<Referee[]>(() => {
    const saved = localStorage.getItem('goool_referees');
    if (saved) return JSON.parse(saved);
    return [
      { id: 'ref-1', name: 'الكابتن عبد الإله المقاشي', badge: 'FIFA', matchesCount: 14, ratingAverage: 9.2, yellowsGiven: 32, redsGiven: 4 },
      { id: 'ref-2', name: 'المهندس صالح صالح الفخري', badge: 'National', matchesCount: 22, ratingAverage: 8.8, yellowsGiven: 48, redsGiven: 8 },
      { id: 'ref-3', name: 'الحكم مخارش الذهب', badge: 'Local Neighbourhood', matchesCount: 9, ratingAverage: 8.5, yellowsGiven: 18, redsGiven: 2 }
    ];
  });

  const [reports, setReports] = useState<ArbitrationReport[]>(() => {
    const saved = localStorage.getItem('goool_arbitration_reports');
    if (saved) return JSON.parse(saved);
    return [
      {
        id: 'rep-1',
        matchId: matches[0]?.id || 'm1',
        matchName: matches[0] ? `${matches[0].homeTeamName} vs ${matches[0].awayTeamName}` : 'KSA vs ARG',
        refereeName: 'الكابتن عبد الإله المقاشي',
        refereeScore: 9,
        disciplinaryIncidents: lang === 'ar' ? 'تمت إدارة المباراة بهدوء ممتاز، إنذار تكتيكي واحد للاعب خط الوسط.' : 'Excellent control, clean match flow, single tactical yellow card in midfield.',
        spectatorRating: 5,
        approvedBySuperAdmin: true,
      }
    ];
  });

  // Form states
  const [newRefName, setNewRefName] = useState('');
  const [newRefBadge, setNewRefBadge] = useState<'FIFA' | 'National' | 'Local Neighbourhood' | 'Assistant'>('Local Neighbourhood');

  // Report Form states
  const [selectedMatchId, setSelectedMatchId] = useState(matches[0]?.id || '');
  const [selectedRefId, setSelectedRefId] = useState(referees[0]?.id || '');
  const [reportScore, setReportScore] = useState(8);
  const [reportIncidents, setReportIncidents] = useState('');
  const [spectatorValue, setSpectatorValue] = useState(4);

  useEffect(() => {
    localStorage.setItem('goool_referees', JSON.stringify(referees));
  }, [referees]);

  useEffect(() => {
    localStorage.setItem('goool_arbitration_reports', JSON.stringify(reports));
  }, [reports]);

  const handleRegisterReferee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRefName.trim()) {
      showToast(lang === 'ar' ? '⚠️ يرجى إدخال اسم الحكم!' : '⚠️ Please enter referee name!', 'warning');
      return;
    }

    const newRef: Referee = {
      id: 'ref-' + Date.now(),
      name: newRefName,
      badge: newRefBadge,
      matchesCount: 0,
      ratingAverage: 7.5,
      yellowsGiven: 0,
      redsGiven: 0,
    };

    setReferees([...referees, newRef]);
    setNewRefName('');
    showToast(
      lang === 'ar' 
        ? `✨ تم تسجيل الحكم الكابتن "${newRef.name}" بنجاح في لجان التحكيم!` 
        : `✨ Registered referee "${newRef.name}" into tournament rosters!`,
      'success'
    );
    appendAdminLog(`Registered referee member: ${newRef.name} (${newRef.badge})`);
  };

  const handleDeleteReferee = (id: string, name: string) => {
    setReferees(referees.filter((r) => r.id !== id));
    showToast(
      lang === 'ar' ? `🗑️ تم شطب وإلغاء ترخيص الحكم "${name}"` : `🗑️ Removed referee assignment for "${name}"`,
      'info'
    );
    appendAdminLog(`Removed referee license: ${name}`);
  };

  const handleCreateReport = (e: React.FormEvent) => {
    e.preventDefault();
    const matchObj = matches.find((m) => m.id === selectedMatchId);
    const refObj = referees.find((r) => r.id === selectedRefId);

    if (!matchObj || !refObj) {
      showToast(lang === 'ar' ? '⚠️ اختر مباراة وحكماً معتمداً' : '⚠️ Please select a match and a referee', 'warning');
      return;
    }

    const newReport: ArbitrationReport = {
      id: 'rep-' + Date.now(),
      matchId: selectedMatchId,
      matchName: `${matchObj.homeTeamName} vs ${matchObj.awayTeamName}`,
      refereeName: refObj.name,
      refereeScore: reportScore,
      disciplinaryIncidents: reportIncidents || (lang === 'ar' ? 'مباراة اعتيادية دون بطاقات حمراء أو شغب.' : 'Routine game with sportsmanship values.'),
      spectatorRating: spectatorValue,
      approvedBySuperAdmin: true,
    };

    // Update referee count
    setReferees(
      referees.map((r) =>
        r.id === refObj.id
          ? {
              ...r,
              matchesCount: r.matchesCount + 1,
              ratingAverage: Number(((r.ratingAverage * r.matchesCount + reportScore) / (r.matchesCount + 1)).toFixed(1)),
            }
          : r
      )
    );

    setReports([newReport, ...reports]);
    setReportIncidents('');
    showToast(
      lang === 'ar' 
        ? '🛡️ تم حفظ وتعميد تقرير التحكيم والإنضباط الجماهيري للمباراة بنجاح!' 
        : '🛡️ Match Arbitration & Disciplinary Report filed and cataloged successfully!',
      'success'
    );
    appendAdminLog(`Filed arbitration review for Match ID: ${selectedMatchId} with Referee ${refObj.name}`);
  };

  return (
    <div className="space-y-6" id="arbitration-suite-panel">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Register Referees & File Report form */}
        <div className="space-y-6">
          
          {/* Referee registration form info */}
          <div className="bg-[#030604] border border-emerald-500/20 p-5 rounded-2xl text-right">
            <h4 className="text-xs font-black text-amber-400 uppercase tracking-widest mb-3.5 flex items-center justify-end gap-1.5 flex-row-reverse">
              ⚽ {lang === 'ar' ? 'تسجيل وترخيص الحكام بالأحياء' : 'Enfranchise Neighborhood Referees'}
            </h4>

            <form onSubmit={handleRegisterReferee} className="space-y-3.5">
              <div>
                <label className="text-slate-400 text-[10.5px] block mb-1 font-bold">{lang === 'ar' ? 'الاسم الكامل للحكم' : 'Referee Name'}</label>
                <input 
                  type="text"
                  value={newRefName}
                  onChange={(e) => setNewRefName(e.target.value)}
                  placeholder={lang === 'ar' ? 'مثال: الكابتن أحمد صالح المقاشي' : 'e.g. Capt. Ahmed Saleh'}
                  className="w-full bg-[#020503] border border-emerald-900/60 p-2.5 rounded-xl text-slate-200 text-xs text-right outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="text-slate-400 text-[10.5px] block mb-1 font-bold">{lang === 'ar' ? 'الشارة ومستوي الترخيص' : 'Arbitration Badge Class'}</label>
                <select 
                  value={newRefBadge}
                  onChange={(e) => setNewRefBadge(e.target.value as any)}
                  className="w-full bg-slate-900 border border-emerald-950 p-2.5 rounded-xl text-slate-200 text-xs"
                >
                  <option value="FIFA">{lang === 'ar' ? 'حكم ذو شارة دولية (FIFA Badge)' : 'FIFA Rated Badge'}</option>
                  <option value="National">{lang === 'ar' ? 'حكم درجة أولى معتمد (National)' : 'National Grade A'}</option>
                  <option value="Local Neighbourhood">{lang === 'ar' ? 'حكم بطولات شعبية محلي' : 'Local / Street Elite'}</option>
                  <option value="Assistant">{lang === 'ar' ? 'مساعد رياضي / حامل الراية' : 'Assistant Referee / Linesman'}</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600 text-white font-bold text-xs rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1"
              >
                <Plus size={13} /> {lang === 'ar' ? 'تسجيل الحكم وحفظ الشارة' : 'Enroll Referee'}
              </button>
            </form>
          </div>

          {/* New Arbitration Incident/Report file form */}
          <div className="bg-[#030604] border border-emerald-500/20 p-5 rounded-2xl text-right">
            <h4 className="text-xs font-black text-emerald-400 uppercase tracking-widest mb-3.5 flex items-center justify-end gap-1.5 flex-row-reverse">
              📋 {lang === 'ar' ? 'تقديم تقرير الحكم وتقييم الإنضباط' : 'File Disciplinary Incident Log'}
            </h4>

            <form onSubmit={handleCreateReport} className="space-y-3.5">
              <div>
                <label className="text-slate-400 text-[10.5px] block mb-1 font-bold">{lang === 'ar' ? 'حدد المباراة المعنية' : 'Select League Match'}</label>
                <select 
                  value={selectedMatchId}
                  onChange={(e) => setSelectedMatchId(e.target.value)}
                  className="w-full bg-slate-900 border border-emerald-950 p-2 text-slate-200 text-xs"
                >
                  {matches.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.homeTeamName} vs {m.awayTeamName} ({m.date})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-slate-400 text-[10.5px] block mb-1 font-bold">{lang === 'ar' ? 'الحكم الذي أدار اللقاء' : 'Assign Referee'}</label>
                <select 
                  value={selectedRefId}
                  onChange={(e) => setSelectedRefId(e.target.value)}
                  className="w-full bg-slate-900 border border-emerald-950 p-2 text-slate-200 text-xs"
                >
                  {referees.map((r) => (
                    <option key={r.id} value={r.id}>{r.name} - ({r.badge})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-slate-400 text-[10.5px] block mb-1 font-bold text-center">{lang === 'ar' ? 'تقييم الجماهير' : 'Fans Ethics'}</label>
                  <select 
                    value={spectatorValue}
                    onChange={(e) => setSpectatorValue(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-emerald-950 p-2 text-slate-250 text-xs text-center"
                  >
                    <option value="5">⭐⭐⭐⭐⭐ Outstanding</option>
                    <option value="4">⭐⭐⭐⭐ Good</option>
                    <option value="3">⭐⭐⭐ Acceptable</option>
                    <option value="2">⭐⭐ Weak</option>
                    <option value="1">⭐ Bad Incidents</option>
                  </select>
                </div>
                <div>
                  <label className="text-slate-400 text-[10.5px] block mb-1 font-bold text-center">{lang === 'ar' ? 'أداء الحكم /10' : 'Ref Performance /10'}</label>
                  <input 
                    type="number"
                    min="1"
                    max="10"
                    value={reportScore}
                    onChange={(e) => setReportScore(Number(e.target.value))}
                    className="w-full bg-[#020503] border border-emerald-900/60 p-2 text-slate-200 text-xs text-center font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-400 text-[10.5px] block mb-1 font-bold">{lang === 'ar' ? 'ملاحظات وحوادث الكود الرياضي' : 'Disciplinary Incidents or Outbursts'}</label>
                <textarea 
                  value={reportIncidents}
                  onChange={(e) => setReportIncidents(e.target.value)}
                  rows={2}
                  placeholder={lang === 'ar' ? 'أدخل تفاصيل أي شغب، بطاقات حمراء معينة أو سلوك رائع.' : 'Document any cards and fan responses.'}
                  className="w-full bg-[#020503] border border-emerald-900/60 p-2 text-slate-200 text-xs text-right outline-none h-16"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-xs rounded-xl"
              >
                🔐 {lang === 'ar' ? 'توثيق وتعميد تقرير المباراة' : 'Authorize Arbitration Log'}
              </button>
            </form>
          </div>

        </div>

        {/* Right Columns: Display Referees Stats & Historic Reports */}
        <div className="lg:col-span-2 space-y-6 text-right">
          
          {/* Referees Stats Table */}
          <div className="bg-[#030604] border border-emerald-500/20 p-5 rounded-2xl space-y-3">
            <p className="font-bold text-xs text-slate-300 pb-1 border-b border-emerald-900/30 uppercase text-amber-400">
              🛡️ {lang === 'ar' ? 'لجنة التحكيم وسجل كفاءة البطولات الشعبية' : 'Neighborhood Tournament Panel of Referees'}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {referees.map((r) => (
                <div key={r.id} className="bg-slate-950/60 border border-emerald-950 p-4 rounded-xl flex flex-col justify-between">
                  <div className="flex items-start justify-between flex-row-reverse">
                    <div>
                      <h5 className="font-black text-slate-100 text-[12px]">{r.name}</h5>
                      <span className="text-[10px] text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/20">{r.badge}</span>
                    </div>

                    <button
                      onClick={() => handleDeleteReferee(r.id, r.name)}
                      className="p-1 text-slate-500 hover:text-red-400 rounded transition-all cursor-pointer"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-1 pt-3 mt-3 border-t border-emerald-950/40 text-center text-[10px] font-mono">
                    <div>
                      <span className="text-slate-500 block">Matches</span>
                      <span className="text-slate-200 font-bold">{r.matchesCount}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Yellow / Red</span>
                      <span className="text-amber-500 font-bold">{r.yellowsGiven} / {r.redsGiven}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Avg Rating</span>
                      <span className="text-emerald-400 font-bold">⭐ {r.ratingAverage}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Audit Trail Reports */}
          <div className="bg-[#030604] border border-emerald-500/20 p-5 rounded-2xl space-y-3">
            <p className="font-bold text-xs text-slate-300 pb-1 border-b border-emerald-900/30 uppercase text-emerald-400 font-sans">
              📖 {lang === 'ar' ? 'سجل تقارير المباريات والإنضباط المعتمدة' : 'Match & Fan Behavior Logs Trail'}
            </p>

            <div className="space-y-3 max-h-[280px] overflow-y-auto pr-1">
              {reports.map((rep) => (
                <div key={rep.id} className="p-4 bg-slate-950/40 rounded-xl border border-emerald-950 text-right space-y-2">
                  <div className="flex justify-between items-center flex-row-reverse">
                    <div>
                      <span className="text-[10px] text-slate-400 font-mono">Match: </span>
                      <span className="text-[11px] font-bold text-slate-200">{rep.matchName}</span>
                    </div>
                    <span className="text-[10px] bg-emerald-500/10 text-emerald-300 px-2 py-0.5 rounded border border-emerald-500/20">
                      Score: {rep.refereeScore}/10
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-350 bg-black/20 p-2.5 rounded-lg border border-emerald-950 font-sans">
                    <strong>{rep.refereeName}: </strong>
                    {rep.disciplinaryIncidents}
                  </p>

                  <div className="flex justify-between items-center text-[9.5px] font-mono text-slate-500 flex-row-reverse">
                    <span>Fan Disciplinary Rating: {"⭐".repeat(rep.spectatorRating)}</span>
                    <span className="text-emerald-500">● Log Verified & Certified</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
