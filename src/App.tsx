import { useEffect, useState, useMemo, useRef } from 'react';

type Option = { text: string; score: number };
type Question = { id: number; category: 'neuroplasticity' | 'dopamine' | 'serotonin'; question: string; options: Option[] };
type AnswerMap = Record<number, number>;

const categoryMeta = {
  neuroplasticity: { name: 'Neuroplasticity', color: '#38bdf8', accent: 'from-sky-400 to-blue-600', emoji: '🧠' },
  dopamine: { name: 'Dopamine', color: '#fbbf24', accent: 'from-amber-400 to-orange-600', emoji: '⚡' },
  serotonin: { name: 'Serotonin', color: '#2dd4bf', accent: 'from-teal-400 to-emerald-600', emoji: '🌿' },
};

const tierMap = [
  { min: 80, title: 'Brain Champion', desc: 'Exceptional brain habits!' },
  { min: 60, title: 'Power Builder', desc: 'Strong foundation, keep growing.' },
  { min: 40, title: 'Growing Mind', desc: 'Good start, small tweaks help.' },
  { min: 0, title: 'Starter Spark', desc: 'Every habit starts with one step.' },
];

const tipsByCategory = {
  neuroplasticity: [
    'Practice 10 minutes daily learning a new skill — language app, instrument, or puzzle. Repetition rewires circuits.',
    'Move your body 20 minutes most days. Exercise boosts BDNF, the brain’s growth fertilizer.',
    'Protect 8 hours of sleep for memory consolidation and synaptic pruning.'
  ],
  dopamine: [
    'Create a phone-free wind-down 60 minutes before bed. Dim lights, read, stretch.',
    'Use 25-minute focus sprints with 5-minute breaks. Finish a task before checking rewards.',
    'Reward yourself after completion, not before. Small treats reinforce healthy motivation.'
  ],
  serotonin: [
    'Get 20 minutes of morning sunlight outdoors. Light anchors circadian rhythm and mood.',
    'Eat balanced meals with protein, fiber, healthy fats, and water. Gut-brain connection matters.',
    'Keep sleep and wake times consistent ±30 minutes, even on weekends.'
  ]
};

