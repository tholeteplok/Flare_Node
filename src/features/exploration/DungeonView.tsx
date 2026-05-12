import { ChevronLeft } from 'lucide-react';
import { Dungeon, WorldQuest } from './hooks/useExploration';
import { cn } from '@/lib/utils';

interface DungeonViewProps {
  stream: string;
  region: string;
  onSelectDungeon: (dungeon: string) => void;
  lang: 'en' | 'id';
}

export function DungeonView({ stream, region, onSelectDungeon, lang }: DungeonViewProps) {
  const dungeons: Dungeon[] = [];
  const worldQuests: WorldQuest[] = [];

  const handleSelectDungeon = (dungeonId: string) => {
    onSelectDungeon(dungeonId);
  };

  const goBack = () => {
    onSelectDungeon('');
  };

  return (
    <div className="rounded-[32px] bg-white p-6 shadow-lg">
      <div className="mb-6 flex items-center gap-4">
        <button
          onClick={goBack}
          className="flex items-center justify-center rounded-full bg-gray-100 p-3 hover:bg-gray-200 transition-colors"
        >
          <ChevronLeft className="h-6 w-6 text-gray-700" />
        </button>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            {lang === 'id' ? 'Pilih Dungeon' : 'Select Dungeon'}
          </h2>
          <p className="text-sm text-gray-500">
            {lang === 'id' ? 'Region:' : 'Region:'} {region}
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {dungeons.length === 0 ? (
          <div className="py-12 text-center text-gray-500">
            {lang === 'id' ? 'Belum ada dungeon tersedia' : 'No dungeons available yet'}
          </div>
        ) : (
          dungeons.map((dungeon) => (
            <button
              key={dungeon.id}
              onClick={() => handleSelectDungeon(dungeon.id)}
              className="w-full rounded-2xl bg-gradient-to-r from-blue-50 to-indigo-50 p-4 text-left transition-all hover:shadow-md hover:from-blue-100 hover:to-indigo-100"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{dungeon.name}</h3>
                  <p className="mt-1 text-sm text-gray-600">{dungeon.description}</p>
                  <div className="mt-2 flex items-center gap-4 text-xs text-gray-500">
                    <span>
                      {dungeon.questCount} {lang === 'id' ? 'Quest' : 'Quests'}
                    </span>
                    <span>{dungeon.xpTotal} XP</span>
                  </div>
                </div>
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );
}
