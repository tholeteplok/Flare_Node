import { Filter } from 'lucide-react';
import { cn } from '@/lib/utils';

interface LeaderboardFiltersProps {
  selectedStream: string;
  selectedRank: string;
  selectedGuild: string;
  onStreamChange: (stream: string) => void;
  onRankChange: (rank: string) => void;
  onGuildChange: (guild: string) => void;
  lang: 'en' | 'id';
}

const streamOptions = [
  { value: 'all', label: { en: 'All Streams', id: 'Semua Stream' } },
  { value: 'valorant', label: { en: 'Valorant', id: 'Valorant' } },
  { value: 'fortnite', label: { en: 'Fortnite', id: 'Fortnite' } },
  { value: 'league', label: { en: 'League of Legends', id: 'League of Legends' } },
];

const rankOptions = [
  { value: 'all', label: { en: 'All Ranks', id: 'Semua Rank' } },
  { value: 'bronze', label: { en: 'Bronze', id: 'Perunggu' } },
  { value: 'silver', label: { en: 'Silver', id: 'Perak' } },
  { value: 'gold', label: { en: 'Gold', id: 'Emas' } },
  { value: 'platinum', label: { en: 'Platinum', id: 'Platinum' } },
  { value: 'diamond', label: { en: 'Diamond', id: 'Berlian' } },
  { value: 'master', label: { en: 'Master', id: 'Master' } },
];

const guildOptions = [
  { value: 'all', label: { en: 'All Guilds', id: 'Semua Guild' } },
  { value: 'flare', label: { en: 'Flare', id: 'Flare' } },
  { value: 'nova', label: { en: 'Nova', id: 'Nova' } },
  { value: 'storm', label: { en: 'Storm', id: 'Storm' } },
];

export function LeaderboardFilters({
  selectedStream,
  selectedRank,
  selectedGuild,
  onStreamChange,
  onRankChange,
  onGuildChange,
  lang,
}: LeaderboardFiltersProps) {
  const handleClearFilters = () => {
    onStreamChange('all');
    onRankChange('all');
    onGuildChange('all');
  };

  const filteredCount = 0;

  return (
    <div className="rounded-xl bg-white p-6 shadow-sm">
      <div className="flex items-center gap-2 mb-4">
        <Filter className="h-5 w-5 text-gray-500" />
        <h3 className="text-lg font-semibold text-gray-900">
          {lang === 'en' ? 'Filters' : 'Filter'}
        </h3>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            {lang === 'en' ? 'Stream' : 'Stream'}
          </label>
          <select
            value={selectedStream}
            onChange={(e) => onStreamChange(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            {streamOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label[lang]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            {lang === 'en' ? 'Rank' : 'Rank'}
          </label>
          <select
            value={selectedRank}
            onChange={(e) => onRankChange(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            {rankOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label[lang]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            {lang === 'en' ? 'Guild' : 'Guild'}
          </label>
          <select
            value={selectedGuild}
            onChange={(e) => onGuildChange(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            {guildOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label[lang]}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-4">
        <button
          onClick={handleClearFilters}
          className="text-sm font-medium text-gray-600 hover:text-gray-900"
        >
          {lang === 'en' ? 'Clear filters' : 'Hapus filter'}
        </button>

        <span className="text-sm text-gray-500">
          {filteredCount} {lang === 'en' ? 'results' : 'hasil'}
        </span>
      </div>
    </div>
  );
}