export default function App() {
  const [view, setView] = useState<'home'|'quiz'|'hacks'|'stroop'>('home');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string|null>(null);

  useEffect(() => {
    fetch('/api/questions')
      .then(r => { if (!r.ok) throw new Error('Failed to load'); return r.json(); })
      .then(setQuestions)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-[#fafaf9] text-slate-800 antialiased selection:bg-sky-200">
      <header className="sticky top-0 z-40 backdrop-blur bg-white/70 border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-slate-900">
            <span className="text-2xl">🧠</span>
            <span>Brain Power Hub</span>
          </div>
          <nav className="flex gap-2 text-sm">
            {[
              ['Home','#home'],
              ['Quiz','#quiz'],
              ['Hacks','#hacks'],
              ['Stroop','#stroop'],
            ].map(([label, id]) => (
              <button key={label} onClick={() => document.getElementById(id)?.scrollIntoView({behavior:'smooth'})} className="px-3 py-1.5 rounded-full hover:bg-slate-100 transition">{label}</button>
            ))}
          </nav>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4">
        <section id="home" className="py-16 md:py-24 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-xs font-medium mb-4">Family Health Handbook • Holiday Innovation Challenge</div>
          <h1 className="text-4xl md:text-6xl font-black tracking-tight text-slate-900">Brain Power Hub</h1>
          <p className="mt-4 text-lg md:text-xl text-slate-600 max-w-3xl mx-auto">Explore Neuroplasticity, Dopamine & Serotonin — Family Health Handbook</p>
          <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
            <button onClick={() => document.getElementById('quiz')?.scrollIntoView({behavior:'smooth'})} className="px-6 py-3 rounded-2xl bg-slate-900 text-white font-semibold shadow-lg hover:translate-y-[-1px] transition">Take the Brain Habit Quiz</button>
            <button onClick={() => document.getElementById('hacks')?.scrollIntoView({behavior:'smooth'})} className="px-6 py-3 rounded-2xl bg-white border border-slate-300 font-semibold hover:bg-slate-50 transition">Explore Brain Hacks</button>
          </div>
          <div className="mt-10 grid sm:grid-cols-3 gap-4 max-w-4xl mx-auto">
            {Object.entries(categoryMeta).map(([key, meta]) => (
              <div key={key} className="rounded-2xl p-4 bg-white border border-slate-200 shadow-sm">
                <div className="text-2xl">{meta.emoji}</div>
                <div className="font-semibold mt-1">{meta.name}</div>
                <div className="text-xs text-slate-500 mt-1">Science-inspired habits for growth, motivation & mood</div>
              </div>
            ))}
          </div>
        </section>

        <section id="quiz" className="py-16">
          <h2 className="text-3xl font-bold mb-2">Brain Habit Quiz</h2>
          <p className="text-slate-600 mb-6">10 questions • 1 minute • Track Neuroplasticity, Dopamine & Serotonin habits</p>
          <Quiz questions={questions} loading={loading} error={error} />
        </section>

        <section id="hacks" className="py-16">
          <h2 className="text-3xl font-bold mb-2">Brain Hacks Mini-Guide</h2>
          <BrainHacks />
        </section>

        <section id="stroop" className="py-16">
          <h2 className="text-3xl font-bold mb-2">Stroop Effect Challenge</h2>
          <p className="text-slate-600 mb-6">30 seconds • Click the text color, not the word</p>
          <StroopGame />
        </section>
      </main>

      <footer className="border-t border-slate-200 mt-16">
        <div className="max-w-6xl mx-auto px-4 py-8 text-sm text-slate-500">
          Family Health Handbook • Brain Power Project • Holiday Innovation Challenge<br/>
          For educational awareness only — not medical advice.
        </div>
      </footer>
    </div>
  );
}

function Quiz({ questions, loading, error }: { questions: Question[]; loading: boolean; error: string|null }) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<AnswerMap>({});
  const [selected, setSelected] = useState<number|null>(null);
  const [showResult, setShowResult] = useState(false);
  const [result, setResult] = useState<any>(null);

  const current = questions[index];
  const progress = questions.length ? ((index) / questions.length) * 100 : 0;

  if (loading) return <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">Loading questions…</div>;
  if (error) return <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-red-700">Error: {error}</div>;
  if (!questions.length) return <div className="rounded-2xl border border-slate-200 bg-white p-8">No questions available.</div>;

  const handleSelect = (optIdx: number) => setSelected(optIdx);
  const next = () => {
    if (selected == null) return;
    const score = current.options[selected].score;
    setAnswers(a => ({ ...a, [current.id]: score }));
    setSelected(null);
    if (index < questions.length - 1) setIndex(i => i + 1);
    else finish();
  };
  const back = () => {
    if (index > 0) {
      setIndex(i => i - 1);
      setSelected(null);
    }
  };
  const finish = async () => {
    const scores = questions.map(q => ({ q, score: answers[q.id] ?? 0 }));
    const totalMax = questions.reduce((s,q)=>s+Math.max(...q.options.map(o=>o.score)),0);
    const total = scores.reduce((s,x)=>s+x.score,0);
    const overall = Math.round((total/totalMax)*100);
    const catSums: Record<string,{sum:number,max:number}> = {};
    questions.forEach(q => {
      const max = Math.max(...q.options.map(o=>o.score));
      if (!catSums[q.category]) catSums[q.category] = {sum:0,max:0};
      catSums[q.category].sum += answers[q.id] ?? 0;
      catSums[q.category].max += max;
    });
    const neuro = Math.round((catSums.neuroplasticity.sum / catSums.neuroplasticity.max)*100);
    const dopamine = Math.round((catSums.dopamine.sum / catSums.dopamine.max)*100);
    const serotonin = Math.round((catSums.serotonin.sum / catSums.serotonin.max)*100);
    const tier = tierMap.find(t=>overall>=t.min)!;
    const res = { overall, neuro, dopamine, serotonin, tier, answers };
    setResult(res);
    setShowResult(true);
    try {
      await fetch('/api/results', {
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body: JSON.stringify({ overall_score: overall, neuro_score: neuro, dopamine_score: dopamine, serotonin_score: serotonin, tier: tier.title, answers })
      });
    } catch {}
  };

  if (showResult && result) {
    return <ResultView result={result} onRetake={() => { setShowResult(false); setIndex(0); setAnswers({}); setResult(null); }} />;
  }

  return (
    <div className="rounded-3xl border border-slate-200 bg-white shadow-sm p-4 md:p-8">
      <div className="mb-4">
        <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
          <div className="h-full bg-slate-900 transition-all" style={{width:`${progress}%`}} />
        </div>
        <div className="text-xs text-slate-500 mt-1">Question {index+1} of {questions.length}</div>
      </div>
      <div className="flex items-center gap-3 mb-4">
        <span className="text-xl">{categoryMeta[current.category].emoji}</span>
        <span className="text-sm font-semibold px-2 py-1 rounded-full" style={{background: `${categoryMeta[current.category].color}22`, color: categoryMeta[current.category].color}}>{categoryMeta[current.category].name}</span>
      </div>
      <h3 className="text-xl md:text-2xl font-bold mb-6">{current.question}</h3>
      <div className="grid gap-3">
        {current.options.map((opt, i) => (
          <button key={i} onClick={()=>handleSelect(i)} className={`text-left p-4 rounded-2xl border transition ${selected===i ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-200 hover:border-slate-300 bg-white'}`}>
            {opt.text}
          </button>
        ))}
      </div>
      <div className="flex justify-between mt-8">
        <button onClick={back} disabled={index===0} className="px-4 py-2 rounded-xl border border-slate-300 disabled:opacity-40">Back</button>
        <button onClick={next} className="px-6 py-2 rounded-xl bg-slate-900 text-white font-semibold disabled:opacity-40" disabled={selected==null}>{index===questions.length-1 ? 'Finish' : 'Next'}</button>
      </div>
    </div>
  );
}

function ResultView({ result, onRetake }: { result: any; onRetake: ()=>void }) {
  const { overall, neuro, dopamine, serotonin, tier } = result;
  const scores = [
    {key:'neuroplasticity', label:'Neuroplasticity', value: neuro},
    {key:'dopamine', label:'Dopamine', value: dopamine},
    {key:'serotonin', label:'Serotonin', value: serotonin},
  ];
  const lowest = scores.reduce((a,b)=> a.value < b.value ? a : b);
  const tips = tipsByCategory[lowest.key as keyof typeof tipsByCategory];

  return (
    <div className="rounded-3xl border border-slate-200 bg-white shadow-sm p-6 md:p-10">
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-28 h-28 rounded-full bg-slate-900 text-white text-4xl font-black">{overall}</div>
        <h3 className="mt-4 text-2xl font-bold">{tier.title}</h3>
        <p className="text-slate-600">{tier.desc}</p>
      </div>
      <div className="grid md:grid-cols-3 gap-4 mt-8">
        {scores.map(s => (
          <div key={s.key} className="rounded-2xl border border-slate-200 p-4">
            <div className="flex items-center gap-2">
              <span className="text-xl">{categoryMeta[s.key as keyof typeof categoryMeta].emoji}</span>
              <div className="font-semibold">{s.label}</div>
            </div>
            <div className="mt-3 h-3 bg-slate-100 rounded-full overflow-hidden">
              <div className="h-full" style={{width:`${s.value}%`, background: categoryMeta[s.key as keyof typeof categoryMeta].color}} />
            </div>
            <div className="text-sm text-slate-500 mt-1">{s.value}%</div>
          </div>
        ))}
      </div>

      <div className="mt-8 rounded-2xl bg-amber-50 border border-amber-200 p-5">
        <h4 className="font-bold mb-2">Focus Area: {categoryMeta[lowest.key as keyof typeof categoryMeta].name}</h4>
        <ul className="list-disc pl-5 space-y-2 text-sm">
          {tips.map((t,i)=><li key={i}>{t}</li>)}
        </ul>
      </div>

      <div className="flex flex-wrap gap-3 mt-8 justify-center">
        <button onClick={onRetake} className="px-5 py-2 rounded-xl bg-slate-900 text-white font-semibold">Retake Quiz</button>
        <button onClick={()=>window.print()} className="px-5 py-2 rounded-xl border border-slate-300">Print / Save Result</button>
      </div>
    </div>
  );
}

function BrainHacks() {
  const [active, setActive] = useState<keyof typeof categoryMeta>('neuroplasticity');
  return (
    <div className="grid md:grid-cols-3 gap-4">
      {Object.entries(categoryMeta).map(([key, meta]) => (
        <div key={key} className={`rounded-3xl border p-6 bg-white ${active===key ? 'border-slate-900 shadow-md' : 'border-slate-200'}`}>
          <div className="flex items-center gap-2 mb-3">
            <span className="text-2xl">{meta.emoji}</span>
            <h3 className="font-bold text-lg">{meta.name}</h3>
          </div>
          <p className="text-sm text-slate-600 mb-4">
            {key==='neuroplasticity' && 'Your brain rewires with experience. New skills, movement, and sleep strengthen connections.'}
            {key==='dopamine' && 'Dopamine drives motivation and reward. Healthy habits build steady focus instead of spikes.'}
            {key==='serotonin' && 'Serotonin supports mood, sleep, and calm. Light, nutrition, and routine matter.'}
          </p>
          <button onClick={()=>setActive(key as any)} className="text-sm underline">View challenges →</button>
          {active===key && (
            <div className="mt-4 space-y-3">
              {(key==='neuroplasticity' ? [
                '2-min non-dominant hand: brush teeth or draw a circle.',
                'Learn 3 new words and use them today.',
                '10 squats + 30 sec balance on one leg.'
              ] : key==='dopamine' ? [
                'Phone in another room for 25 min focus sprint.',
                'Do one task fully before opening social apps.',
                'Walk 5 minutes after meals to reset reward loop.'
              ] : [
                'Morning sunlight 10-20 min without sunglasses.',
                'Hydrate + protein/fiber breakfast.',
                'Consistent bedtime and wake time ±30 min.'
              ]).map((c,i)=>(
                <div key={i} className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-sm">{c}</div>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function StroopGame() {
  const colors = ['red','blue','green','orange','purple'];
  const colorMap: Record<string,string> = { red:'#ef4444', blue:'#3b82f6', green:'#10b981', orange:'#f97316', purple:'#a855f7' };
  const [time, setTime] = useState(30);
  const [running, setRunning] = useState(false);
  const [word, setWord] = useState('red');
  const [wordColor, setWordColor] = useState('blue');
  const [score, setScore] = useState(0);
  const [total, setTotal] = useState(0);
  const [accuracy, setAccuracy] = useState(0);
  const timerRef = useRef<number|null>(null);

  const next = () => {
    const w = colors[Math.floor(Math.random()*colors.length)];
    let c = colors[Math.floor(Math.random()*colors.length)];
    while (c===w) c = colors[Math.floor(Math.random()*colors.length)];
    setWord(w);
    setWordColor(c);
  };

  useEffect(()=>{ if (!running) return; timerRef.current = window.setInterval(()=> setTime(t=>{ if(t<=1){ setRunning(false); return 0; } return t-1; }),1000); return ()=>{ if(timerRef.current) clearInterval(timerRef.current); }; },[running]);

  const start = () => { setScore(0); setTotal(0); setAccuracy(0); setTime(30); setRunning(true); next(); };
  const check = (color:string) => {
    if (!running) return;
    setTotal(t=>t+1);
    if (color===wordColor) setScore(s=>s+1);
    next();
  };

  useEffect(()=>{ if (total>0) setAccuracy(Math.round((score/total)*100)); },[score,total]);

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 md:p-10">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="text-2xl font-bold">Time: {time}s</div>
        <div className="text-sm">Score: {score} / {total} • Accuracy: {accuracy}%</div>
        <button onClick={start} className="px-4 py-2 rounded-xl bg-slate-900 text-white font-semibold">{running ? 'Restart' : 'Start 30s'}</button>
      </div>
      <div className="text-center py-12">
        <div className="text-5xl md:text-7xl font-black" style={{color: colorMap[wordColor]}}>{word.toUpperCase()}</div>
        <div className="mt-8 grid grid-cols-3 sm:grid-cols-5 gap-3 max-w-xl mx-auto">
          {colors.map(c=>(
            <button key={c} onClick={()=>check(c)} className="py-3 rounded-xl border border-slate-300 hover:border-slate-400 capitalize">{c}</button>
          ))}
        </div>
        <p className="text-xs text-slate-500 mt-4">Click the button matching the TEXT COLOR, not the word.</p>
      </div>
    </div>
  );
}
