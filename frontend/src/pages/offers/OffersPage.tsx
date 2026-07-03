import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Search, MapPin, Building2, ExternalLink } from 'lucide-react';
import { jobOffersApi } from '../../services/api';
import { Card, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { StatusBadge, ScoreBadge, ModeBadge, SeniorityBadge } from '../../components/ui/Badge';
import type { JobOffer, JobOfferStatus, WorkMode } from '../../types';

const STATUS_OPTIONS: { label: string; value: JobOfferStatus | '' }[] = [
  { label: 'Todas', value: '' },
  { label: 'Nuevas', value: 'NEW' },
  { label: 'Guardadas', value: 'SAVED' },
  { label: 'Aplicadas', value: 'APPLIED' },
  { label: 'Descartadas', value: 'DISCARDED' },
];

const MODE_OPTIONS: { label: string; value: WorkMode | '' }[] = [
  { label: 'Todas', value: '' },
  { label: 'Remoto', value: 'REMOTE' },
  { label: 'Híbrido', value: 'HYBRID' },
  { label: 'Presencial', value: 'ONSITE' },
];

export default function OffersPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<JobOfferStatus | ''>('');
  const [mode, setMode] = useState<WorkMode | ''>('');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['job-offers', { search, status, mode, page }],
    queryFn: () => jobOffersApi.list({
      search: search || undefined,
      status: status || undefined,
      mode: mode || undefined,
      page,
      limit: 20,
    }),
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: JobOfferStatus }) =>
      jobOffersApi.updateStatus(id, status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['job-offers'] }),
  });

  const offers: JobOffer[] = data?.data ?? [];
  const meta = data?.meta;

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Ofertas de empleo</h1>
        <p className="text-gray-500 mt-1">{meta?.total ?? 0} ofertas encontradas</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6 flex flex-wrap gap-3 items-end">
        <div className="flex-1 min-w-48">
          <Input
            placeholder="Buscar ofertas..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="pl-9"
          />
          <Search className="w-4 h-4 text-gray-400 absolute mt-[-30px] ml-3 pointer-events-none" />
        </div>

        <select
          value={status}
          onChange={(e) => { setStatus(e.target.value as any); setPage(1); }}
          className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          {STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>

        <select
          value={mode}
          onChange={(e) => { setMode(e.target.value as any); setPage(1); }}
          className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          {MODE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>

        <Button variant="ghost" size="sm" onClick={() => { setSearch(''); setStatus(''); setMode(''); setPage(1); }}>
          Limpiar
        </Button>
      </div>

      {/* Offers list */}
      {isLoading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-24 bg-gray-100 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : offers.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <Briefcase className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">No hay ofertas con estos filtros</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {offers.map((offer) => {
            const uo = offer.userJobOffers?.[0];
            return (
              <Card key={offer.id} className="hover:border-indigo-200 transition-colors">
                <CardContent className="py-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <Link
                          to={`/offers/${offer.id}`}
                          className="font-semibold text-gray-900 hover:text-indigo-600 transition-colors"
                        >
                          {offer.title}
                        </Link>
                        {uo && <StatusBadge status={uo.status} />}
                      </div>
                      <div className="flex items-center gap-3 text-sm text-gray-500 flex-wrap mb-2">
                        <span className="flex items-center gap-1">
                          <Building2 className="w-3.5 h-3.5" /> {offer.company}
                        </span>
                        {offer.location && (
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5" /> {offer.location}
                          </span>
                        )}
                        <span className="text-gray-400 text-xs">{offer.source?.name}</span>
                      </div>
                      <div className="flex items-center gap-2 flex-wrap">
                        {offer.mode && <ModeBadge mode={offer.mode} />}
                        {offer.seniority && <SeniorityBadge seniority={offer.seniority} />}
                        {offer.technologies.slice(0, 4).map((t) => (
                          <span key={t} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{t}</span>
                        ))}
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2 flex-shrink-0">
                      {uo && <ScoreBadge score={uo.score} />}
                      {offer.salaryMin && (
                        <span className="text-sm font-medium text-gray-700">
                          {offer.salaryMin.toLocaleString()}€{offer.salaryMax ? `–${offer.salaryMax.toLocaleString()}€` : '+'}
                        </span>
                      )}
                      <div className="flex gap-1">
                        {(!uo || uo.status === 'NEW' || uo.status === 'VIEWED') && (
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => updateStatus.mutate({ id: offer.id, status: 'SAVED' })}
                          >
                            Guardar
                          </Button>
                        )}
                        <a href={offer.url} target="_blank" rel="noopener noreferrer">
                          <Button size="sm" variant="ghost">
                            <ExternalLink className="w-3.5 h-3.5" />
                          </Button>
                        </a>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {meta && meta.totalPages > 1 && (
        <div className="flex justify-center items-center gap-3 mt-6">
          <Button
            variant="secondary"
            size="sm"
            disabled={page === 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Anterior
          </Button>
          <span className="text-sm text-gray-500">{page} / {meta.totalPages}</span>
          <Button
            variant="secondary"
            size="sm"
            disabled={page >= meta.totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Siguiente
          </Button>
        </div>
      )}
    </div>
  );
}

function Briefcase({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 14.15v4.075c0 1.035-.84 1.875-1.875 1.875h-12.75A1.875 1.875 0 013.75 18.225V14.15M16.5 6.75V4.5A2.25 2.25 0 0014.25 2.25h-4.5A2.25 2.25 0 007.5 4.5v2.25m9 0H7.5m9 0a2.25 2.25 0 012.25 2.25v3.5a2.25 2.25 0 01-2.25 2.25H7.5A2.25 2.25 0 015.25 12.5V9a2.25 2.25 0 012.25-2.25" />
    </svg>
  );
}
