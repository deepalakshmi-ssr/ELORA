import { ArrowUpRight, BookOpen, CheckCircle2, Dumbbell, GraduationCap, Heart, Moon, Sparkles } from "lucide-react";

const focusItems = [
  { icon: CheckCircle2, title: "Daily routine", description: "Plan tasks and build consistency", color: "bg-[#E2EEE7]" },
  { icon: Heart, title: "Mental growth", description: "Reflect, reset and take care", color: "bg-[#F3E8E2]" },
  { icon: Dumbbell, title: "Physical growth", description: "Move, hydrate and rest", color: "bg-[#E5EBF5]" },
  { icon: GraduationCap, title: "Academic & career", description: "Make progress on your future", color: "bg-[#EEE8F5]" },
];

export default function Home() {
  return (
    <main className="min-h-screen px-5 py-8 sm:px-10 lg:px-16">
      <div className="mx-auto max-w-6xl">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-2xl bg-companion-ink text-white">
              <Sparkles size={20} />
            </div>
            <div>
              <p className="text-sm font-semibold tracking-wide">PERSONAL COMPANION</p>
              <p className="text-xs text-companion-muted">Your space to grow</p>
            </div>
          </div>
          <button className="rounded-full border border-[#D9E1DC] bg-white px-4 py-2 text-sm text-companion-ink">Profile</button>
        </header>

        <section className="mt-12 overflow-hidden rounded-[2rem] bg-companion-ink p-7 text-white sm:p-10">
          <div className="max-w-2xl">
            <p className="text-sm text-[#BBD7CD]">YOUR DAILY SPACE</p>
            <h1 className="mt-3 text-3xl font-semibold leading-tight sm:text-5xl">A little progress,<br />every single day.</h1>
            <p className="mt-4 max-w-lg text-sm leading-6 text-[#D2E0DB] sm:text-base">Build routines, care for your mind and body, and keep moving towards the future you want.</p>
            <button className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#C5E3D5] px-5 py-3 text-sm font-semibold text-[#17352E]">Explore your day <ArrowUpRight size={16}/></button>
          </div>
        </section>

        <section className="mt-9">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-companion-muted">Your foundations</p>
              <h2 className="mt-2 text-2xl font-semibold">Grow in every area</h2>
            </div>
            <span className="hidden text-sm text-companion-muted sm:block">Four areas to begin</span>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {focusItems.map(({ icon: Icon, title, description, color }) => (
              <div key={title} className="rounded-3xl border border-[#E3E8E3] bg-white p-5 transition hover:-translate-y-0.5">
                <div className={`grid h-12 w-12 place-items-center rounded-2xl ${color}`}><Icon size={22}/></div>
                <h3 className="mt-4 text-lg font-semibold">{title}</h3>
                <p className="mt-1 text-sm text-companion-muted">{description}</p>
                <div className="mt-5 flex items-center justify-between border-t border-[#EDF0ED] pt-4 text-sm">
                  <span className="text-companion-muted">Ready to explore</span><ArrowUpRight size={16} className="text-companion-accent"/>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-8 grid gap-4 sm:grid-cols-2">
          <div className="rounded-3xl border border-[#E3E8E3] bg-white p-6">
            <div className="flex items-center gap-3"><BookOpen size={20}/><h3 className="font-semibold">Small daily inspiration</h3></div>
            <p className="mt-4 text-lg leading-7">“You do not have to be perfect. You only have to keep showing up.”</p>
            <p className="mt-3 text-sm text-companion-muted">A reminder for today</p>
          </div>
          <div className="rounded-3xl border border-[#E3E8E3] bg-[#E8F0EA] p-6">
            <div className="flex items-center gap-3"><Moon size={20}/><h3 className="font-semibold">Make space to reset</h3></div>
            <p className="mt-4 text-sm leading-6 text-[#435D54]">This starter is just the beginning. We’ll build your routines, reminders and progress tools one module at a time.</p>
          </div>
        </section>

        <footer className="mt-12 pb-5 text-center text-xs text-companion-muted">A quiet space for everyday growth.</footer>
      </div>
    </main>
  );
}
