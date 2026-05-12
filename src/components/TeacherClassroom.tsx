import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Users,
  BookOpen,
  Plus,
  X,
  ChevronRight,
  Share2,
  Trash2,
  MoreVertical,
  ShieldCheck,
  Target,
} from 'lucide-react';
import { useClassrooms, useClassMembers } from '../hooks/useClassrooms';

interface TeacherClassroomProps {
  user: any;
}

export const TeacherClassroom: React.FC<TeacherClassroomProps> = ({ user }) => {
  const { classes, loading, createClass, deleteClass } = useClassrooms(user);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newClassName, setNewClassName] = useState('');
  const [newClassDesc, setNewClassDesc] = useState('');
  const [selectedClassId, setSelectedClassId] = useState<string | null>(null);

  const selectedClass = classes.find((c) => c.id === selectedClassId);
  const { members } = useClassMembers(selectedClassId);

  const handleCreate = async () => {
    if (!newClassName.trim()) return;
    await createClass(newClassName, newClassDesc);
    setShowCreateModal(false);
    setNewClassName('');
    setNewClassDesc('');
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900">Manage Classes</h2>
          <p className="text-slate-500 mt-1">Organize your classrooms and invite your students.</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="bg-slate-900 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-violet-600 transition-all shadow-lg shadow-violet-100"
        >
          <Plus className="w-5 h-5" /> Create New Class
        </button>
      </header>

      {selectedClassId ? (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <button
            onClick={() => setSelectedClassId(null)}
            className="flex items-center gap-2 text-slate-400 hover:text-slate-900 transition-colors font-bold text-xs uppercase tracking-widest"
          >
            <ChevronRight className="w-4 h-4 rotate-180" /> Back to Classes
          </button>

          <div className="bg-white rounded-[32px] border border-slate-200 overflow-hidden shadow-xs">
            <div className="p-8 border-b border-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
              <div className="flex items-center gap-6">
                <div className="w-20 h-20 bg-violet-50 rounded-3xl flex items-center justify-center text-violet-500">
                  <BookOpen className="w-10 h-10" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-slate-900">{selectedClass?.title}</h3>
                  <p className="text-slate-500">{selectedClass?.description}</p>
                  <div className="flex items-center gap-3 mt-2">
                    <span className="px-3 py-1 bg-slate-100 rounded-lg text-[10px] font-black uppercase tracking-widest text-slate-500">
                      Code: {selectedClass?.inviteCode}
                    </span>
                    <button className="text-violet-600 hover:text-violet-700 p-1">
                      <Share2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="bg-slate-50 px-6 py-4 rounded-2xl text-center">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                    Students
                  </p>
                  <p className="text-2xl font-bold text-slate-900">{members.length}</p>
                </div>
                <div className="bg-slate-50 px-6 py-4 rounded-2xl text-center">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                    Avg Score
                  </p>
                  <p className="text-2xl font-bold text-emerald-500">--</p>
                </div>
              </div>
            </div>

            <div className="p-8">
              <h4 className="font-bold text-slate-900 mb-6 flex items-center gap-2 uppercase tracking-tight text-sm">
                <Users className="w-4 h-4" /> Enrolled Students
              </h4>
              <div className="grid gap-4">
                {members.map((member) => (
                  <div
                    key={member.id}
                    className="flex items-center justify-between p-4 hover:bg-slate-50 rounded-2xl transition-all border border-transparent hover:border-slate-100"
                  >
                    <div className="flex items-center gap-4">
                      <img
                        src={member.userPhoto}
                        className="w-12 h-12 rounded-full border border-slate-200 shadow-xs"
                        alt=""
                      />
                      <div>
                        <p className="font-bold text-slate-900">{member.userDisplayName}</p>
                        <p className="text-[10px] text-slate-400">
                          Joined on{' '}
                          {member.joinedAt
                            ? new Date((member.joinedAt as any).toDate()).toLocaleDateString()
                            : 'N/A'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-[10px] font-bold text-slate-400 uppercase">XP</p>
                        <p className="font-bold text-violet-600">--</p>
                      </div>
                      <button className="p-2 text-slate-300 hover:text-slate-600 transition-colors">
                        <MoreVertical className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                ))}
                {members.length === 0 && (
                  <div className="text-center py-20 border-2 border-dashed border-slate-100 rounded-3xl">
                    <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Users className="w-8 h-8 text-slate-200" />
                    </div>
                    <p className="text-slate-400 font-medium">No students enrolled yet.</p>
                    <p className="text-xs text-slate-300 mt-1">
                      Share the invite code{' '}
                      <span className="font-bold text-slate-400">{selectedClass?.inviteCode}</span>{' '}
                      with your students.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {classes.map((c) => (
            <div
              key={c.id}
              onClick={() => setSelectedClassId(c.id)}
              className="bg-white p-8 rounded-[40px] border border-slate-200 shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all group cursor-pointer"
            >
              <div className="flex justify-between items-start mb-6">
                <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 group-hover:bg-violet-50 group-hover:text-violet-500 transition-colors">
                  <BookOpen className="w-7 h-7" />
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteClass(c.id);
                  }}
                  className="p-2 text-slate-200 hover:text-red-500 transition-colors"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
              <div className="mb-8">
                <h3 className="text-xl font-bold text-slate-900">{c.title}</h3>
                <p className="text-sm text-slate-400 line-clamp-1">
                  {c.description || 'No description provided'}
                </p>
              </div>
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl font-mono">
                <div className="text-center">
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                    Students
                  </p>
                  <p className="font-bold text-slate-900">--</p>
                </div>
                <div className="w-px h-8 bg-slate-200" />
                <div className="text-center">
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                    Code
                  </p>
                  <p className="font-bold text-violet-600">{c.inviteCode}</p>
                </div>
              </div>
              <button className="w-full mt-6 bg-slate-900 text-white py-3 rounded-xl font-bold group-hover:bg-violet-600 transition-all flex items-center justify-center gap-2">
                View Details <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          ))}

          {classes.length === 0 && !loading && (
            <div className="col-span-full py-32 text-center bg-white border-2 border-dashed border-slate-200 rounded-[48px] space-y-6">
              <div className="w-24 h-24 bg-slate-50 rounded-3xl flex items-center justify-center mx-auto shadow-xs">
                <BookOpen className="w-12 h-12 text-slate-200" />
              </div>
              <div className="max-w-xs mx-auto">
                <h4 className="font-bold text-slate-900">No classes yet</h4>
                <p className="text-slate-400 text-sm mt-2">
                  Create your first classroom to start inviting students to the FLARE Node.
                </p>
              </div>
              <button
                onClick={() => setShowCreateModal(true)}
                className="bg-slate-900 text-white px-8 py-3 rounded-xl font-bold hover:bg-violet-600 transition-all"
              >
                Create Now
              </button>
            </div>
          )}
        </div>
      )}

      {/* Create Class Modal */}
      <AnimatePresence>
        {showCreateModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center p-6"
          >
            <div
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-md"
              onClick={() => setShowCreateModal(false)}
            />
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="relative bg-white rounded-[40px] shadow-2xl p-10 max-w-lg w-full space-y-8"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-2xl font-bold">New Classroom</h3>
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="p-2 hover:bg-slate-50 rounded-xl transition-colors"
                >
                  <X className="w-6 h-6 text-slate-400" />
                </button>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-2">
                    Class Name
                  </label>
                  <input
                    type="text"
                    value={newClassName}
                    onChange={(e) => setNewClassName(e.target.value)}
                    placeholder="e.g. Mathematics 10-A"
                    className="w-full bg-slate-50 border-none rounded-2xl px-6 py-4 focus:ring-2 focus:ring-violet-500 transition-all outline-hidden"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-2">
                    Description (Optional)
                  </label>
                  <textarea
                    value={newClassDesc}
                    onChange={(e) => setNewClassDesc(e.target.value)}
                    placeholder="Briefly describe this classroom..."
                    className="w-full bg-slate-50 border-none rounded-2xl px-6 py-4 focus:ring-2 focus:ring-violet-500 transition-all resize-none h-32 outline-hidden"
                  />
                </div>
              </div>

              <button
                onClick={handleCreate}
                disabled={!newClassName.trim()}
                className="w-full bg-slate-900 text-white py-5 rounded-[24px] font-bold text-lg hover:bg-violet-600 transition-all shadow-xl disabled:bg-slate-200"
              >
                Create Classroom
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
