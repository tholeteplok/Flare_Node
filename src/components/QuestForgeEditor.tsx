import React from 'react';
import { motion, Reorder } from 'motion/react';
import {
  Sparkles,
  Clock,
  X,
  Target,
  ListChecks,
  UserPlus,
  Award,
  Timer,
  BookOpen,
  Layers,
  CheckSquare,
  Settings2,
  Trash2,
  GripVertical,
  BrainCircuit,
  Rocket,
  Plus,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';
import { cn } from '../lib/utils';

interface QuestForgeEditorProps {
  forgedQuest: any;
  setForgedQuest: (q: any) => void;
  lang: 'en' | 'id';
  t: any;
}

export const QuestForgeEditor: React.FC<QuestForgeEditorProps> = ({
  forgedQuest,
  setForgedQuest,
  lang,
  t,
}) => {
  if (!forgedQuest) return null;

  const updateField = (field: string, value: any) => {
    setForgedQuest({ ...forgedQuest, [field]: value });
  };

  const adjustXP = (amount: number) => {
    updateField('xp', Math.max(0, (forgedQuest.xp || 0) + amount));
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="bg-white p-8 sm:p-12 rounded-[40px] border border-slate-100 shadow-2xl space-y-12 relative overflow-hidden"
    >
      <div className="absolute top-0 right-0 p-8 opacity-5">
        <Sparkles className="w-32 h-32" />
      </div>

      {/* 1. Core Details */}
      <section className="space-y-6 relative z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-violet-100 text-violet-600 flex items-center justify-center shadow-sm">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-black uppercase tracking-widest text-slate-800 leading-none">
              Core Identity
            </h3>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter mt-1">
              Define the quest essence
            </p>
          </div>
        </div>

        <div className="space-y-4 bg-slate-50/50 p-6 rounded-[32px] border border-slate-100">
          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase tracking-widest text-violet-500 block ml-1">
              Subject Area
            </label>
            <input
              value={forgedQuest.subject}
              onChange={(e) => updateField('subject', e.target.value)}
              className="text-sm font-bold text-slate-700 bg-white border border-slate-200 rounded-2xl px-4 py-3 focus:ring-2 focus:ring-violet-200 focus:border-violet-400 w-full transition-all"
              placeholder="e.g. Advanced Calculus"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block ml-1">
              Title
            </label>
            <input
              value={forgedQuest.title}
              onChange={(e) => updateField('title', e.target.value)}
              className="text-xl font-black bg-white border border-slate-200 rounded-2xl px-4 py-3 focus:ring-2 focus:ring-violet-200 focus:border-violet-400 w-full text-slate-900 transition-all"
              placeholder="Quest Title"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block ml-1">
              Description
            </label>
            <textarea
              value={forgedQuest.description}
              onChange={(e) => updateField('description', e.target.value)}
              className="text-sm text-slate-600 leading-relaxed bg-white border border-slate-200 rounded-2xl px-4 py-3 focus:ring-2 focus:ring-violet-200 focus:border-violet-400 w-full resize-none min-h-[100px] transition-all"
              placeholder="Describe the journey..."
            />
          </div>
        </div>
      </section>

      {/* 2. Parameters (XP & Time) */}
      <section className="space-y-6 relative z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center shadow-sm">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-black uppercase tracking-widest text-slate-800 leading-none">
              Quest Rewards
            </h3>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter mt-1">
              Set XP and constraints
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Custom XP Input */}
          <div className="bg-amber-50/50 p-6 rounded-[32px] border border-amber-100 group/xp">
            <p className="text-[10px] font-black text-amber-600 uppercase mb-3 tracking-widest">
              XP Reward
            </p>
            <div className="flex items-center justify-between bg-white rounded-2xl p-2 border border-amber-200 shadow-sm">
              <button
                onClick={() => adjustXP(-10)}
                className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center hover:bg-amber-100 transition-colors font-black"
              >
                -
              </button>
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-400" />
                <input
                  type="number"
                  value={forgedQuest.xp}
                  onChange={(e) => updateField('xp', parseInt(e.target.value) || 0)}
                  className="text-2xl font-black bg-transparent border-none focus:ring-0 w-20 text-center text-slate-900 p-0"
                />
              </div>
              <button
                onClick={() => adjustXP(10)}
                className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center hover:bg-amber-100 transition-colors font-black"
              >
                +
              </button>
            </div>
          </div>

          {/* Custom Time Input */}
          <div className="bg-rose-50/50 p-6 rounded-[32px] border border-rose-100 group/time">
            <p className="text-[10px] font-black text-rose-600 uppercase mb-3 tracking-widest">
              Time Estimate
            </p>
            <div className="flex items-center gap-3 bg-white rounded-2xl p-4 border border-rose-200 shadow-sm relative overflow-hidden">
              <div className="absolute top-0 right-0 p-2 opacity-10">
                <Timer className="w-12 h-12 text-rose-500" />
              </div>
              <Clock className="w-5 h-5 text-rose-400 shrink-0" />
              <input
                value={forgedQuest.estimatedTime || forgedQuest.deadline || ''}
                onChange={(e) => updateField('estimatedTime', e.target.value)}
                className="text-lg font-black bg-transparent border-none focus:ring-0 w-full p-0 text-slate-900 placeholder:text-slate-300 relative z-10"
                placeholder="2h 30m"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 3. Skills & Requirements */}
      <section className="space-y-6 relative z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center shadow-sm">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-black uppercase tracking-widest text-slate-800 leading-none">
              Prerequisites
            </h3>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter mt-1">
              Skills & requirements
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6">
          {/* Skills Editor */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                Targeted Skills
              </p>
              <button
                onClick={() => updateField('skills', [...(forgedQuest.skills || []), 'New Skill'])}
                className="text-[10px] font-black text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full hover:bg-emerald-100 transition-all uppercase tracking-widest"
              >
                + Add Skill
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {(forgedQuest.skills || []).map((skill: string, i: number) => (
                <div
                  key={i}
                  className="flex items-center gap-2 pl-3 pr-2 py-2 bg-white border border-slate-200 rounded-2xl shadow-sm hover:border-emerald-200 transition-all group/skill"
                >
                  <input
                    value={skill}
                    onChange={(e) => {
                      const newSkills = [...forgedQuest.skills];
                      newSkills[i] = e.target.value;
                      updateField('skills', newSkills);
                    }}
                    className="text-[10px] font-black text-slate-700 bg-transparent border-none focus:ring-0 p-0 w-24"
                  />
                  <button
                    onClick={() => {
                      const newSkills = forgedQuest.skills.filter(
                        (_: any, idx: number) => idx !== i
                      );
                      updateField('skills', newSkills);
                    }}
                    className="p-1 rounded-lg hover:bg-rose-50 text-slate-300 hover:text-rose-500 transition-all"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Prerequisites Editor */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                Required Knowledge
              </p>
              <button
                onClick={() =>
                  updateField('prerequisites', [
                    ...(forgedQuest.prerequisites || []),
                    'New Requirement',
                  ])
                }
                className="text-[10px] font-black text-slate-500 bg-slate-100 px-3 py-1 rounded-full hover:bg-slate-200 transition-all uppercase tracking-widest"
              >
                + Add Requirement
              </button>
            </div>
            <div className="grid grid-cols-1 gap-2">
              {(forgedQuest.prerequisites || []).map((pre: string, i: number) => (
                <div
                  key={i}
                  className="flex items-center gap-3 bg-white p-3 rounded-2xl border border-slate-100 shadow-sm hover:border-slate-300 transition-all group/pre"
                >
                  <div className="w-1.5 h-1.5 rounded-full bg-slate-300 shrink-0" />
                  <input
                    value={pre}
                    onChange={(e) => {
                      const newPre = [...forgedQuest.prerequisites];
                      newPre[i] = e.target.value;
                      updateField('prerequisites', newPre);
                    }}
                    className="flex-1 text-[11px] font-bold text-slate-600 bg-transparent border-none focus:ring-0 p-0"
                  />
                  <button
                    onClick={() => {
                      const newPre = forgedQuest.prerequisites.filter(
                        (_: any, idx: number) => idx !== i
                      );
                      updateField('prerequisites', newPre);
                    }}
                    className="p-1 rounded-lg hover:bg-rose-50 text-slate-200 hover:text-rose-500 transition-all"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. Objectives */}
      <section className="space-y-6 relative z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-cyan-100 text-cyan-600 flex items-center justify-center shadow-sm">
            <Target className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-black uppercase tracking-widest text-slate-800 leading-none">
              {t.workspace.objectives}
            </h3>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter mt-1">
              Steps to victory
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex flex-wrap gap-2 justify-end">
            <button
              onClick={() =>
                updateField('objectives', [
                  ...forgedQuest.objectives,
                  {
                    id: crypto.randomUUID(),
                    title: 'New Objective',
                    description: '',
                    type: 'checkbox',
                  },
                ])
              }
              className="text-[10px] font-black text-cyan-600 bg-cyan-50 px-4 py-2 rounded-2xl hover:bg-cyan-100 transition-all uppercase tracking-widest flex items-center gap-2"
            >
              <Target className="w-4 h-4" /> + Objective
            </button>
            <button
              onClick={() =>
                updateField('objectives', [
                  ...forgedQuest.objectives,
                  {
                    id: crypto.randomUUID(),
                    title: 'New Question',
                    description: '',
                    type: 'multiple-choice',
                    options: ['Option 1', 'Option 2'],
                    correctOption: 0,
                  },
                ])
              }
              className="text-[10px] font-black text-violet-600 bg-violet-50 px-4 py-2 rounded-2xl hover:bg-violet-100 transition-all uppercase tracking-widest flex items-center gap-2"
            >
              <ListChecks className="w-4 h-4" /> + MC
            </button>
            <button
              onClick={() =>
                updateField('objectives', [
                  ...forgedQuest.objectives,
                  {
                    id: crypto.randomUUID(),
                    title: 'Is this true?',
                    description: '',
                    type: 'true-false',
                    correctAnswer: true,
                  },
                ])
              }
              className="text-[10px] font-black text-emerald-600 bg-emerald-50 px-4 py-2 rounded-2xl hover:bg-emerald-100 transition-all uppercase tracking-widest flex items-center gap-2"
            >
              <CheckSquare className="w-4 h-4" /> + T/F
            </button>
            <button
              onClick={() =>
                updateField('objectives', [
                  ...forgedQuest.objectives,
                  {
                    id: crypto.randomUUID(),
                    title: 'Final Challenge',
                    description: '',
                    type: 'quiz',
                    score: 10,
                    feedback: '',
                  },
                ])
              }
              className="text-[10px] font-black text-amber-600 bg-amber-50 px-4 py-2 rounded-2xl hover:bg-amber-100 transition-all uppercase tracking-widest flex items-center gap-2"
            >
              <BrainCircuit className="w-4 h-4" /> + Quiz
            </button>
            <button
              onClick={() =>
                updateField('objectives', [
                  ...forgedQuest.objectives,
                  {
                    id: crypto.randomUUID(),
                    title: 'Master Project',
                    description: '',
                    type: 'project',
                    criteria: ['Feature A complete', 'No bugs'],
                    submissionPrompt: 'Link to repository',
                  },
                ])
              }
              className="text-[10px] font-black text-rose-600 bg-rose-50 px-4 py-2 rounded-2xl hover:bg-rose-100 transition-all uppercase tracking-widest flex items-center gap-2"
            >
              <Rocket className="w-4 h-4" /> + Project
            </button>
          </div>

          <Reorder.Group
            axis="y"
            values={forgedQuest.objectives}
            onReorder={(newOrder) => updateField('objectives', newOrder)}
            className="grid grid-cols-1 gap-3"
          >
            {forgedQuest.objectives.map((obj: any, i: number) => (
              <Reorder.Item
                key={obj.id || `obj-${i}`}
                value={obj}
                className="flex gap-4 items-start p-5 bg-white rounded-[32px] border border-slate-100 shadow-sm hover:border-cyan-100 transition-all group/objective relative"
              >
                <div className="flex flex-col gap-2 shrink-0 items-center">
                  <div className="cursor-grab active:cursor-grabbing text-slate-300 hover:text-slate-500 transition-colors p-1">
                    <GripVertical className="w-4 h-4" />
                  </div>
                  <div className="w-8 h-8 rounded-xl bg-cyan-50 text-cyan-600 border border-cyan-100 flex items-center justify-center text-xs font-black shadow-sm">
                    {i + 1}
                  </div>
                  <div
                    className={cn(
                      'w-8 h-8 rounded-xl flex items-center justify-center text-[8px] font-black uppercase tracking-tighter border',
                      obj.type === 'quiz'
                        ? 'bg-amber-50 text-amber-600 border-amber-100'
                        : obj.type === 'project'
                          ? 'bg-rose-50 text-rose-600 border-rose-100'
                          : 'bg-slate-50 text-slate-400 border-slate-100'
                    )}
                  >
                    {obj.type === 'multiple-choice'
                      ? 'MC'
                      : obj.type === 'true-false'
                        ? 'TF'
                        : obj.type === 'quiz'
                          ? 'QZ'
                          : obj.type === 'project'
                            ? 'PR'
                            : 'CHK'}
                  </div>
                </div>
                <div className="flex-1 space-y-4">
                  <div className="space-y-1">
                    <input
                      value={obj.title}
                      onChange={(e) => {
                        const newObjs = [...forgedQuest.objectives];
                        newObjs[i] = { ...obj, title: e.target.value };
                        updateField('objectives', newObjs);
                      }}
                      className="text-sm font-black text-slate-800 bg-transparent border-none focus:ring-0 w-full p-0"
                      placeholder="Objective or Question Title"
                    />
                    <textarea
                      value={obj.description}
                      onChange={(e) => {
                        const newObjs = [...forgedQuest.objectives];
                        newObjs[i] = { ...obj, description: e.target.value };
                        updateField('objectives', newObjs);
                      }}
                      className="text-[11px] font-bold text-slate-400 bg-transparent border-none focus:ring-0 w-full p-0 resize-none min-h-[40px]"
                      placeholder="Context or hints..."
                    />
                  </div>

                  {/* Objective Type Settings */}
                  {obj.type === 'multiple-choice' && (
                    <div className="space-y-4 bg-violet-50/40 p-5 rounded-[24px] border border-violet-100/60 shadow-inner">
                      <div className="flex items-center justify-between">
                        <p className="text-[10px] font-black text-violet-500 uppercase tracking-widest flex items-center gap-2">
                          <Settings2 className="w-3.5 h-3.5" /> Multiple Choice Options
                        </p>
                        <p className="text-[9px] font-bold text-violet-300 italic">
                          Select the golden check for the correct answer
                        </p>
                      </div>
                      <div className="space-y-2.5">
                        {(obj.options || []).map((opt: string, optIdx: number) => (
                          <div
                            key={optIdx}
                            className={cn(
                              'flex items-center gap-3 p-1.5 rounded-2xl transition-all border',
                              obj.correctOption === optIdx
                                ? 'bg-emerald-50/50 border-emerald-100/50'
                                : 'bg-white/50 border-transparent'
                            )}
                          >
                            <div className="w-8 h-8 rounded-xl bg-white border border-slate-100 flex items-center justify-center text-[10px] font-black text-slate-400 shrink-0 shadow-sm uppercase">
                              {String.fromCharCode(65 + optIdx)}
                            </div>
                            <button
                              onClick={() => {
                                const newObjs = [...forgedQuest.objectives];
                                newObjs[i] = { ...obj, correctOption: optIdx };
                                updateField('objectives', newObjs);
                              }}
                              className={cn(
                                'w-8 h-8 rounded-xl border-2 flex items-center justify-center transition-all shrink-0',
                                obj.correctOption === optIdx
                                  ? 'bg-amber-400 border-amber-400 text-white shadow-lg shadow-amber-200'
                                  : 'bg-white border-slate-200 text-slate-100 hover:border-amber-200 hover:text-amber-200'
                              )}
                            >
                              <CheckSquare className="w-4 h-4" />
                            </button>
                            <input
                              value={opt}
                              onChange={(e) => {
                                const newObjs = [...forgedQuest.objectives];
                                const newOpts = [...obj.options];
                                newOpts[optIdx] = e.target.value;
                                newObjs[i] = { ...obj, options: newOpts };
                                updateField('objectives', newObjs);
                              }}
                              className={cn(
                                'flex-1 text-[11px] font-bold bg-white border border-slate-100 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-violet-200 transition-all',
                                obj.correctOption === optIdx
                                  ? 'text-emerald-700 font-black'
                                  : 'text-slate-600'
                              )}
                              placeholder={`Option ${optIdx + 1}`}
                            />
                            {obj.options.length > 2 && (
                              <button
                                onClick={() => {
                                  const newObjs = [...forgedQuest.objectives];
                                  const newOpts = obj.options.filter(
                                    (_: any, idx: number) => idx !== optIdx
                                  );
                                  newObjs[i] = {
                                    ...obj,
                                    options: newOpts,
                                    correctOption: Math.min(obj.correctOption, newOpts.length - 1),
                                  };
                                  updateField('objectives', newObjs);
                                }}
                                className="w-8 h-8 rounded-xl hover:bg-rose-50 text-slate-300 hover:text-rose-500 transition-all flex items-center justify-center shrink-0"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        ))}
                        <button
                          onClick={() => {
                            const newObjs = [...forgedQuest.objectives];
                            newObjs[i] = { ...obj, options: [...obj.options, `New Option`] };
                            updateField('objectives', newObjs);
                          }}
                          className="w-full text-[10px] font-black text-violet-600 bg-white border-2 border-dashed border-violet-100 py-3 rounded-2xl hover:bg-violet-50 hover:border-violet-200 transition-all uppercase tracking-[0.2em] mt-2 shadow-sm"
                        >
                          + Add New Option
                        </button>
                      </div>
                    </div>
                  )}

                  {obj.type === 'quiz' && (
                    <div className="space-y-4 bg-amber-50/40 p-5 rounded-[24px] border border-amber-100/60 shadow-inner">
                      <div className="flex items-center justify-between">
                        <p className="text-[10px] font-black text-amber-500 uppercase tracking-widest flex items-center gap-2">
                          <BrainCircuit className="w-3.5 h-3.5" /> Quiz Parameters
                        </p>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-[9px] font-black text-amber-400 uppercase tracking-widest ml-1">
                            Target Score
                          </label>
                          <div className="flex items-center gap-2 bg-white rounded-xl border border-amber-100 p-2 px-3">
                            <Award className="w-3 h-3 text-amber-400" />
                            <input
                              type="number"
                              value={obj.score || 0}
                              onChange={(e) => {
                                const newObjs = [...forgedQuest.objectives];
                                newObjs[i] = { ...obj, score: parseInt(e.target.value) || 0 };
                                updateField('objectives', newObjs);
                              }}
                              className="text-xs font-black text-slate-700 bg-transparent border-none focus:ring-0 p-0 w-full"
                            />
                          </div>
                        </div>
                        <div className="space-y-1">
                          <label className="text-[9px] font-black text-amber-400 uppercase tracking-widest ml-1">
                            Guidance Feedback
                          </label>
                          <input
                            value={obj.feedback || ''}
                            onChange={(e) => {
                              const newObjs = [...forgedQuest.objectives];
                              newObjs[i] = { ...obj, feedback: e.target.value };
                              updateField('objectives', newObjs);
                            }}
                            className="text-xs font-bold text-slate-600 bg-white rounded-xl border border-amber-100 px-3 py-2 w-full focus:ring-2 focus:ring-amber-200"
                            placeholder="Feedback for mastery..."
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {obj.type === 'project' && (
                    <div className="space-y-4 bg-rose-50/40 p-5 rounded-[24px] border border-rose-100/60 shadow-inner">
                      <div className="flex items-center justify-between">
                        <p className="text-[10px] font-black text-rose-500 uppercase tracking-widest flex items-center gap-2">
                          <Rocket className="w-3.5 h-3.5" /> Project Requirements
                        </p>
                      </div>
                      <div className="space-y-4">
                        <div className="space-y-1">
                          <label className="text-[9px] font-black text-rose-400 uppercase tracking-widest ml-1">
                            Submission Instructions
                          </label>
                          <div className="flex items-center gap-2 bg-white rounded-xl border border-rose-100 p-2 px-3">
                            <ExternalLink className="w-3 h-3 text-rose-400" />
                            <input
                              value={obj.submissionPrompt || ''}
                              onChange={(e) => {
                                const newObjs = [...forgedQuest.objectives];
                                newObjs[i] = { ...obj, submissionPrompt: e.target.value };
                                updateField('objectives', newObjs);
                              }}
                              className="text-xs font-bold text-slate-700 bg-transparent border-none focus:ring-0 p-0 w-full"
                              placeholder="e.g. Paste your GitHub repo link below"
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <label className="text-[9px] font-black text-rose-400 uppercase tracking-widest ml-1">
                              Grading Criteria
                            </label>
                            <button
                              onClick={() => {
                                const newObjs = [...forgedQuest.objectives];
                                newObjs[i] = {
                                  ...obj,
                                  criteria: [...(obj.criteria || []), 'New Requirement'],
                                };
                                updateField('objectives', newObjs);
                              }}
                              className="text-[8px] font-black text-rose-600 uppercase bg-white px-2 py-0.5 rounded border border-rose-100 hover:bg-rose-50 transition-all"
                            >
                              + Add Criterion
                            </button>
                          </div>
                          <div className="space-y-1.5">
                            {(obj.criteria || []).map((c: string, cIdx: number) => (
                              <div
                                key={cIdx}
                                className="flex items-center gap-2 bg-white/50 border border-rose-100/30 rounded-xl p-1.5 pl-3"
                              >
                                <ShieldCheck className="w-3 h-3 text-rose-300 shrink-0" />
                                <input
                                  value={c}
                                  onChange={(e) => {
                                    const newObjs = [...forgedQuest.objectives];
                                    const newCriteria = [...obj.criteria];
                                    newCriteria[cIdx] = e.target.value;
                                    newObjs[i] = { ...obj, criteria: newCriteria };
                                    updateField('objectives', newObjs);
                                  }}
                                  className="flex-1 text-[10px] font-bold text-slate-600 bg-transparent border-none focus:ring-0 p-0"
                                />
                                <button
                                  onClick={() => {
                                    const newObjs = [...forgedQuest.objectives];
                                    newObjs[i] = {
                                      ...obj,
                                      criteria: obj.criteria.filter(
                                        (_: any, idx: number) => idx !== cIdx
                                      ),
                                    };
                                    updateField('objectives', newObjs);
                                  }}
                                  className="p-1 hover:bg-rose-50 text-slate-300 hover:text-rose-500 rounded transition-all"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
                <button
                  onClick={() => {
                    const newObjs = forgedQuest.objectives.filter(
                      (_: any, idx: number) => idx !== i
                    );
                    updateField('objectives', newObjs);
                  }}
                  className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-white shadow-md border border-slate-100 flex items-center justify-center text-slate-300 hover:text-rose-500 transition-all opacity-0 group-hover/objective:opacity-100"
                >
                  <X className="w-4 h-4 text-rose-500" />
                </button>
              </Reorder.Item>
            ))}
          </Reorder.Group>
        </div>
      </section>
    </motion.div>
  );
};
