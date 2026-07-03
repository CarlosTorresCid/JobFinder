import { useQuery } from '@tanstack/react-query';
import { Briefcase, KanbanSquare, TrendingUp, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { jobOffersApi, applicationsApi } from '../../services/api';
import { useAuthStore } from '../../store/auth.store';
import { Card, CardContent } from '../../components/ui/Card';
import { StatusBadge, ScoreBadge, ModeBadge } from '../../components/ui/Badge';
import type { JobOffer, JobOfferStatus } from '../../types';

const STATUS_STEPS: JobOfferStatus[] = ['APPLIED', 'INTERVIEW', 'TECH_TEST', 'OFFER_RECEIVED', 'ACCEPTED'];

export default function DashboardPage() {
  const { user } = useAuthStore();

  const { data: statsData } = useQuery({
    queryKey: ['job-offers', 'stats'],
    queryFn: jobOffersApi.stats,
  });

  const { data: offersData } = useQuery({
    queryKey: ['job-offers', 'recent'],
    queryFn: () => jobOffersApi.list({ limit: 5, sortBy: 'detectedAt', sortOrder: 'desc' }),
  });

  const { data: kanban } = useQuery({
    queryKey: ['applications', 'kanban'],
    queryFn: applicationsApi.kanban,
  });

  const activeApplications = kanban
    ? STATUS_STEPS.flatMap((s) => (kanban as any)[s] ?? []).length
    : 0;

  const newOffers = statsData?.statusCounts?.find((s: any) => s.status === 'NEW')?._count ?? 0;
  const savedOffers = statsData?.statusCounts?.find((s: any) => s.status === 'SAVED')?._count ?? 0;

  const topOffers: JobOffer[] = offersData?.data?.slice(0, 5) ?? [];

  return (
    <div className="p-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">
          Buenos días 👋
        </h1>
        <p className="text-gray-500 mt-1">Aquí está tu resumen de hoy</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard icon={<Briefcase className="w-5 h-5 text-indigo-600" />} label="Nuevas ofertas" value={newOffers} bg="bg-indigo-50" />
        <StatCard icon={<Clock className="w-5 h-5 text-yellow-600" />} label="Guardadas" value={savedOffers} bg="bg-yellow-50" />
        <StatCard icon={<KanbanSquare className="w-5 h-5 text-purple-600" />} label="Candidaturas activas" value={activeApplications} bg="bg-purple-50" />
        <StatCard icon={<TrendingUp className="w-5 h-5 text-green-600" />} label="Esta semana" value={statsData?.recentOffers ?? 0} bg="bg-green-50" />
      </div>

      {/* Recent offers */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Últimas ofertas</h2>
            <Link to="/offers" className="text-sm text-indigo-600 hover:underline font-medium">
              Ver todas
            </Link>
          </div>
          <div className="space-y-3">
            {topOffers.length === 0 && (
              <Card>
                <CardContent className="py-8 text-center text-gray-400 text-sm">
                  No hay ofertas todavía. Configura una búsqueda para empezar.
                </CardContent>
              </Card>
            )}
            {topOffers.map((offer) => (
              <Link key={offer.id} to={`/offers/${offer.id}`}>
                <Card className="hover:border-indigo-200 transition-colors">
                  <CardContent className="py-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-medium text-gray-900 truncate">{offer.title}</p>
                        <p className="text-sm text-gray-500 truncate">{offer.company}</p>
                        <div className="flex items-center gap-2 mt-1 flex-wrap">
                          {offer.mode && <ModeBadge mode={offer.mode} />}
                          {offer.location && (
                            <span className="text-xs text-gray-400">{offer.location}</span>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1 flex-shrink-0">
                        {offer.userJobOffers?.[0] && (
                          <>
                            <ScoreBadge score={offer.userJobOffers[0].score} />
                            <StatusBadge status={offer.userJobOffers[0].status} />
                          </>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>

        {/* Pipeline */}
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Pipeline de candidaturas</h2>
          <Card>
            <CardContent className="space-y-3">
              {STATUS_STEPS.map((s) => {
                const count = kanban ? (kanban as any)[s]?.length ?? 0 : 0;
                return (
                  <div key={s} className="flex items-center justify-between text-sm">
                    <StatusBadge status={s} />
                    <span className="font-semibold text-gray-700">{count}</span>
                  </div>
                );
              })}
              <Link to="/applications" className="block mt-4 text-center text-sm text-indigo-600 hover:underline font-medium">
                Ver Kanban completo
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function StatCard({
  icon, label, value, bg,
}: { icon: React.ReactNode; label: string; value: number; bg: string }) {
  return (
    <Card>
      <CardContent className="flex items-center gap-4">
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${bg}`}>{icon}</div>
        <div>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          <p className="text-sm text-gray-500">{label}</p>
        </div>
      </CardContent>
    </Card>
  );
}
