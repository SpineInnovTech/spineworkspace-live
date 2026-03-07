import React from 'react';
import { LogoMark } from '../../landing/Logo';

export const LogoIcon: React.FC<{ className?: string }> = ({ className }) => (
  <LogoMark size={32} className={className} />
);
