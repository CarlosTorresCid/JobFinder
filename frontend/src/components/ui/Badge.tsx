import { clsx } from 'clsx';
import type { JobOfferStatus, WorkMode, Seniority } from '../../types';

const STATUS_COLORS: Record<JobOfferStatus, string> = {
  NEW: 'bg-blue-100 text-blue-800',
  VIEWED: 'bg-gray-100 text-gray-700',
  SAVED: 'bg-yellow-100 text-yellow-800',
  DISCARDED: 'bg-red-100 text-red-700',
  APPLIED: 'bg-indigo-100 text-indigo-800',
  INTERVIEW: 'bg-purple-100 text-purple-800',
  TECH_TEST: 'bg-orange-100 text-orange-800',
  OFFER_RECEIVED: 'bg-teal-100 text-teal-800',
  REJECTED: 'bg-red-100 text-red-800',
  ACCEPTED: 'bg-green-100 text-green-800',
};

const STATUS_LABELS: Record<JobOfferStatus, string> = {
  NEW: 'Nueva',
  VIEWED: 'Vista',
  SAVED: 'Guardada',
  DISCARDED: 'Descartada',
  APPLIED: 'Aplicada',
  INTERVIEW: 'Entrevista',
  TECH_TEST: 'Prueba técnica',
  OFFER_RECEIVED: 'Oferta recibida',
  REJECTED: 'Rechazada',
  ACCEPTED: 'Aceptada',
};

const MODE_LABELS: Record<WorkMode, string> = {
  REMOTE: 'Remoto',
  HYBRID: 'Híbrido',
  ONSITE: 'Presencial',
};

const MODE_COLORS: Record<WorkMode, string> = {
  REMOTE: 'bg-green-100 text-green-700',
  HYBRID: 'bg-blue-100 text-blue-700',
  ONSITE: 'bg-orange-100 text-orange-700',
};

const SENIORITY_LABELS: Record<Seniority, string> = {
  TRAINEE: 'Trainee',
  JUNIOR: 'Junior',
  MID: 'Mid',
  SENIOR: 'Senior',
  LEAD: 'Lead',
};

interface BadgeProps {
  className?: string;
  children: React.ReactNode;
}

export function Badge({ className, children }: BadgeProps) {
  return (
    <span className={clsx('inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium', className)}>
      {children}
    </span>
  );
}

export function StatusBadge({ status }: { status: JobOfferStatus }) {
  return <Badge className={STATUS_COLORS[status]}>{STATUS_LABELS[status]}</Badge>;
}

export function ModeBadge({ mode }: { mode: WorkMode }) {
  return <Badge className={MODE_COLORS[mode]}>{MODE_LABELS[mode]}</Badge>;
}

export function SeniorityBadge({ seniority }: { seniority: Seniority }) {
  return <Badge className="bg-gray-100 text-gray-700">{SENIORITY_LABELS[seniority]}</Badge>;
}

export function ScoreBadge({ score }: { score: number }) {
  const color = score >= 70 ? 'bg-green-100 text-green-800' : score >= 40 ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800';
  return <Badge className={color}>{score}%</Badge>;
}
