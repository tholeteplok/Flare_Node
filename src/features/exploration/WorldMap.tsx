import React from 'react';
import { BookOpen, FlaskConical, Globe, PenTool, Users } from 'lucide-react';
import { cn } from '@/lib/utils';

interface WorldMapProps {
  onSelectStream: (stream: string) => void;
  lang: 'en' | 'id';
}

const streams = [
  { id: 'matematika', icon: BookOpen, description: 'Matematika & Sains' },
  { id: 'ipa', icon: FlaskConical, description: 'Ilmu Pengetahuan Alam' },
  { id: 'ips', icon: Users, description: 'Ilmu Pengetahuan Sosial' },
  { id: 'bahasa', icon: PenTool, description: 'Bahasa & Sastra' },
  { id: 'global', icon: Globe, description: 'Pendidikan Umum' },
];

export function WorldMap({ onSelectStream, lang }: WorldMapProps) {
  return (
    <div className="p-8">
      <h2 className="text-2xl font-bold mb-6 text-gray-900">
        {lang === 'id' ? 'Pilih Aliran' : 'Select Stream'}
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {streams.map((stream) => (
          <button
            key={stream.id}
            onClick={() => onSelectStream(stream.id)}
            className={cn(
              'flex items-center gap-4 p-6 rounded-[32px]',
              'bg-white hover:bg-gray-50',
              'transition-all duration-200',
              'border border-gray-100 hover:border-gray-200',
              'shadow-sm hover:shadow-md',
              'text-left'
            )}
          >
            <div className="p-3 rounded-full bg-blue-50 text-blue-600">
              <stream.icon size={24} />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">
                {lang === 'id' ? stream.description : stream.id}
              </h3>
              <p className="text-sm text-gray-500">
                {lang === 'id' ? 'Klik untuk memilih' : 'Click to select'}
              </p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
