"use client";

import { useEffect, useState } from "react";
import {
  ArrowLeft,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Circle,
  Clock,
  GraduationCap,
  Plus,
  Trash2,
  Target,
  Trophy,
} from "lucide-react";
import Link from "next/link";
import { getEloraData, saveEloraData } from "@/lib/elora-data";

type Subject = {
  id: number;
  name: string;
  color: string;
};

type Assignment = {
  id: number;
  title: string;
  subject: string;
  dueDate: string;
  done: boolean;
};

type StudySession = {
  id: number;
  subject: string;
  duration: number;
  date: string;
};

type Exam = {
  id: number;
  subject: string;
  date: string;
};

type AcademicData = {
  subjects: Subject[];
  assignments: Assignment[];
  sessions: StudySession[];
  exams: Exam[];
};

const STORAGE_KEY = "elora-academics";

const colors = [
  "bg-emerald-100 text-emerald-700",
  "bg-violet-100 text-violet-700",
  "bg-amber-100 text-amber-700",
  "bg-sky-100 text-sky-700",
  "bg-rose-100 text-rose-700",
  "bg-teal-100 text-teal-700",
];

const emptyData: AcademicData = {
  subjects: [],
  assignments: [],
  sessions: [],
  exams: [],
};

export default function AcademicsPage() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [sessions, setSessions] = useState<StudySession[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [syncStatus, setSyncStatus] = useState("Loading academics...");

  const [subjectInput, setSubjectInput] = useState("");
  const [assignmentInput, setAssignmentInput] = useState("");
  const [assignmentSubject, setAssignmentSubject] = useState("");
  const [assignmentDate, setAssignmentDate] = useState("");

  const [sessionSubject, setSessionSubject] = useState("");
  const [sessionDuration, setSessionDuration] = useState("30");

  const [examSubject, setExamSubject] = useState("");
  const [examDate, setExamDate] = useState("");

  const today = new Date().toISOString().split("T")[0];

  useEffect(() => {
    async function loadAcademics() {
      try {
        const cloudData = await getEloraData<AcademicData | null>(
          "academics",
          null
        );

        if (cloudData !== null) {
          const normalizedData: AcademicData = {
            subjects: cloudData.subjects || [],
            assignments: cloudData.assignments || [],
            sessions: cloudData.sessions || [],
            exams: cloudData.exams || [],
          };

          setSubjects(normalizedData.subjects);
          setAssignments(normalizedData.assignments);
          setSessions(normalizedData.sessions);
          setExams(normalizedData.exams);

          localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(normalizedData)
          );

          setSyncStatus("Synced with cloud");
        } else {
          const localData = localStorage.getItem(STORAGE_KEY);

          if (localData) {
            const parsedData = JSON.parse(localData);

            const migratedData: AcademicData = {
              subjects: parsedData.subjects || [],
              assignments: parsedData.assignments || [],
              sessions: parsedData.sessions || [],
              exams: parsedData.exams || [],
            };

            setSubjects(migratedData.subjects);
            setAssignments(migratedData.assignments);
            setSessions(migratedData.sessions);
            setExams(migratedData.exams);

            await saveEloraData("academics", migratedData);
            setSyncStatus("Local data migrated to cloud");
          } else {
            setSubjects(emptyData.subjects);
            setAssignments(emptyData.assignments);
            setSessions(emptyData.sessions);
            setExams(emptyData.exams);

            await saveEloraData("academics", emptyData);
            localStorage.setItem(
              STORAGE_KEY,
              JSON.stringify(emptyData)
            );

            setSyncStatus("Academics synced with cloud");
          }
        }
      } catch (error) {
        console.error("Academics loading error:", error);

        const localData = localStorage.getItem(STORAGE_KEY);

        if (localData) {
          const parsedData = JSON.parse(localData);
          setSubjects(parsedData.subjects || []);
          setAssignments(parsedData.assignments || []);
          setSessions(parsedData.sessions || []);
          setExams(parsedData.exams || []);
        }

        setSyncStatus("Offline - using local data");
      } finally {
        setLoaded(true);
      }
    }

    loadAcademics();
  }, []);

  useEffect(() => {
    if (!loaded) return;

    const data: AcademicData = {
      subjects,
      assignments,
      sessions,
      exams,
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));

    async function syncAcademics() {
      try {
        await saveEloraData("academics", data);
        setSyncStatus("Synced with cloud");
      } catch (error) {
        console.error("Academics sync error:", error);
        setSyncStatus("Offline - changes saved locally");
      }
    }

    syncAcademics();
  }, [subjects, assignments, sessions, exams, loaded]);

  const addSubject = () => {
    if (!subjectInput.trim()) return;

    const newSubject: Subject = {
      id: Date.now(),
      name: subjectInput.trim(),
      color: colors[subjects.length % colors.length],
    };

    setSubjects((prev) => [...prev, newSubject]);
    setSubjectInput("");
  };

  const deleteSubject = (id: number) => {
    const subject = subjects.find((s) => s.id === id);
    if (!subject) return;

    setSubjects((prev) => prev.filter((s) => s.id !== id));
    setAssignments((prev) =>
      prev.filter((a) => a.subject !== subject.name)
    );
    setSessions((prev) =>
      prev.filter((s) => s.subject !== subject.name)
    );
    setExams((prev) =>
      prev.filter((e) => e.subject !== subject.name)
    );
  };

  const addAssignment = () => {
    if (!assignmentInput.trim() || !assignmentSubject || !assignmentDate)
      return;

    setAssignments((prev) => [
      ...prev,
      {
        id: Date.now(),
        title: assignmentInput.trim(),
        subject: assignmentSubject,
        dueDate: assignmentDate,
        done: false,
      },
    ]);

    setAssignmentInput("");
    setAssignmentDate("");
  };

  const toggleAssignment = (id: number) => {
    setAssignments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, done: !a.done } : a))
    );
  };

  const deleteAssignment = (id: number) => {
    setAssignments((prev) => prev.filter((a) => a.id !== id));
  };

  const addSession = () => {
    if (!sessionSubject || !sessionDuration) return;

    setSessions((prev) => [
      ...prev,
      {
        id: Date.now(),
        subject: sessionSubject,
        duration: Number(sessionDuration),
        date: today,
      },
    ]);

    setSessionDuration("30");
  };

  const deleteSession = (id: number) => {
    setSessions((prev) => prev.filter((s) => s.id !== id));
  };

  const addExam = () => {
    if (!examSubject || !examDate) return;

    setExams((prev) => [
      ...prev,
      { id: Date.now(), subject: examSubject, date: examDate },
    ]);

    setExamDate("");
  };

  const deleteExam = (id: number) => {
    setExams((prev) => prev.filter((e) => e.id !== id));
  };

  const todaySessions = sessions.filter((s) => s.date === today);
  const todayMinutes = todaySessions.reduce((sum, s) => sum + s.duration, 0);
  const totalStudyMinutes = sessions.reduce((sum, s) => sum + s.duration, 0);

  const completedAssignments = assignments.filter((a) => a.done).length;
  const pendingAssignments = assignments.filter((a) => !a.done);

  const upcomingExams = [...exams].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  const daysUntil = (date: string) => {
    const examDay = new Date(date + "T00:00:00");
    const currentDay = new Date(today + "T00:00:00");
    return Math.ceil(
      (examDay.getTime() - currentDay.getTime()) / (1000 * 60 * 60 * 24)
    );
  };

  const formatMinutes = (minutes: number) => {
    const hrs = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hrs === 0) return `${mins} min`;
    if (mins === 0) return `${hrs} hr`;
    return `${hrs} hr ${mins} min`;
  };

  const card =
    "rounded-3xl border border-[#e7e9df] bg-white p-5 shadow-sm";
  const input =
    "w-full rounded-xl border border-[#e5e7df] bg-[#fafbf7] px-4 py-3 text-sm text-[#44483f] outline-none transition focus:border-[#8da58c]";
  const button =
    "rounded-xl bg-[#758b73] px-4 py-3 text-sm font-medium text-white transition hover:bg-[#61775f] disabled:opacity-40";

  return (
    <main className="min-h-screen bg-[#f7f8f2] px-4 py-6 text-[#41463d] sm:px-8 sm:py-10">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-2 text-sm text-[#7d8577] transition hover:text-[#41463d]"
        >
          <ArrowLeft size={17} />
          Back to dashboard
        </Link>

        <header className="mb-8">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-[#e3eadc] p-3 text-[#70876c]">
              <GraduationCap size={27} />
            </div>
            <div>
              <h1 className="text-3xl font-semibold tracking-tight">
                Academics
              </h1>
              <p className="mt-1 text-sm text-[#858b7d]">
                Make learning a part of your everyday growth.
              </p>
              <p className="mt-1 text-xs text-[#858b7d]">
                {syncStatus}
              </p>
            </div>
          </div>
        </header>

        {/* Overview */}

        <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className={card}>
            <div className="mb-4 flex items-center justify-between">
              <BookOpen className="text-[#82977d]" size={21} />
              <span className="text-xs text-[#92988a]">Subjects</span>
            </div>
            <p className="text-3xl font-semibold">{subjects.length}</p>
            <p className="mt-1 text-sm text-[#858b7d]">Subjects registered</p>
          </div>

          <div className={card}>
            <div className="mb-4 flex items-center justify-between">
              <Clock className="text-[#82977d]" size={21} />
              <span className="text-xs text-[#92988a]">Today</span>
            </div>
            <p className="text-3xl font-semibold">{formatMinutes(todayMinutes)}</p>
            <p className="mt-1 text-sm text-[#858b7d]">Study time today</p>
          </div>

          <div className={card}>
            <div className="mb-4 flex items-center justify-between">
              <Target className="text-[#82977d]" size={21} />
              <span className="text-xs text-[#92988a]">Assignments</span>
            </div>
            <p className="text-3xl font-semibold">
              {completedAssignments}/{assignments.length}
            </p>
            <p className="mt-1 text-sm text-[#858b7d]">Completed assignments</p>
          </div>

          <div className={card}>
            <div className="mb-4 flex items-center justify-between">
              <Trophy className="text-[#82977d]" size={21} />
              <span className="text-xs text-[#92988a]">All time</span>
            </div>
            <p className="text-3xl font-semibold">
              {formatMinutes(totalStudyMinutes)}
            </p>
            <p className="mt-1 text-sm text-[#858b7d]">Total study time</p>
          </div>
        </section>

        {/* Subjects */}

        <section className={`${card} mb-8`}>
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold">My subjects</h2>
              <p className="mt-1 text-sm text-[#858b7d]">
                Organize your semester subjects.
              </p>
            </div>
            <BookOpen className="text-[#82977d]" />
          </div>

          <div className="mb-5 flex flex-col gap-3 sm:flex-row">
            <input
              value={subjectInput}
              onChange={(e) => setSubjectInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addSubject()}
              placeholder="Enter subject name"
              className={input}
            />
            <button onClick={addSubject} className={button}>
              <span className="flex items-center justify-center gap-2">
                <Plus size={17} /> Add subject
              </span>
            </button>
          </div>

          {subjects.length === 0 ? (
            <div className="rounded-2xl bg-[#f7f8f2] p-8 text-center">
              <BookOpen className="mx-auto mb-3 text-[#a1aa96]" size={30} />
              <p className="text-sm text-[#858b7d]">
                Add your subjects to start organizing your academics.
              </p>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {subjects.map((subject) => (
                <div
                  key={subject.id}
                  className="flex items-center justify-between rounded-2xl border border-[#e7e9df] bg-[#fafbf7] p-4"
                >
                  <div className="flex items-center gap-3">
                    <div className={`rounded-xl p-3 ${subject.color}`}>
                      <BookOpen size={18} />
                    </div>
                    <p className="font-medium">{subject.name}</p>
                  </div>
                  <button
                    onClick={() => deleteSubject(subject.id)}
                    className="rounded-lg p-2 text-[#a3a79b] transition hover:bg-red-50 hover:text-red-500"
                    aria-label={`Delete ${subject.name}`}
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Study sessions */}

        <section className={`${card} mb-8`}>
          <div className="mb-5">
            <h2 className="text-xl font-semibold">Study sessions</h2>
            <p className="mt-1 text-sm text-[#858b7d]">
              Record the time you spend learning today.
            </p>
          </div>

          {subjects.length === 0 ? (
            <p className="rounded-xl bg-[#f7f8f2] p-4 text-sm text-[#858b7d]">
              Add a subject first to log study sessions.
            </p>
          ) : (
            <div className="mb-5 grid gap-3 sm:grid-cols-3">
              <select
                value={sessionSubject}
                onChange={(e) => setSessionSubject(e.target.value)}
                className={input}
              >
                <option value="">Select subject</option>
                {subjects.map((s) => (
                  <option key={s.id} value={s.name}>
                    {s.name}
                  </option>
                ))}
              </select>

              <select
                value={sessionDuration}
                onChange={(e) => setSessionDuration(e.target.value)}
                className={input}
              >
                <option value="15">15 minutes</option>
                <option value="30">30 minutes</option>
                <option value="45">45 minutes</option>
                <option value="60">1 hour</option>
                <option value="90">1.5 hours</option>
                <option value="120">2 hours</option>
                <option value="180">3 hours</option>
              </select>

              <button onClick={addSession} className={button}>
                <span className="flex items-center justify-center gap-2">
                  <Plus size={17} /> Log study session
                </span>
              </button>
            </div>
          )}

          <div className="space-y-3">
            {todaySessions.length === 0 ? (
              <p className="rounded-xl bg-[#f7f8f2] p-4 text-sm text-[#858b7d]">
                No study sessions logged today.
              </p>
            ) : (
              todaySessions.map((session) => (
                <div
                  key={session.id}
                  className="flex items-center justify-between rounded-2xl bg-[#f7f8f2] p-4"
                >
                  <div>
                    <p className="font-medium">{session.subject}</p>
                    <p className="mt-1 text-sm text-[#858b7d]">
                      {formatMinutes(session.duration)}
                    </p>
                  </div>
                  <button
                    onClick={() => deleteSession(session.id)}
                    className="rounded-lg p-2 text-[#a3a79b] transition hover:text-red-500"
                    aria-label="Delete study session"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Assignments */}

        <section className={`${card} mb-8`}>
          <div className="mb-5">
            <h2 className="text-xl font-semibold">Assignments</h2>
            <p className="mt-1 text-sm text-[#858b7d]">
              Stay ahead of deadlines.
            </p>
          </div>

          {subjects.length === 0 ? (
            <p className="rounded-xl bg-[#f7f8f2] p-4 text-sm text-[#858b7d]">
              Add a subject first to create assignments.
            </p>
          ) : (
            <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <input
                value={assignmentInput}
                onChange={(e) => setAssignmentInput(e.target.value)}
                placeholder="Assignment title"
                className={input}
              />

              <select
                value={assignmentSubject}
                onChange={(e) => setAssignmentSubject(e.target.value)}
                className={input}
              >
                <option value="">Select subject</option>
                {subjects.map((s) => (
                  <option key={s.id} value={s.name}>
                    {s.name}
                  </option>
                ))}
              </select>

              <div className="flex gap-2">
                <input
                  type="date"
                  value={assignmentDate}
                  onChange={(e) => setAssignmentDate(e.target.value)}
                  className={input}
                />
                <button onClick={addAssignment} className={button}>
                  <Plus size={17} />
                </button>
              </div>
            </div>
          )}

          <div className="mb-4 flex items-center justify-between text-sm">
            <span className="text-[#858b7d]">
              {pendingAssignments.length} pending
            </span>
            <span className="text-[#758b73]">
              {completedAssignments} completed
            </span>
          </div>

          {assignments.length === 0 ? (
            <p className="rounded-xl bg-[#f7f8f2] p-4 text-sm text-[#858b7d]">
              No assignments added yet.
            </p>
          ) : (
            <div className="space-y-3">
              {[...assignments]
                .sort(
                  (a, b) =>
                    new Date(a.dueDate).getTime() -
                    new Date(b.dueDate).getTime()
                )
                .map((assignment) => (
                  <div
                    key={assignment.id}
                    className={`flex items-center justify-between gap-3 rounded-2xl border border-[#e7e9df] p-4 ${
                      assignment.done ? "bg-[#f5f7f1]" : "bg-white"
                    }`}
                  >
                    <button
                      onClick={() => toggleAssignment(assignment.id)}
                      className="flex min-w-0 flex-1 items-center gap-3 text-left"
                    >
                      {assignment.done ? (
                        <CheckCircle2
                          className="shrink-0 text-[#758b73]"
                          size={22}
                        />
                      ) : (
                        <Circle
                          className="shrink-0 text-[#b0b5a8]"
                          size={22}
                        />
                      )}
                      <div className="min-w-0">
                        <p
                          className={`truncate font-medium ${
                            assignment.done
                              ? "text-[#969b8e] line-through"
                              : ""
                          }`}
                        >
                          {assignment.title}
                        </p>
                        <p className="mt-1 text-xs text-[#858b7d]">
                          {assignment.subject} · Due {assignment.dueDate}
                        </p>
                      </div>
                    </button>

                    <button
                      onClick={() => deleteAssignment(assignment.id)}
                      className="rounded-lg p-2 text-[#a3a79b] transition hover:text-red-500"
                      aria-label="Delete assignment"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                ))}
            </div>
          )}
        </section>

        {/* Exams */}

        <section className={`${card} mb-8`}>
          <div className="mb-5">
            <h2 className="text-xl font-semibold">Upcoming exams</h2>
            <p className="mt-1 text-sm text-[#858b7d]">
              Keep track of your examination schedule.
            </p>
          </div>

          {subjects.length === 0 ? (
            <p className="rounded-xl bg-[#f7f8f2] p-4 text-sm text-[#858b7d]">
              Add a subject first to schedule exams.
            </p>
          ) : (
            <div className="mb-5 grid gap-3 sm:grid-cols-3">
              <select
                value={examSubject}
                onChange={(e) => setExamSubject(e.target.value)}
                className={input}
              >
                <option value="">Select subject</option>
                {subjects.map((s) => (
                  <option key={s.id} value={s.name}>
                    {s.name}
                  </option>
                ))}
              </select>

              <input
                type="date"
                value={examDate}
                onChange={(e) => setExamDate(e.target.value)}
                min={today}
                className={input}
              />

              <button onClick={addExam} className={button}>
                <span className="flex items-center justify-center gap-2">
                  <Plus size={17} /> Add exam
                </span>
              </button>
            </div>
          )}

          {upcomingExams.length === 0 ? (
            <p className="rounded-xl bg-[#f7f8f2] p-4 text-sm text-[#858b7d]">
              No exams scheduled yet.
            </p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {upcomingExams.map((exam) => {
                const days = daysUntil(exam.date);

                return (
                  <div
                    key={exam.id}
                    className="rounded-2xl border border-[#e7e9df] bg-[#fafbf7] p-5"
                  >
                    <div className="mb-4 flex items-start justify-between">
                      <div className="rounded-xl bg-[#e9eddf] p-3 text-[#758b73]">
                        <CalendarDays size={20} />
                      </div>
                      <button
                        onClick={() => deleteExam(exam.id)}
                        className="rounded-lg p-2 text-[#a3a79b] transition hover:text-red-500"
                        aria-label="Delete exam"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>

                    <p className="font-semibold">{exam.subject}</p>
                    <p className="mt-1 text-sm text-[#858b7d]">{exam.date}</p>

                    <div className="mt-4 rounded-xl bg-[#e9eddf] px-3 py-2 text-sm font-medium text-[#758b73]">
                      {days < 0
                        ? "Past exam"
                        : days === 0
                        ? "Exam today!"
                        : days === 1
                        ? "1 day remaining"
                        : `${days} days remaining`}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Progress */}

        <section className={`${card} mb-8`}>
          <div className="mb-5">
            <h2 className="text-xl font-semibold">Academic progress</h2>
            <p className="mt-1 text-sm text-[#858b7d]">
              A snapshot of your learning journey.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <div className="mb-2 flex justify-between text-sm">
                <span>Assignments completed</span>
                <span className="font-medium text-[#758b73]">
                  {assignments.length === 0
                    ? "0%"
                    : `${Math.round(
                        (completedAssignments / assignments.length) * 100
                      )}%`}
                </span>
              </div>

              <div className="h-3 overflow-hidden rounded-full bg-[#edf0e7]">
                <div
                  className="h-full rounded-full bg-[#91a58a] transition-all"
                  style={{
                    width:
                      assignments.length === 0
                        ? "0%"
                        : `${(completedAssignments / assignments.length) * 100}%`,
                  }}
                />
              </div>
            </div>

            <div>
              <div className="mb-2 flex justify-between text-sm">
                <span>Study sessions logged</span>
                <span className="font-medium text-[#758b73]">
                  {sessions.length}
                </span>
              </div>

              <div className="h-3 overflow-hidden rounded-full bg-[#edf0e7]">
                <div
                  className="h-full rounded-full bg-[#b7a48a]"
                  style={{
                    width: `${Math.min(sessions.length * 10, 100)}%`,
                  }}
                />
              </div>
            </div>
          </div>

          <div className="mt-6 rounded-2xl bg-[#f5f7f0] p-5">
            <p className="text-sm leading-6 text-[#737b6d]">
              Every study session is a step forward. Focus on consistency, not
              perfection. Your progress builds one day at a time.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}