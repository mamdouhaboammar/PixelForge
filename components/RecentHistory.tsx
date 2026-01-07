/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import React, { useEffect, useState } from 'react';
import { HistoryItem } from '../types';
import { getHistoryFromDb } from '../services/db';
import { Clock } from 'lucide-react';

interface RecentHistoryProps {
  toolId: string;
  onSelect: (original: string, generated: string) => void;
}

export const RecentHistory: React.FC<RecentHistoryProps> = ({ toolId, onSelect }) => {
  const [items, setItems] = useState<HistoryItem[]>([]);

  useEffect(() => {
    const load = async () => {
      const history = await getHistoryFromDb(toolId);
      setItems(history.slice(0, 5)); // Get last 5
    };
    load();
  }, [toolId]);

  if (items.length === 0) return null;

  return (
    <div className="mt-8 pt-6 border-t border-gray-100">
      <div className="flex items-center gap-2 mb-4 text-text-muted text-sm uppercase tracking-wider font-semibold">
        <Clock size={14} />
        <span>Recent Sessions</span>
      </div>
      <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
        {items.map((item) => (
          <div 
            key={item.id}
            onClick={() => item.originalImage && onSelect(item.originalImage, item.generatedImage)}
            className="flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border border-gray-200 cursor-pointer hover:ring-2 hover:ring-primary hover:border-transparent transition-all relative group"
          >
            <img src={item.generatedImage} alt="Recent" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors" />
          </div>
        ))}
      </div>
    </div>
  );
};
