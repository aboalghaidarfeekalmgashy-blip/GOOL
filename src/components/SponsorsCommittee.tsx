import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Shield, Heart, Landmark, Calendar, Sparkles, Sliders, ChevronDown } from 'lucide-react';

interface Sponsor {
  id: string;
  name: string;
  logo: string; // Emoji logo
  category: 'Platinum' | 'Gold' | 'Silver' | 'Community Friend';
  pledge: string;
  phone: string;
}

interface Organizer {
  id: string;
  name: string;
  role: 'Championship President' | 'Media Director' | 'Treasurer' | 'Pitch Marshall' | 'Match Commissioner';
  status: 'Active' | 'On Leave';
  phone: string;
}

interface SponsorsCommitteeProps {
  lang: 'ar' | 'en';
  showToast: (msg: string, type: 'success' | 'info' | 'error' | 'warning') => void;
  appendAdminLog: (log: string) => void;
}

export const SponsorsCommittee: React.FC<SponsorsCommitteeProps> = ({
  lang,
  showToast,
  appendAdminLog,
}) => {
  // --- Season state and initialization ---
  const [seasons, setSeasons] = useState<string[]>(() => {
    const saved = localStorage.getItem('goool_seasons_list');
    if (saved) return JSON.parse(saved);
    return [
      lang === 'ar' ? 'موسم دورة مهد الذهب الكبرى الأولى 2026' : '1st Mahad Gold Neighborhood Season 2026',
      lang === 'ar' ? 'كأس الصداقة والوفاء الكشفي 2025' : 'Friendly Scout Neighborhood Cup 2025',
    ];
  });
  const [activeSeason, setActiveSeason] = useState<string>(() => {
    const saved = localStorage.getItem('goool_active_season');
    if (saved) return saved;
    return seasons[0];
  });
  const [newSeasonLabel, setNewSeasonLabel] = useState('');

  // --- Sponsors state and initialization ---
  const [sponsors, setSponsors] = useState<Sponsor[]>(() => {
    const saved = localStorage.getItem('goool_sponsors');
    if (saved) return JSON.parse(saved);
    return [
      { id: 'sp-1', name: 'مؤسسة صالح الفخري للمقاولات', logo: '🏗️', category: 'Platinum', pledge: '8,000 SAR', phone: '+966501234567' },
      { id: 'sp-2', name: 'قهوة الشيوخ الشعبية الفاخرة', logo: '☕', category: 'Gold', pledge: '4,500 SAR', phone: '+966507654321' },
      { id: 'sp-3', name: 'ورشة مهد الذهب للصيانة السريعة', logo: '🔧', category: 'Community Friend', pledge: '2,000 SAR', phone: '+966509998887' },
    ];
  });

  // --- Organizers state and initialization ---
  const [organizers, setOrganizers] = useState<Organizer[]>(() => {
    const saved = localStorage.getItem('goool_organizers');
    if (saved) return JSON.parse(saved);
    return [
      { id: 'org-1', name: 'الكابتن عبد الإله المقاشي', role: 'Championship President', status: 'Active', phone: '+966505051111' },
      { id: 'org-2', name: 'المهندس صالح صالح الفخري', role: 'Treasurer', status: 'Active', phone: '+966505052222' },
      { id: 'org-3', name: 'الإعلامي عبد اللطيف محمد', role: 'Media Director', status: 'Active', phone: '+966505053333' }
    ];
  });

  // --- Form controllers ---
  const [spName, setSpName] = useState('');
  const [spCategory, setSpCategory] = useState<Sponsor['category']>('Gold');
  const [spLogo, setSpLogo] = useState('🤝');
  const [spPledge, setSpPledge] = useState('');
  const [spPhone, setSpPhone] = useState('');

  const [orgName, setOrgName] = useState('');
  const [orgRole, setOrgRole] = useState<Organizer['role']>('Match Commissioner');
  const [orgPhone, setOrgPhone] = useState('');

  // --- Save states on change ---
  useEffect(() => {
    localStorage.setItem('goool_seasons_list', JSON.stringify(seasons));
  }, [seasons]);

  useEffect(() => {
    localStorage.setItem('goool_active_season', activeSeason);
  }, [activeSeason]);

  useEffect(() => {
    localStorage.setItem('goool_sponsors', JSON.stringify(sponsors));
  }, [sponsors]);

  useEffect(() => {
    localStorage.setItem('goool_organizers', JSON.stringify(organizers));
  }, [organizers]);

  // --- Actions ---
  const handleAddNewSeason = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSeasonLabel.trim()) return;

    if (seasons.includes(newSeasonLabel)) {
      showToast(lang === 'ar' ? '⚠️ هذا الموسم مضاف وموجود بالفعل!' : '⚠️ Season already exists!', 'warning');
      return;
    }

    const updated = [newSeasonLabel, ...seasons];
    setSeasons(updated);
    setActiveSeason(newSeasonLabel);
    setNewSeasonLabel('');
    showToast(
      lang === 'ar'
        ? `🆕 تم فتح وتأسيس موسم رياضي مستقل جديد بنجاح: "${newSeasonLabel}"`
        : `🆕 Opened distinct active season successfully: "${newSeasonLabel}"`,
      'success'
    );
    appendAdminLog(`Opened distinct custom neighborhood season: ${newSeasonLabel}`);
  };

  const handleCreateSponsor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!spName.trim()) {
      showToast(lang === 'ar' ? '⚠️ يرجى كتابة اسم الداعم/الشريك!' : '⚠️ Sponsor name is required!', 'warning');
      return;
    }

    const newSponsor: Sponsor = {
      id: 'sp-' + Date.now(),
      name: spName,
      logo: spLogo,
      category: spCategory,
      pledge: spPledge || 'Contribution',
      phone: spPhone,
    };

    setSponsors([...sponsors, newSponsor]);
    setSpName('');
    setSpPledge('');
    setSpPhone('');
    showToast(
      lang === 'ar'
        ? `🤝 تم قيد وترخيص الداعم الفخري "${newSponsor.name}" في لوحة المانحين.`
        : `🤝 Recorded new neighborhood patron "${newSponsor.name}"`,
      'success'
    );
    appendAdminLog(`Registered championship sponsor: ${newSponsor.name} with pledge amount ${newSponsor.pledge}`);
  };

  const handleDeleteSponsor = (id: string, name: string) => {
    setSponsors(sponsors.filter((s) => s.id !== id));
    showToast(lang === 'ar' ? `🗑️ تم إزالة الداعم "${name}" من الطاقم` : `🗑️ Removed sponsor "${name}"`, 'info');
    appendAdminLog(`Removed sponsor profile: ${name}`);
  };

  const handleCreateOrganizer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orgName.trim()) {
      showToast(lang === 'ar' ? '⚠️ يرجى كتابة اسم المنظم!' : '⚠️ Organizer name is required!', 'warning');
      return;
    }

    const newOrg: Organizer = {
      id: 'org-' + Date.now(),
      name: orgName,
      role: orgRole,
      status: 'Active',
      phone: orgPhone,
    };

    setOrganizers([...organizers, newOrg]);
    setOrgName('');
    setOrgPhone('');
    showToast(
      lang === 'ar'
        ? `✨ تم تكليف المنظم الكابتن "${newOrg.name}" بمهام: [${newOrg.role}]`
        : `✨ Appointed organizing board member "${newOrg.name}" as [${newOrg.role}]`,
      'success'
    );
    appendAdminLog(`Appointed league committee organizer: ${newOrg.name} as ${newOrg.role}`);
  };

  const handleDeleteOrganizer = (id: string, name: string) => {
    setOrganizers(organizers.filter((o) => o.id !== id));
    showToast(lang === 'ar' ? `🗑️ تم شطب تكليف المنظم "${name}"` : `🗑️ Suspended organizing license of "${name}"`, 'info');
    appendAdminLog(`Discharged organizer: ${name}`);
  };

  return (
    <div className="space-y-8" id="sponsors-committee-panel">
      
      {/* 1. SEASONS ENGINE GRID PART */}
      <div className="bg-[#040e06]/95 border border-emerald-500/20 p-5 rounded-3xl relative overflow-hidden text-right">
        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 flex-row-reverse">
          <div className="space-y-1">
            <h3 className="text-sm font-black text-amber-400 flex items-center justify-end gap-1.5 flex-row-reverse font-mono uppercase">
              ⚙️ {lang === 'ar' ? 'محرك فتح المواسم المستقلة بالأحياء (متعدد البطولات)' : 'INDEPENDENT SEASONS ENGINE'}
            </h3>
            <p className="text-[10px] text-slate-400 leading-relaxed max-w-xl">
              {lang === 'ar'
                ? 'يتيح لك تعيين مواسم وبطولات منفصلة تماماً مع فصل سجلات المباريات، والداعمين، والترتيب ومجالس الإشراف.'
                : 'Instantly isolate completely separate seasons, match logs, standings, committees, and rosters.'}
            </p>
          </div>

          {/* Active Season Info dropdown selector */}
          <div className="flex items-center gap-2 flex-row-reverse">
            <span className="text-xs text-slate-350 shrink-0 font-bold">{lang === 'ar' ? 'الموسم النشط حالياً:' : 'Active Season:'}</span>
            <div className="relative">
              <select
                value={activeSeason}
                onChange={(e) => {
                  const s = e.target.value;
                  setActiveSeason(s);
                  showToast(
                    lang === 'ar'
                      ? `🔄 تم تحويل بوابة البيانات النشطة لتعمل على: [${s}]`
                      : `🔄 Operational database switched to season: [${s}]`,
                    'info'
                  );
                }}
                className="bg-slate-900 border border-emerald-950 text-slate-200 px-3 py-1.5 rounded-xl text-xs font-bold outline-none font-sans appearance-none flex-row-reverse"
              >
                {seasons.map((opt, i) => (
                  <option key={i} value={opt}>{opt}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Create new Season inline Form */}
        <form onSubmit={handleAddNewSeason} className="mt-5 pt-4 border-t border-emerald-950 flex flex-col md:flex-row gap-3 items-end md:items-center justify-end">
          <div className="w-full md:w-auto">
            <input
              type="text"
              value={newSeasonLabel}
              onChange={(e) => setNewSeasonLabel(e.target.value)}
              placeholder={lang === 'ar' ? 'مثال: بطولة كأس صقور تهامة 2027 مستقلة' : 'e.g. 2nd Gulf Falcons Championship 2027'}
              className="w-full md:w-80 bg-[#020503] border border-emerald-900/60 px-3 py-2 rounded-xl text-slate-200 text-xs text-right outline-none focus:border-amber-500"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-xs rounded-xl cursor-pointer shrink-0"
          >
            ➕ {lang === 'ar' ? 'تأسيس وفتح موسم منفصل' : 'Initialize New Isolated Season'}
          </button>
        </form>
      </div>

      {/* 2. SPONSORS AND ORGANIZERS SPLIT VIEWPORTS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* VIEWPORT LEFT: SPONSORS (الداعمين) */}
        <div className="bg-[#030604] border border-emerald-500/15 p-5 md:p-6 rounded-3xl space-y-5 text-right">
          <div className="border-b border-emerald-950 pb-3 flex justify-between items-center flex-row-reverse">
            <h4 className="text-xs font-black text-emerald-400 uppercase tracking-widest">
              🤝 {lang === 'ar' ? 'نافذة الشركاء والداعمين المخلصين للبطولات' : 'Patrons & Supporters Roster (الداعمين)'}
            </h4>
            <span className="text-[10px] text-slate-500 font-mono">COUNT: {sponsors.length}</span>
          </div>

          {/* Create sponsor form */}
          <form onSubmit={handleCreateSponsor} className="bg-slate-950/40 p-4 rounded-2xl border border-emerald-950/60 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-slate-400 text-[10px] block mb-1 font-bold">{lang === 'ar' ? 'الاسم الفخري للداعم' : 'Sponsor / Enterprise'}</label>
              <input 
                type="text"
                value={spName}
                onChange={(e) => setSpName(e.target.value)}
                placeholder={lang === 'ar' ? 'مثال: مجموعة عبد اللطيف الفخري' : 'e.g. Al-Fakhry Group'}
                className="w-full bg-slate-900 border border-emerald-950 p-2 text-slate-200 text-xs text-right"
              />
            </div>
            <div>
              <label className="text-slate-400 text-[10px] block mb-1 font-bold">{lang === 'ar' ? 'فئة الرعاية والدعم' : 'Sponsorship Type'}</label>
              <select 
                value={spCategory}
                onChange={(e) => setSpCategory(e.target.value as any)}
                className="w-full bg-slate-900 border border-emerald-950 p-2 text-slate-200 text-xs"
              >
                <option value="Platinum">Platinum ✨</option>
                <option value="Gold">Gold ⭐</option>
                <option value="Silver">Silver 🥈</option>
                <option value="Community Friend">Community Friend 🤝</option>
              </select>
            </div>
            <div>
              <label className="text-slate-400 text-[10px] block mb-1 font-bold">{lang === 'ar' ? 'شعار الداعم (رمز أو ملف صورة)' : 'Sponsor Logo (Emoji or Image File)'}</label>
              <div className="flex gap-1.5">
                <select 
                  value={spLogo.startsWith('data:') ? '🤝' : spLogo}
                  onChange={(e) => setSpLogo(e.target.value)}
                  className="w-16 bg-slate-900 border border-emerald-950 p-2 text-slate-200 text-xs rounded-lg"
                >
                  <option value="🤝">🤝</option>
                  <option value="🏢">🏢</option>
                  <option value="☕">☕</option>
                  <option value="🌴">🌴</option>
                  <option value="🏗️">🏗️</option>
                  <option value="🔧">🔧</option>
                </select>
                <div className="flex-1 shrink-0 overflow-hidden">
                  <input 
                    type="file" 
                    accept="image/*" 
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onload = (event) => {
                          if (event.target?.result) {
                            setSpLogo(event.target.result as string);
                            showToast(lang === 'ar' ? '🤝 تم تحميل شعار الجهة الداعمة بنجاح!' : '🤝 Patron logo uploaded successfully!', 'success');
                          }
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                    className="block w-full text-[9px] text-slate-400
                      file:py-1.5 file:px-2
                      file:rounded-md file:border-0
                      file:text-[8px] file:font-semibold
                      file:bg-emerald-950 file:text-emerald-400
                      hover:file:bg-emerald-900 cursor-pointer"
                  />
                </div>
              </div>
            </div>
            <div>
              <label className="text-slate-400 text-[10px] block mb-1 font-bold">{lang === 'ar' ? 'مبلغ أو نوع الدعم المالي' : 'Pledge Allocation'}</label>
              <input 
                type="text"
                value={spPledge}
                onChange={(e) => setSpPledge(e.target.value)}
                placeholder="5,000 SAR / Equipment"
                className="w-full bg-slate-900 border border-emerald-950 p-2 text-slate-200 text-xs text-right"
              />
            </div>
            <div className="sm:col-span-2 flex items-end justify-between gap-3">
              <div className="flex-1">
                <label className="text-slate-400 text-[10px] block mb-1 font-bold">{lang === 'ar' ? 'هاتف التواصل الخاص بالداعم' : 'Sponsor Telephone'}</label>
                <input 
                  type="text"
                  value={spPhone}
                  onChange={(e) => setSpPhone(e.target.value)}
                  placeholder="+96650..."
                  className="w-full bg-slate-900 border border-emerald-950 p-2 text-slate-200 text-xs text-left font-mono"
                />
              </div>
              <button
                type="submit"
                className="py-2.5 px-4 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black text-xs rounded-xl cursor-pointer shrink-0"
              >
                💾 {lang === 'ar' ? 'تسجيل وقيد الرعاية' : 'Register Sponsor'}
              </button>
            </div>
          </form>

          {/* Sponsors List */}
          <div className="space-y-2.5 max-h-[320px] overflow-y-auto">
            {sponsors.map((s) => (
              <div key={s.id} className="p-3.5 bg-slate-950/50 rounded-xl border border-emerald-950/60 flex justify-between items-center flex-row-reverse">
                <div className="flex items-center gap-3 justify-end">
                  {s.logo && (s.logo.startsWith('data:') || s.logo.startsWith('http')) ? (
                    <img src={s.logo} className="w-10 h-10 object-cover rounded-lg bg-emerald-950/40 p-1 border border-emerald-900/30 shrink-0" referrerPolicy="no-referrer" alt="Sponsor Logo" />
                  ) : (
                    <span className="text-3xl select-none shrink-0">{s.logo || '🤝'}</span>
                  )}
                  <div>
                    <h5 className="text-[12px] font-black text-slate-100">{s.name}</h5>
                    <div className="flex gap-2 items-center justify-end mt-1">
                      <span className="text-[9.5px] bg-[#221008]/40 text-amber-400 px-1.5 py-0.5 rounded border border-amber-900/30">
                        {s.category}
                      </span>
                      <span className="text-[9.5px] text-slate-500 font-mono">{s.phone}</span>
                    </div>
                  </div>
                </div>

                {/* Amount and delete */}
                <div className="flex gap-3 items-center">
                  <span className="text-xs font-black text-emerald-400 font-mono bg-emerald-950/20 px-2.5 py-1 rounded-lg border border-emerald-900/30">
                    {s.pledge}
                  </span>
                  
                  <button
                    onClick={() => handleDeleteSponsor(s.id, s.name)}
                    className="p-1 px-1.5 text-slate-500 hover:text-red-400 rounded-lg cursor-pointer transition-all"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* VIEWPORT RIGHT: ORGANIZERS (المنظمون) */}
        <div className="bg-[#030604] border border-emerald-500/15 p-5 md:p-6 rounded-3xl space-y-5 text-right">
          <div className="border-b border-emerald-950 pb-3 flex justify-between items-center flex-row-reverse">
            <h4 className="text-xs font-black text-amber-400 uppercase tracking-widest">
              🏢 {lang === 'ar' ? 'نافذة مجلس الإدارة واللجان المنظمة للبطولة' : 'Committee Organizers & Directors (المنظمون)'}
            </h4>
            <span className="text-[10px] text-slate-500 font-mono">COUNT: {organizers.length}</span>
          </div>

          {/* Create organizer form */}
          <form onSubmit={handleCreateOrganizer} className="bg-slate-950/40 p-4 rounded-2xl border border-emerald-950/60 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-slate-400 text-[10px] block mb-1 font-bold">{lang === 'ar' ? 'الاسم الكامل للمنظم' : 'Organizer Full Name'}</label>
                <input 
                  type="text"
                  value={orgName}
                  onChange={(e) => setOrgName(e.target.value)}
                  placeholder={lang === 'ar' ? 'مثال: الكابتن صالح المقاشي' : 'e.g. Captain Saleh'}
                  className="w-full bg-slate-900 border border-emerald-950 p-2 text-slate-200 text-xs text-right"
                />
              </div>
              <div>
                <label className="text-slate-400 text-[10px] block mb-1 font-bold">{lang === 'ar' ? 'المسؤولية / الدور الفني' : 'Committee Responsibility'}</label>
                <select 
                  value={orgRole}
                  onChange={(e) => setOrgRole(e.target.value as any)}
                  className="w-full bg-slate-900 border border-emerald-950 p-2 text-slate-200 text-xs"
                >
                  <option value="Championship President">{lang === 'ar' ? 'رئيس الإدارة العليا / المشرف العام' : 'Championship President'}</option>
                  <option value="Treasurer">{lang === 'ar' ? 'أمين الصندوق والمالية' : 'Treasurer'}</option>
                  <option value="Media Director">{lang === 'ar' ? 'مدير اللجنة الإعلامية ومغطي المباريات' : 'Media Director'}</option>
                  <option value="Pitch Marshall">{lang === 'ar' ? 'منظم ومراقب سلامة ملعب المباراة' : 'Pitch Marshall'}</option>
                  <option value="Match Commissioner">{lang === 'ar' ? 'مراقب ومعتمد نتائج اللقاء وعضو شرف' : 'Match Commissioner'}</option>
                </select>
              </div>
            </div>

            <div className="flex items-end justify-between gap-3">
              <div className="flex-1">
                <label className="text-slate-400 text-[10px] block mb-1 font-bold">{lang === 'ar' ? 'هاتف تواصل المنظم' : 'Organizer Phone'}</label>
                <input 
                  type="text"
                  value={orgPhone}
                  onChange={(e) => setOrgPhone(e.target.value)}
                  placeholder="+96650..."
                  className="w-full bg-slate-900 border border-emerald-950 p-2 text-slate-200 text-xs text-left font-mono"
                />
              </div>

              <button
                type="submit"
                className="py-2.5 px-4 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs rounded-xl cursor-pointer shrink-0"
              >
                ➕ {lang === 'ar' ? 'تكليفه بالمسؤولية' : 'Appoint Organizer'}
              </button>
            </div>
          </form>

          {/* Organizers List */}
          <div className="space-y-2.5 max-h-[320px] overflow-y-auto">
            {organizers.map((o) => (
              <div key={o.id} className="p-3.5 bg-slate-950/50 rounded-xl border border-emerald-950/60 flex justify-between items-center flex-row-reverse">
                <div className="flex items-center gap-2.5 justify-end flex-row-reverse">
                  <div className="w-10 h-10 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-lg select-none">
                    👤
                  </div>
                  <div>
                    <h5 className="text-[12px] font-black text-slate-100">{o.name}</h5>
                    <div className="flex gap-2 items-center justify-end mt-1">
                      <span className="text-[9.5px] text-emerald-450 font-medium">{o.role}</span>
                      <span className="text-[9.5px] text-slate-500 font-mono">{o.phone}</span>
                    </div>
                  </div>
                </div>

                {/* Status Indicator & delete */}
                <div className="flex gap-3 items-center">
                  <span className="text-[9.5px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded font-bold font-sans">
                    {o.status}
                  </span>
                  
                  <button
                    onClick={() => handleDeleteOrganizer(o.id, o.name)}
                    className="p-1 px-1.5 text-slate-500 hover:text-red-400 rounded-lg cursor-pointer transition-all"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* NEW PROMOTIONAL ADS & TALENT INCENTIVES BOARD (التحفيز والإعلان الشامل لجماهير ركلة حرة) */}
      <div className="bg-gradient-to-br from-[#051409] to-[#040e06] border border-emerald-500/30 p-6 rounded-3xl relative overflow-hidden text-right" id="sponsors-incentives-hub">
        <div className="absolute top-0 left-0 w-44 h-44 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="border-b border-emerald-950 pb-4 mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 flex-row-reverse">
          <div>
            <h4 className="text-sm font-black text-white flex items-center justify-end gap-1.5 flex-row-reverse font-sans">
              👑 {lang === 'ar' ? 'منصة الداعمين المعتمدة للإعلانات والتحفيز الرياضي المتبادل' : 'Unified Championship Encouragement & Commercial Desk'}
            </h4>
            <p className="text-[10.5px] text-slate-400 mt-1 leading-normal">
              {lang === 'ar' 
                ? 'مساحة رسمية لبث العروض التشجيعية، إعلانات الرعاة والجوائز التشجيعية لنجوم الحواري لزيادة الهمة والتنافس.' 
                : 'Interactive portal powering brand advertising, discount vouchers, and custom player incentive prizes for maximum tournament engagement.'}
            </p>
          </div>
          <span className="text-[10px] bg-emerald-950 text-emerald-400 font-extrabold px-3 py-1 rounded-full border border-emerald-900/40">
            📊 {lang === 'ar' ? 'فضاء الإعلانات النشط' : 'ADS DESK ONLINE'}
          </span>
        </div>

        {/* Dynamic sliding promotion card banner */}
        <div className="bg-black/40 border border-emerald-950/60 p-5 rounded-2xl mb-6 relative overflow-hidden">
          <div className="absolute top-2 left-2 bg-red-600 text-white font-mono text-[8px] font-black px-1.5 py-0.5 rounded tracking-widest uppercase animate-pulse">SPONSORED AD</div>
          <div className="flex flex-col md:flex-row items-center gap-4 justify-between flex-row-reverse">
            <div className="flex items-center gap-3.5 flex-row-reverse text-right">
              <span className="text-4xl animate-bounce">⚡</span>
              <div>
                <h5 className="text-xs font-black text-amber-400">{lang === 'ar' ? 'عروض الشريك الرسمي: ورشة مهد الذهب للصيانة السريعة' : 'OFFICIAL DISPATCH: Quick Maintenance & Car Tuning Depot'}</h5>
                <p className="text-[11px] text-slate-350 mt-1">
                  {lang === 'ar'
                    ? 'خصم فوري حصري يصل لـ 20% لجميع لاعبي وأعضاء لجان ركلة حرة حاملي بطاقات العضوية! تفضل بزيارتنا وساند فريق قريتك.'
                    : 'Exclusive 20% flat discount on diagnostic and oil services for all registered Free Kick league teams and fans.'}
                </p>
              </div>
            </div>
            <button 
              onClick={() => showToast(lang === 'ar' ? '🎟️ تم نسخ كود الخصم الترويجي: GOOOL20! تفضل بزيارة الشريك.' : '🎟️ Discount Code GOOOL20 copied to clipboard!', 'success')}
              className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-[10.5px] rounded-xl transition-all cursor-pointer shrink-0 font-sans"
            >
              🎟️ {lang === 'ar' ? 'احصل على كود الخصم' : 'Claim Voucher Code'}
            </button>
          </div>
        </div>

        {/* Player Motivation Prizes / Incentives Grid */}
        <div>
          <h5 className="text-[12px] font-black text-emerald-300 mb-4 flex items-center justify-end gap-1.5 flex-row-reverse border-b border-emerald-950 pb-2">
            <span>🏆</span> {lang === 'ar' ? 'الجوائز العينية ومحفزات النجوم المرتسمة' : 'Registered Neighborhood Player Motivation Rewards'}
          </h5>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            
            {/* Incentive item 1 */}
            <div className="bg-emerald-950/20 border border-emerald-900/30 p-4.5 rounded-2xl relative overflow-hidden flex flex-col justify-between">
              <span className="absolute top-2.5 left-2.5 text-xs text-slate-500 font-mono">#01</span>
              <div>
                <span className="text-2xl block mb-2">🏅</span>
                <h6 className="text-[11.5px] font-black text-slate-100">{lang === 'ar' ? 'جائزة رفيق المجعشي للقفاز الذهبي' : 'Golden Glove Championship Reward'}</h6>
                <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">
                  {lang === 'ar'
                    ? 'يتكفل رفيق المانع بمبلغ 1,000 ريال مع الكأس التذكارية لأفضل حارس يحافظ على شباكه نظيفة (Clean Sheet) بمباريات الجولة الختامية.'
                    : 'Pledged 1,000 SAR + Premium Trophy for the cleanest sheet goalkeeper of the tournament.'}
                </p>
              </div>
              <div className="pt-3.5 mt-3.5 border-t border-emerald-950/70 flex justify-between items-center flex-row-reverse">
                <span className="text-[10px] text-amber-400 font-black font-sans">💰 1,000 SAR</span>
                <span className="text-[9px] text-[#075E54] bg-[#075E54]/10 border border-[#075E54]/20 px-2 py-0.5 rounded font-bold">{lang === 'ar' ? 'ممولة بالكامل' : 'Fully Funded'}</span>
              </div>
            </div>

            {/* Incentive item 2 */}
            <div className="bg-emerald-950/20 border border-emerald-900/30 p-4.5 rounded-2xl relative overflow-hidden flex flex-col justify-between">
              <span className="absolute top-2.5 left-2.5 text-xs text-slate-500 font-mono">#02</span>
              <div>
                <span className="text-2xl block mb-2">⚽</span>
                <h6 className="text-[11.5px] font-black text-slate-100">{lang === 'ar' ? 'مكافأة الفخري لهدافي الهاتريك' : 'Hat-trick Golden Ball Bonus'}</h6>
                <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">
                  {lang === 'ar'
                    ? 'خمسمائة ريال نقدًا لجميع من يحرز ثلاثة أهداف بالمباراة الواحدة مع نشر اسمه وتصميمه بوستر خاص فورا بميديا الذكاء الاصطناعي.'
                    : '500 SAR immediate cash bonus to any player scoring a hat-trick, plus instant custom poster on AI Media Studio.'}
                </p>
              </div>
              <div className="pt-3.5 mt-3.5 border-t border-emerald-950/70 flex justify-between items-center flex-row-reverse">
                <span className="text-[10px] text-amber-400 font-black font-sans">💰 500 SAR / Goal</span>
                <span className="text-[9px] text-[#075E54] bg-[#075E54]/10 border border-[#075E54]/20 px-2 py-0.5 rounded font-bold">{lang === 'ar' ? 'نشط متواصل' : 'Continuous'}</span>
              </div>
            </div>

            {/* Incentive item 3 */}
            <div className="bg-emerald-950/20 border border-emerald-900/30 p-4.5 rounded-2xl relative overflow-hidden flex flex-col justify-between">
              <span className="absolute top-2.5 left-2.5 text-xs text-slate-500 font-mono">#03</span>
              <div>
                <span className="text-2xl block mb-2">🛡️</span>
                <h6 className="text-[11.5px] font-black text-slate-100">{lang === 'ar' ? 'كأس الفريق المثالي (اللعب النظيف)' : 'Green Fair Play Shield'}</h6>
                <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">
                  {lang === 'ar'
                    ? 'طقم ملابس كروية فاخر مقدم من مؤسسة صالح الفخري للفريق الأقل في تدشين الكروت الصفراء والحمراء تشجيعاً للأخلاق الكروية الرفيعة.'
                    : 'Brand new premium customized kit tier for the team with the best disciplinary review. Organized with high sportsmanship.'}
                </p>
              </div>
              <div className="pt-3.5 mt-3.5 border-t border-emerald-950/70 flex justify-between items-center flex-row-reverse">
                <span className="text-[10px] text-emerald-400 font-black font-sans">👕 Full Team Kit</span>
                <span className="text-[9px] text-[#075E54] bg-[#075E54]/10 border border-[#075E54]/20 px-2 py-0.5 rounded font-bold">{lang === 'ar' ? 'برعاية الفخري' : 'Sponsored'}</span>
              </div>
            </div>

          </div>

          <div className="mt-5 text-center">
            <p className="text-[10.5px] text-indigo-300 inline-flex items-center gap-1.5 bg-indigo-950/40 p-2 px-4 rounded-xl border border-indigo-900/30 font-sans select-none">
              💡 {lang === 'ar' ? 'تساهم هذه المكافآت المجتمعية المقدمة من الرعاة في تحفيز السلوك الأخلاقي والتميز المهاري بكافة قرى البطولة وبطولاتها الشعبية.' : 'Neighborhood contributions spur active youth participation and elevate local sports standards.'}
            </p>
          </div>
        </div>

      </div>

    </div>
  );
};
