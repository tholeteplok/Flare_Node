import { useState, useRef } from 'react';
import { motion } from 'motion/react';
import { Sparkles, Upload, X, Save, Check, FileText } from 'lucide-react';
import { cn } from '@/lib/utils';
import { LOCALES } from '@/lib/locales';

interface AIForgeEditorProps {
  material: string;
  setMaterial: (text: string) => void;
  image: string | null;
  setImage: (img: string | null) => void;
  onGenerate: () => void;
  isGenerating: boolean;
  quest: any | null;
  setQuest: (quest: any) => void;
  lang: 'en' | 'id';
  t: any;
  onSave: () => void;
  onCancel: () => void;
}

export function AIForgeEditor({
  material,
  setMaterial,
  image,
  setImage,
  onGenerate,
  isGenerating,
  quest,
  setQuest,
  lang,
  t,
  onSave,
  onCancel,
}: AIForgeEditorProps) {
  const [previewMode, setPreviewMode] = useState<'material' | 'quest'>('material');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const tForge = LOCALES[lang].forge;

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    setImage(null);
  };

  const handleQuestChange = (field: string, value: any) => {
    if (!quest) return;
    setQuest({ ...quest, [field]: value });
  };

  const handleObjectiveChange = (index: number, field: string, value: any) => {
    if (!quest || !quest.objectives) return;
    const newObjectives = [...quest.objectives];
    newObjectives[index] = { ...newObjectives[index], [field]: value };
    setQuest({ ...quest, objectives: newObjectives });
  };

  const handleAddObjective = () => {
    if (!quest) return;
    setQuest({
      ...quest,
      objectives: [
        ...quest.objectives,
        {
          id: crypto.randomUUID(),
          title: 'New Objective',
          description: '',
          type: 'multiple-choice',
          options: ['Option 1', 'Option 2'],
          correctOption: 0,
        },
      ],
    });
  };

  const handleRemoveObjective = (index: number) => {
    if (!quest || !quest.objectives) return;
    const newObjectives = quest.objectives.filter((_: any, i: number) => i !== index);
    setQuest({ ...quest, objectives: newObjectives });
  };

  const handleAddOption = (objIndex: number) => {
    if (!quest || !quest.objectives) return;
    const newObjectives = [...quest.objectives];
    newObjectives[objIndex] = {
      ...newObjectives[objIndex],
      options: [
        ...(newObjectives[objIndex].options || []),
        `Option ${newObjectives[objIndex].options?.length || 3}`,
      ],
    };
    setQuest({ ...quest, objectives: newObjectives });
  };

  const handleRemoveOption = (objIndex: number, optIndex: number) => {
    if (!quest || !quest.objectives) return;
    const newObjectives = [...quest.objectives];
    const newOptions = newObjectives[objIndex].options.filter(
      (_: any, i: number) => i !== optIndex
    );
    newObjectives[objIndex] = {
      ...newObjectives[objIndex],
      options: newOptions,
      correctOption: Math.min(newObjectives[objIndex].correctOption || 0, newOptions.length - 1),
    };
    setQuest({ ...quest, objectives: newObjectives });
  };

  const handleCorrectOption = (objIndex: number, optIndex: number) => {
    if (!quest || !quest.objectives) return;
    const newObjectives = [...quest.objectives];
    newObjectives[objIndex] = {
      ...newObjectives[objIndex],
      correctOption: optIndex,
    };
    setQuest({ ...quest, objectives: newObjectives });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="fixed inset-0 z-[200] flex items-center justify-center p-6"
    >
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onCancel} />
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="relative bg-white rounded-[40px] shadow-2xl max-w-5xl w-full h-[90vh] overflow-hidden flex flex-col"
      >
        <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
          <Sparkles className="w-64 h-64" />
        </div>

        <div className="relative z-10 px-8 py-6 border-b border-slate-100 bg-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-violet-100 text-violet-600 flex items-center justify-center">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl font-black text-slate-900">AI Quest Forge</h2>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                  {previewMode === 'material' ? 'Material Input' : 'Quest Preview'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setPreviewMode('material')}
                className={cn(
                  'px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all',
                  previewMode === 'material'
                    ? 'bg-violet-600 text-white shadow-lg shadow-violet-200'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                )}
              >
                Material Input
              </button>
              <button
                onClick={() => setPreviewMode('quest')}
                disabled={!quest}
                className={cn(
                  'px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all',
                  previewMode === 'quest'
                    ? 'bg-violet-600 text-white shadow-lg shadow-violet-200'
                    : quest
                      ? 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      : 'bg-slate-100 text-slate-300 cursor-not-allowed'
                )}
              >
                Quest Preview
              </button>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex-1 overflow-hidden flex flex-col">
          {previewMode === 'material' ? (
            <div className="flex-1 overflow-y-auto p-8 space-y-6">
              <div className="space-y-4">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">
                  Lesson Material
                </label>
                <textarea
                  value={material}
                  onChange={(e) => setMaterial(e.target.value)}
                  className="w-full h-64 p-6 rounded-3xl border-2 border-slate-200 bg-slate-50/50 text-slate-700 text-sm font-medium leading-relaxed focus:ring-2 focus:ring-violet-200 focus:border-violet-400 transition-all resize-none"
                  placeholder={t.forge?.inputPlaceholder || 'Paste your lesson material here...'}
                />
              </div>

              <div className="space-y-4">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">
                  Reference Image
                </label>
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className={cn(
                    'w-full h-48 rounded-3xl border-2 border-dashed transition-all flex flex-col items-center justify-center cursor-pointer group',
                    image
                      ? 'border-violet-300 bg-violet-50/30'
                      : 'border-slate-300 bg-slate-50/50 hover:border-violet-400 hover:bg-violet-50/20'
                  )}
                >
                  {image ? (
                    <>
                      <div className="relative w-full h-full rounded-2xl overflow-hidden">
                        <img src={image} alt="Reference" className="w-full h-full object-cover" />
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemoveImage();
                          }}
                          className="absolute top-3 right-3 w-8 h-8 bg-white/90 hover:bg-rose-50 text-rose-500 rounded-full flex items-center justify-center transition-all shadow-sm"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="absolute bottom-4 left-0 right-0 text-center">
                        <span className="px-4 py-1.5 bg-white/90 text-violet-600 text-xs font-black uppercase tracking-widest rounded-full shadow-sm">
                          Image Loaded
                        </span>
                      </div>
                    </>
                  ) : (
                    <>
                      <Upload className="w-12 h-12 text-slate-400 group-hover:text-violet-500 transition-colors mb-3" />
                      <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                        Click to upload reference image
                      </p>
                      <p className="text-[10px] font-medium text-slate-400 mt-1">
                        Supports JPG, PNG, WEBP (max 5MB)
                      </p>
                    </>
                  )}
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageUpload}
                />
              </div>

              <div className="pt-6 border-t border-slate-100">
                <button
                  onClick={onGenerate}
                  disabled={!material.trim() || isGenerating}
                  className={cn(
                    'w-full py-5 rounded-3xl font-black uppercase tracking-widest text-sm transition-all flex items-center justify-center gap-3 shadow-xl active:scale-95',
                    !material.trim() || isGenerating
                      ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                      : 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white hover:from-violet-700 hover:to-indigo-700 shadow-violet-200'
                  )}
                >
                  {isGenerating ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      {t.forge?.generating || 'Generating quest...'}
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5" />
                      {t.forge?.generate || 'Generate Quest with AI'}
                    </>
                  )}
                </button>
              </div>
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto p-8">
              {!quest ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-6">
                  <div className="w-24 h-24 rounded-full bg-slate-50 flex items-center justify-center">
                    <FileText className="w-10 h-10 text-slate-300" />
                  </div>
                  <div className="space-y-2 max-w-md">
                    <h3 className="text-lg font-bold text-slate-700">No quest generated yet</h3>
                    <p className="text-sm text-slate-500">
                      Generate a quest from your material to start editing
                    </p>
                  </div>
                  <button
                    onClick={() => setPreviewMode('material')}
                    className="px-6 py-3 bg-violet-600 text-white rounded-xl font-bold text-sm hover:bg-violet-700 transition-colors"
                  >
                    Back to Material
                  </button>
                </div>
              ) : (
                <div className="space-y-8">
                  <div className="bg-white rounded-[32px] p-6 border border-slate-100 shadow-sm space-y-6">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <label className="text-[10px] font-black uppercase tracking-widest text-violet-500">
                          Quest Title
                        </label>
                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                          {quest.title?.length || 0}/100
                        </span>
                      </div>
                      <input
                        value={quest.title || ''}
                        onChange={(e) => handleQuestChange('title', e.target.value)}
                        className="w-full text-2xl font-black bg-transparent border-none focus:ring-0 text-slate-900 placeholder:text-slate-300"
                        placeholder="Quest Title"
                      />
                    </div>

                    <div className="space-y-3">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                        Subject Area
                      </label>
                      <input
                        value={quest.subject || ''}
                        onChange={(e) => handleQuestChange('subject', e.target.value)}
                        className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-bold text-slate-700 focus:ring-2 focus:ring-violet-200 focus:border-violet-400 transition-all"
                        placeholder="e.g. Advanced Calculus"
                      />
                    </div>

                    <div className="space-y-3">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                        Description
                      </label>
                      <textarea
                        value={quest.description || ''}
                        onChange={(e) => handleQuestChange('description', e.target.value)}
                        className="w-full h-32 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-medium text-slate-600 leading-relaxed focus:ring-2 focus:ring-violet-200 focus:border-violet-400 transition-all resize-none"
                        placeholder="Describe the quest journey..."
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-widest text-amber-500">
                          XP Reward
                        </label>
                        <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-amber-50 border border-amber-100">
                          <Sparkles className="w-5 h-5 text-amber-500" />
                          <input
                            type="number"
                            value={quest.xp || 0}
                            onChange={(e) => handleQuestChange('xp', parseInt(e.target.value) || 0)}
                            className="flex-1 text-xl font-black bg-transparent border-none focus:ring-0 text-slate-900 p-0"
                          />
                          <span className="text-xs font-bold text-amber-600 uppercase tracking-widest">
                            XP
                          </span>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <label className="text-[10px] font-black uppercase tracking-widest text-rose-500">
                          Difficulty
                        </label>
                        <div className="flex items-center gap-2 px-4 py-3 rounded-2xl bg-rose-50 border border-rose-100">
                          {['Easy', 'Medium', 'Hard'].map((diff) => (
                            <button
                              key={diff}
                              onClick={() => handleQuestChange('difficulty', diff)}
                              className={cn(
                                'flex-1 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all',
                                quest.difficulty === diff
                                  ? 'bg-white text-rose-600 shadow-sm'
                                  : 'text-rose-400 hover:bg-rose-100/50'
                              )}
                            >
                              {diff}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <label className="text-[10px] font-black uppercase tracking-widest text-cyan-500">
                        Objectives
                      </label>
                      <button
                        onClick={handleAddObjective}
                        className="text-[10px] font-black text-cyan-600 bg-cyan-50 px-4 py-2 rounded-xl hover:bg-cyan-100 transition-all uppercase tracking-widest flex items-center gap-2"
                      >
                        <Sparkles className="w-4 h-4" />+ Add Objective
                      </button>
                    </div>

                    <div className="space-y-4">
                      {quest.objectives?.map((obj: any, index: number) => (
                        <div
                          key={obj.id || index}
                          className="bg-white rounded-[28px] p-6 border border-slate-100 shadow-sm hover:border-cyan-100 transition-all group/objective"
                        >
                          <div className="flex items-start justify-between mb-4">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-xl bg-cyan-50 text-cyan-600 flex items-center justify-center text-xs font-black">
                                {index + 1}
                              </div>
                              <input
                                value={obj.title || ''}
                                onChange={(e) =>
                                  handleObjectiveChange(index, 'title', e.target.value)
                                }
                                className="text-sm font-black bg-transparent border-none focus:ring-0 text-slate-800 placeholder:text-slate-300"
                                placeholder="Objective Title"
                              />
                            </div>
                            <button
                              onClick={() => handleRemoveObjective(index)}
                              className="w-8 h-8 rounded-full hover:bg-rose-50 text-slate-300 hover:text-rose-500 transition-all flex items-center justify-center"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>

                          <div className="space-y-3 mb-4">
                            <textarea
                              value={obj.description || ''}
                              onChange={(e) =>
                                handleObjectiveChange(index, 'description', e.target.value)
                              }
                              className="w-full h-20 p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-600 leading-relaxed focus:ring-2 focus:ring-cyan-200 focus:border-cyan-400 transition-all resize-none"
                              placeholder="Objective description or context..."
                            />
                          </div>

                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <label className="text-[9px] font-black uppercase tracking-widest text-slate-400">
                                Type
                              </label>
                              <select
                                value={obj.type || 'multiple-choice'}
                                onChange={(e) =>
                                  handleObjectiveChange(index, 'type', e.target.value)
                                }
                                className="text-[10px] font-bold bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-slate-600 focus:ring-2 focus:ring-cyan-200 focus:border-cyan-400"
                              >
                                <option value="multiple-choice">Multiple Choice</option>
                                <option value="true-false">True/False</option>
                                <option value="checkbox">Checkbox</option>
                              </select>
                            </div>

                            {obj.type === 'multiple-choice' && (
                              <div className="space-y-2">
                                {(obj.options || []).map((opt: string, optIndex: number) => (
                                  <div
                                    key={optIndex}
                                    className={cn(
                                      'flex items-center gap-3 p-2 rounded-xl transition-all border',
                                      obj.correctOption === optIndex
                                        ? 'bg-emerald-50/50 border-emerald-100'
                                        : 'bg-white border-slate-100 hover:border-cyan-100'
                                    )}
                                  >
                                    <button
                                      onClick={() => handleCorrectOption(index, optIndex)}
                                      className={cn(
                                        'w-8 h-8 rounded-xl border-2 flex items-center justify-center transition-all shrink-0',
                                        obj.correctOption === optIndex
                                          ? 'bg-amber-400 border-amber-400 text-white shadow-lg shadow-amber-200'
                                          : 'bg-white border-slate-200 text-slate-300 hover:border-amber-200'
                                      )}
                                    >
                                      <Check className="w-4 h-4" />
                                    </button>
                                    <input
                                      value={opt}
                                      onChange={(e) => {
                                        const newOptions = [...(obj.options || [])];
                                        newOptions[optIndex] = e.target.value;
                                        handleObjectiveChange(index, 'options', newOptions);
                                      }}
                                      className="flex-1 text-sm font-bold bg-white border border-slate-200 rounded-xl px-3 py-2 focus:ring-2 focus:ring-cyan-200 focus:border-cyan-400"
                                      placeholder={`Option ${optIndex + 1}`}
                                    />
                                    {obj.options?.length > 2 && (
                                      <button
                                        onClick={() => handleRemoveOption(index, optIndex)}
                                        className="w-8 h-8 rounded-xl hover:bg-rose-50 text-slate-300 hover:text-rose-500 transition-all flex items-center justify-center"
                                      >
                                        <X className="w-4 h-4" />
                                      </button>
                                    )}
                                  </div>
                                ))}
                                <button
                                  onClick={() => handleAddOption(index)}
                                  className="w-full text-[10px] font-black text-cyan-600 bg-cyan-50 py-2 rounded-xl hover:bg-cyan-100 transition-all uppercase tracking-widest"
                                >
                                  + Add Option
                                </button>
                              </div>
                            )}

                            {obj.type === 'true-false' && (
                              <div className="flex items-center gap-3">
                                {[true, false].map((val) => (
                                  <button
                                    key={val.toString()}
                                    onClick={() =>
                                      handleObjectiveChange(index, 'correctAnswer', val)
                                    }
                                    className={cn(
                                      'flex-1 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all border-2',
                                      obj.correctAnswer === val
                                        ? 'bg-violet-600 border-violet-600 text-white shadow-lg shadow-violet-200'
                                        : 'bg-white border-slate-200 text-slate-600 hover:border-violet-200'
                                    )}
                                  >
                                    {val ? 'True' : 'False'}
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="relative z-10 px-8 py-6 border-t border-slate-100 bg-white">
          <div className="flex items-center justify-between">
            <button
              onClick={onCancel}
              className="flex items-center gap-2 px-6 py-3 rounded-2xl text-slate-500 font-bold text-sm hover:bg-slate-50 transition-all"
            >
              <X className="w-4 h-4" />
              Discard
            </button>
            <div className="flex items-center gap-3">
              <button
                onClick={onSave}
                disabled={!quest}
                className={cn(
                  'flex items-center gap-2 px-8 py-3 rounded-2xl font-black text-sm transition-all shadow-lg active:scale-95',
                  !quest
                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                    : 'bg-emerald-500 text-white hover:bg-emerald-600 shadow-emerald-200'
                )}
              >
                <Save className="w-4 h-4" />
                Save Quest
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
