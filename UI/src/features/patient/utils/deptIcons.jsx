import React from 'react';
import {
  Stethoscope,
  HeartPulse,
  Brain,
  Bone,
  Baby,
  Eye,
  Activity,
  Ribbon,
  Sparkles,
  ShieldAlert,
  Syringe,
  Dumbbell,
  Apple,
  Cross,
  UserCheck,
  Building2,
} from 'lucide-react';

export function getDepartmentIcon(deptName = '', className = 'w-6 h-6') {
  const key = deptName.trim().toLowerCase();

  if (key.includes('cardio') || key.includes('heart')) {
    return <HeartPulse className={`${className} text-rose-400`} />;
  }
  if (key.includes('neuro') || key.includes('psychiatry')) {
    return <Brain className={`${className} text-indigo-400`} />;
  }
  if (key.includes('ortho') || key.includes('bone')) {
    return <Bone className={`${className} text-amber-300`} />;
  }
  if (key.includes('pediatric') || key.includes('baby')) {
    return <Baby className={`${className} text-sky-400`} />;
  }
  if (key.includes('ophthal') || key.includes('eye')) {
    return <Eye className={`${className} text-cyan-400`} />;
  }
  if (key.includes('oncol') || key.includes('cancer')) {
    return <Ribbon className={`${className} text-purple-400`} />;
  }
  if (key.includes('derma') || key.includes('skin')) {
    return <Sparkles className={`${className} text-pink-400`} />;
  }
  if (key.includes('surgery')) {
    return <Activity className={`${className} text-emerald-400`} />;
  }
  if (key.includes('anesthe') || key.includes('endocrin') || key.includes('injection')) {
    return <Syringe className={`${className} text-amber-400`} />;
  }
  if (key.includes('physio') || key.includes('sports')) {
    return <Dumbbell className={`${className} text-orange-400`} />;
  }
  if (key.includes('nutri') || key.includes('diet')) {
    return <Apple className={`${className} text-lime-400`} />;
  }
  if (key.includes('general') || key.includes('medicine')) {
    return <Stethoscope className={`${className} text-blue-400`} />;
  }

  return <Building2 className={`${className} text-blue-400`} />;
}

