import React from 'react';
import { ChevronLeft } from 'lucide-react';
import { cn } from '@/lib/utils';

interface RegionViewProps {
  stream: string;
  onSelectRegion: (region: string) => void;
  lang: 'en' | 'id';
}

export function RegionView({ stream, onSelectRegion, lang }: RegionViewProps) {
  const regions = [
    {
      id: 'region-1',
      name: lang === 'id' ? 'Region 1' : 'Region 1',
      description: lang === 'id' ? 'Deskripsi Region 1' : 'Region 1 Description',
    },
    {
      id: 'region-2',
      name: lang === 'id' ? 'Region 2' : 'Region 2',
      description: lang === 'id' ? 'Deskripsi Region 2' : 'Region 2 Description',
    },
    {
      id: 'region-3',
      name: lang === 'id' ? 'Region 3' : 'Region 3',
      description: lang === 'id' ? 'Deskripsi Region 3' : 'Region 3 Description',
    },
  ];

  return (
    <div className="p-8">
      <button
        onClick={() => onSelectRegion('')}
        className="flex items-center gap-2 mb-6 text-gray-600 hover:text-gray-900"
      >
        <ChevronLeft size={20} />
        <span>{lang === 'id' ? 'Kembali ke Peta Dunia' : 'Back to World Map'}</span>
      </button>

      <h2 className="text-2xl font-bold mb-6 text-gray-900">
        {lang === 'id' ? 'Pilih Region' : 'Select Region'}
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {regions.map((region) => (
          <button
            key={region.id}
            onClick={() => onSelectRegion(region.id)}
            className={cn(
              'flex flex-col justify-between p-6 rounded-[32px]',
              'bg-white hover:bg-gray-50',
              'transition-all duration-200',
              'border border-gray-100 hover:border-gray-200',
              'shadow-sm hover:shadow-md',
              'text-left h-full'
            )}
          >
            <div>
              <h3 className="font-semibold text-gray-900 text-lg mb-2">{region.name}</h3>
              <p className="text-sm text-gray-500">{region.description}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
