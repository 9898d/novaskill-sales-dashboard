import { StrictMode, useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowDownRight, ArrowRight, ArrowUpRight, BarChart3, CalendarDays, Calculator, ChevronRight, Clock3, Filter, LayoutDashboard, Lightbulb, Moon, Phone, TrendingUp, Users, Zap } from 'lucide-react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { months, peaks, outsourcing, funnel, staffing } from './data';
import { calculateShift, calculateStaff, growth, ratio } from './calculations';
import './styles.css';

const number = (value: number, precision = 0) => new Intl.NumberFormat('ru-RU', { maximumFractionDigits: precision }).format(value);
const nav = [
  { id: 'overview', label: 'Обзор', icon: LayoutDashboard },
  { id: 'dynamics', label: 'Динамика потока', icon: TrendingUp },
  { id: 'outsourcing', label: 'Аутсорсинг', icon: Phone },
  { id: 'funnel', label: 'Воронка продаж', icon: Filter },
  { id: 'calculator', label: 'Калькулятор штата', icon: Calculator },
  { id: 'recommendation', label: 'Рекомендация', icon: Lightbulb },
];

function Switcher<T extends string | number>({ label, options, value, onChange }: {
  label: string; options: { value: T; label: string }[]; value: T; onChange: (value: T) => void;
}) {
  return <div className="switcher" role="group" aria-label={label}>{options.map(option =>
    <button key={option.value} type="button" aria-pressed={option.value === value} onClick={() => onChange(option.value)}>{option.label}</button>
  )}</div>;
}

function SectionTitle({ title, children }: { title: string; children: ReactNode }) {
  return <div className="section-title"><h2>{title}</h2><p>{children}</p></div>;
}

function Metric({ label, value, detail, icon }: { label: string; value: ReactNode; detail?: ReactNode; icon?: ReactNode }) {
  return <div className="card metric"><div className="metric-label">{label}{icon && <span className="metric-icon">{icon}</span>}</div><strong>{value}</strong>{detail && <div className="metric-detail">{detail}</div>}</div>;
}

function Overview() {
  const [month, setMonth] = useState(2);
  const current = months[month];
  return <section id="overview">
    <div className="hero">
      <div className="hero-meta"><CalendarDays size={15} /> Июнь – август 2026</div>
      <h1>Аналитика продаж</h1>
      <p>Оценка нагрузки на отдел продаж и расчёт штата<br className="desktop-break" /> для перехода к собственной команде.</p>
      <a className="hero-link" href="#recommendation">Показать рекомендацию <ArrowRight size={17} /></a>
      <div className="hero-art" aria-hidden="true"><i /><i /><i /><i /><i /></div>
    </div>
    <div className="overview-heading">
      <SectionTitle title="Ключевые показатели">Среднесуточный поток обращений</SectionTitle>
      <Switcher label="Месяц" options={months.map(({ name }, index) => ({ label: name, value: index }))} value={month} onChange={setMonth} />
    </div>
    <div className="grid three" aria-live="polite">
      <Metric label="Тёплые контакты" value={current.warm} icon={<Users size={19} />} detail={<><span className="growth"><ArrowUpRight size={14} /> +{number(growth(months[0].warm, months[2].warm), 1)}%</span> июнь → август</>} />
      <Metric label="Горячие заявки" value={current.hot} icon={<Zap size={19} />} detail={<><span className="growth"><ArrowUpRight size={14} /> +{number(growth(months[0].hot, months[2].hot))}%</span> июнь → август</>} />
      <Metric label="Соотношение потоков" value={`${number(ratio(current.warm, current.hot), 1)} : 1`} icon={<BarChart3 size={19} />} detail="Тёплых контактов на горячую заявку" />
    </div>
  </section>;
}

