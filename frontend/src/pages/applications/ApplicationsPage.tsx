import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Plus, ChevronRight } from 'lucide-react';
import { applicationsApi } from '../../services/api';
import { Card, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { StatusBadge } from '../../components/ui/Badge';
import type { ApplicationProcess, JobOfferStatus } from '../../types';

const KANBAN_COLUMNS: { status: JobOfferStatus; label: string; color: string }[] = [
  { status: 'SAVED', label: 'Guardada', color: 'border-t-yellow-400' },
  { status: 'APPLIED', label: 'Aplicada', color: 'border-t-indigo-400' },
  { status: 'INTERVIEW', label: 'Entrevista', color: 'border-t-purple-400' },
  { status: 'TECH_TEST', label: 'Prueba técnica', color: 'border-t-orange-400' },
  { status: 'OFFER_RECEIVED', label: 'Oferta recibida', color: 'border-t-teal-400' },
  { status: 'ACCEPTED', label: 'Aceptada', color: 'border-t-green-500' },
  { status: 'REJECTED', label: 'Rechazada', color: 'border-t-red-400' },
];

export default function ApplicationsPage() {
  const queryClient = useQueryClient();
  const [view, setView] = useState<'kanban' | 'list'>('kanban');

  const { data: kanban, isLoading } = useQuery({
    queryKey: ['applications', 'kanban'],
    queryFn: applicationsApi.kanban,
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: JobOfferStatus }) =>
      applicationsApi.updateStatus(id, status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['applications'] }),
  });

  if (isLoading) {
    return (
      <div className="p-8">
        <div className="h-8 w-48 bg-gray-100 rounded animate-pulse mb-6" />
        <div className="flex gap-4 overflow-x-auto">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="w-64 flex-shrink-0 h-96 bg-gray-100 rounded-xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  const board = kanban as Record<JobOfferStatus, ApplicationProcess[]> | undefined;

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Candidaturas</h1>
          <p className="text-gray-500 mt-1">Gestiona tu proceso de selección</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setView('kanban')}
              className={`px-3 py-1.5 text-sm rounded-md font-medium transition-colors ${view === 'kanban' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'}`}
            >
              Kanban
            </button>
            <button
              onClick={() => setView('list')}
              className={`px-3 py-1.5 text-sm rounded-md font-medium transition-colors ${view === 'list' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'}`}
            >
              Lista
            </button>
          </div>
        </div>
      </div>

      {view === 'kanban' ? (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {KANBAN_COLUMNS.map(({ status, label, color }) => {
            const cards = board?.[status] ?? [];
            return (
              <div key={status} className="flex-shrink-0 w-64">
                <div className={`bg-white rounded-xl border-t-4 ${color} border border-gray-200 shadow-sm`}>
                  <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
                    <span className="font-medium text-sm text-gray-700">{label}</span>
                    <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full font-medium">{cards.length}</span>
                  </div>
                  <div className="p-3 space-y-2 min-h-32 max-h-[60vh] overflow-y-auto">
                    {cards.map((app) => (
                      <KanbanCard key={app.id} app={app} onStatusChange={(newStatus) => updateStatus.mutate({ id: app.id, status: newStatus })} />
                    ))}
                    {cards.length === 0 && (
                      <p className="text-xs text-gray-300 text-center py-4">Sin candidaturas</p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="space-y-3">
          {KANBAN_COLUMNS.flatMap(({ status }) => (board?.[status] ?? []).map((app) => (
            <Card key={app.id}>
              <CardContent className="py-3 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="font-medium text-gray-900 truncate">{app.jobTitle ?? app.company}</p>
                  <p className="text-sm text-gray-500">{app.company}</p>
                </div>
                <StatusBadge status={app.status} />
              </CardContent>
            </Card>
          )))}
        </div>
      )}
    </div>
  );
}

function KanbanCard({ app, onStatusChange }: { app: ApplicationProcess; onStatusChange: (s: JobOfferStatus) => void }) {
  return (
    <div className="bg-gray-50 rounded-lg p-3 border border-gray-100 hover:border-gray-200 transition-colors group">
      <p className="font-medium text-sm text-gray-900 truncate">{app.jobTitle ?? app.company}</p>
      <p className="text-xs text-gray-500 truncate">{app.company}</p>
      {app.nextActionDate && (
        <p className="text-xs text-orange-600 mt-1">
          Próxima acción: {new Date(app.nextActionDate).toLocaleDateString('es-ES')}
        </p>
      )}
    </div>
  );
}
