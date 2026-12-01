import React from 'react';
import { BarChart3, BrainCircuit, FileCheck2, FileSearch, Receipt } from 'lucide-react';

const ICONS = { BarChart3, BrainCircuit, FileCheck2, FileSearch, Receipt };

const ServiceIcon = ({ name, className = 'h-6 w-6' }) => {
  const Icon = ICONS[name] || BrainCircuit;
  return <Icon className={className} aria-hidden="true" />;
};

export default ServiceIcon;