function Dynamics() {
  return <section id="dynamics">
    <SectionTitle title="Динамика и пиковая нагрузка">Рост входящего потока и нагрузка в дни живых запусков</SectionTitle>
    <div className="dynamics-grid">
      <div className="card chart-card">
        <h3>Поток обращений по месяцам</h3>
        <p>Среднее количество в день</p>
        <div className="chart" role="img" aria-label={months.map(month => `${month.name}: ${month.warm} тёплых контактов, ${month.hot} горячих заявок`).join('. ')}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={months} margin={{ top: 12, right: 12, bottom: 0, left: 0 }}>
              <defs><linearGradient id="warm-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#4165ef" stopOpacity={0.25} /><stop offset="100%" stopColor="#4165ef" stopOpacity={0.02} /></linearGradient></defs>
              <CartesianGrid vertical={false} stroke="#e8edf5" strokeDasharray="4 4" />
              <XAxis dataKey="name" tickLine={false} axisLine={false} tickMargin={10} />
              <YAxis width={34} tickLine={false} axisLine={false} domain={[0, 200]} ticks={[0, 50, 100, 150, 200]} />
              <Tooltip />
              <Area dataKey="warm" name="Тёплые контакты" type="monotone" stroke="#4165ef" strokeWidth={3} fill="url(#warm-fill)" dot={{ r: 4, fill: '#4165ef' }} />
              <Area dataKey="hot" name="Горячие заявки" type="monotone" stroke="#0f9f8d" strokeWidth={3} fill="#0f9f8d" fillOpacity={0.08} dot={{ r: 4, fill: '#0f9f8d' }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="legend"><span>Тёплые контакты</span><span>Горячие заявки</span></div>
      </div>
      <div className="card peak-card">
        <h3><span className="metric-icon amber"><Zap size={18} /></span> Пики запусков</h3>
        <dl><div><dt>В среднем в день запуска</dt><dd>{peaks.launch} <small>конт.</small></dd></div>
        <div><dt>Максимум за день</dt><dd>{peaks.max} <small>конт.</small></dd></div>
        <div><dt>Пик горячих заявок</dt><dd>{peaks.hot} <small>за день</small></dd></div>
        <div><dt>Обычная длительность пика</dt><dd>{peaks.days} <small>дня</small></dd></div></dl>
        <div className="evening"><Moon size={18} /><span><b>{peaks.evening}%</b> контактов поступают<br /> с {peaks.window.replace('–', ' до ')}</span></div>
      </div>
    </div>
  </section>;
}

function Outsourcing() {
  return <section id="outsourcing">
    <SectionTitle title="Эффективность аутсорсинга">Штат, активность менеджеров и скорость первого касания</SectionTitle>
    <div className="grid three compact">
      <Metric label="Менеджеров в штате" value={outsourcing.staff} />
      <Metric label="Менеджеров в смене в среднем" value={number(outsourcing.shift, 1)} />
      <Metric label="Попыток звонка на менеджера в день" value={outsourcing.calls} />
      <Metric label="Сообщений на менеджера в день" value={outsourcing.messages} />
      <Metric label="Телефонная активность в день" value={`${outsourcing.phoneMinutes} мин`} detail="На менеджера, включая гудки" />
      <Metric label="Зафиксированная активность в день" value={`${number(outsourcing.recordedHours, 1)} ч`} detail="На менеджера. Полезные часы оцениваются отдельно." />
    </div>
    <div className="card speed-card"><h3><Clock3 size={19} /> Скорость обработки</h3>
      <div className="speed-grid"><div className="median"><strong>{outsourcing.median}</strong><span>Медиана первого касания</span></div>
        <div>{[
          { label: 'Ответ за 15 минут', value: outsourcing.fast },
          { label: 'Ответ за 3 рабочих часа', value: outsourcing.withinThreeHours },
          { label: 'Сначала отвечает только автоматика', value: outsourcing.automated },
        ].map(item => <div className="speed-row" key={item.label}><div><span>{item.label}</span><b>{item.value}%</b></div><div className="track"><div style={{ width: `${item.value}%` }} /></div></div>)}</div>
      </div>
    </div>
  </section>;
}

function Funnel() {
  const [source, setSource] = useState<'warm' | 'hot'>('warm');
  return <section id="funnel">
    <SectionTitle title="Воронка продаж">Доля от исходных 100 обращений выбранного типа</SectionTitle>
    <div className="card funnel-card">
      <Switcher label="Тип обращений" options={[{ value: 'warm', label: 'Тёплые контакты' }, { value: 'hot', label: 'Горячие заявки' }]} value={source} onChange={setSource} />
      <div className={`funnel-bars ${source}`} aria-live="polite" aria-label={source === 'warm' ? 'Из 100 тёплых контактов' : 'Из 100 горячих заявок'}>
        {funnel.map(step => <div key={step.label} className="funnel-row"><div><span>{step.label}</span><strong>{step[source]}%</strong></div><div className="track"><div style={{ width: `${step[source]}%` }} /></div></div>)}
      </div>
    </div>
  </section>;
}

function CalculatorSection() {
  const staff = calculateStaff();
  const [managers, setManagers] = useState(staff.minimum);
  const shift = calculateShift(managers);
  return <section id="calculator">
    <SectionTitle title="Калькулятор собственного штата">Потребность — {staffing.dailyHours} полезных часов в день, мощность — {staffing.hoursPerShift} полезных часов на менеджера за смену</SectionTitle>
    <div className="card calculator-card">
      <div className="slider-heading"><label htmlFor="managers">Менеджеров в смене</label><output htmlFor="managers">{managers}</output></div>
      <input id="managers" type="range" min={1} max={16} value={managers} onChange={event => setManagers(event.currentTarget.valueAsNumber)} />
      <div className="range-labels"><span>1</span><span>16</span></div>
      <div className="grid four shift-grid" aria-live="polite">
        <Metric label="Нагрузка на менеджера" value={`${number(shift.perManager, 2)} ч`} />
        <Metric label="Мощность команды" value={`${shift.capacity} ч`} />
        <Metric label="Загрузка команды" value={`${number(shift.utilization, 1)}%`} />
        <Metric label={shift.status} value={<span className={shift.difference < 0 ? 'negative' : 'positive'}>{shift.difference > 0 ? '+' : '−'}{Math.abs(shift.difference)} ч</span>} detail={shift.difference < 0 ? 'Не хватает' : 'Свободно'} />
      </div>
      <p className="note">Расчёт использует текущую потребность в {staffing.dailyHours} полезных часах в день. Изменение трудоёмкости по месяцам находится за пределами модели.</p>
    </div>
    <div className="grid four staff-grid">
      <Metric label="Минимум в смене" value={staff.minimum} detail={`⌈${staffing.dailyHours} ÷ ${staffing.hoursPerShift}⌉ = ${staff.minimum}`} />
      <Metric label="Штат · 6 смен в неделю" value={staff.sixDays} detail={`⌈${staff.minimum} × ${staffing.daysPerWeek} ÷ 6⌉ = ${staff.sixDays}`} />
      <Metric label="Базовый штат · 5/2" value={staff.fiveDays} detail={`⌈${staff.minimum} × ${staffing.daysPerWeek} ÷ 5⌉ = ${staff.fiveDays}`} />
      <Metric label="Штат с резервом 20%" value={staff.withReserve} detail={`⌈${staff.fiveDays} × ${number(1 + staffing.reserve, 1)}⌉ = ${staff.withReserve}`} />
    </div>
    <p className="note">Резерв 20% — авторское допущение. Достаточность штата на максимальном пике требует проверки в пилоте.</p>
  </section>;
}

function Recommendation() {
  const staff = calculateStaff();
  return <section id="recommendation" className="recommendation">
    <div className="recommendation-icon"><Lightbulb size={24} /></div>
    <SectionTitle title="Начать с пилота собственного отдела">Базовый штат — {staff.fiveDays} менеджеров на графике 5/2. При необходимости дополнительного резерва — до {staff.withReserve}.</SectionTitle>
    <div className="recommendation-content">
      <div><h3>Почему стоит начать переход</h3><p>Тёплый поток вырос на {number(growth(months[0].warm, months[2].warm), 1)}%, горячий — на {number(growth(months[0].hot, months[2].hot))}%. При этом {peaks.evening}% контактов поступают вечером, медиана первого касания составляет {outsourcing.median}, а {funnel.at(-1)?.hot}% горячих заявок оплачиваются полностью за 14 дней.</p></div>
      <div><h3>Что проверить в пилоте</h3><p>Усильте вечерние смены и временно добавляйте ресурсы в дни запусков. Контролируйте качество обработки и сравните затраты, конверсию и скорость первого касания с аутсорсингом.</p></div>
    </div>
    <p className="decision"><ArrowDownRight size={20} /> Решение о полном переходе примите по итогам пилота. Для оценки окупаемости нужны финансовые данные.</p>
  </section>;
}

function App() {
  const [active, setActive] = useState(location.hash.slice(1) || 'overview');
  return <div className="shell" onClick={event => {
    const anchor = (event.target as Element).closest('a[href^="#"]');
    if (anchor) setActive(anchor.getAttribute('href')!.slice(1));
  }}>
    <aside className="sidebar">
      <a href="#overview" className="brand"><span><BarChart3 size={23} /></span><div>NovaSkill<small>Sales Dashboard</small></div></a>
      <nav aria-label="Разделы отчёта">
        {nav.map(({ id, label, icon: Icon }) => <a key={id} href={`#${id}`} aria-current={active === id ? 'location' : undefined}><Icon size={18} />{label}</a>)}
      </nav>
      <div className="sidebar-footer"><span /> Данные вымышлены</div>
    </aside>
    <div className="workspace">
      <header className="topbar"><div>Отчёты <ChevronRight size={14} /> <b>Продажи</b></div><span><CalendarDays size={16} /> Июнь – август 2026</span></header>
      <main>
        <Overview />
        <Dynamics />
        <Outsourcing />
        <Funnel />
        <CalculatorSection />
        <Recommendation />
      </main>
    </div>
  </div>;
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
