import React from 'react';
import { BarChart3, Bot, Cpu, FolderKanban, Globe, Palette, Smartphone, Sparkles } from 'lucide-react';

export const CategoryIcon: React.FC<{ iconName: string; className?: string }> = ({
  iconName,
  className = 'h-5 w-5',
}) => {
  switch (iconName) {
    case 'Globe':
      return <Globe className={className} />;
    case 'Bot':
      return <Bot className={className} />;
    case 'Cpu':
      return <Cpu className={className} />;
    case 'BarChart3':
      return <BarChart3 className={className} />;
    case 'Palette':
      return <Palette className={className} />;
    case 'Smartphone':
      return <Smartphone className={className} />;
    case 'Sparkles':
      return <Sparkles className={className} />;
    default:
      return <FolderKanban className={className} />;
  }
};
