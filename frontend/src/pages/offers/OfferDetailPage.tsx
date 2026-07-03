import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft, ExternalLink, MapPin, Building2, Calendar, Star, CheckCircle,
} from 'lucide-react';
import { jobOffersApi } from '../../services/api';
import { Button } from '../../components/ui/Button';
import { Card, CardContent, CardHeader } from '../../components/ui/Card';
import { StatusBadge, ScoreBadge, ModeBadge, SeniorityBadge } from '../../components/ui/Badge';
import type { JobOfferStatus } from '../../types';

const QUICK_ACTIONS: { label: string; status: JobOfferStatus; variant: any }[] = [
  { label: 'Guardar', status: 'SAVED', variant: 'secondary' },
  { label: 'Aplicar', status: 'APPLIED', variant: 'primary' },
  { label: 'Descartar', status: 'DISCARDED', variant: 'danger' },
];

export default function OfferDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: offer, isLoading } = useQuery({
    queryKey: ['job-offer', id],
    queryFn: () => jobOffersApi.get(id!),
    enabled: !!id,
  });

  const updateStatus = useMutation({
    mutationFn: (status: JobOfferStatus) => jobOffersApi.updateStatus(id!, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['job-offer', id] });
      queryClient.invalidateQueries({ queryKey: ['job-offers'] });
    },
  });

  if (isLoading) {
    return (
      <div className="p-8 max-w-4xl mx-auto space-y-4">
        {[...Array(3)].map((_, i) => <div key={i} className="h-32 bg-gray-100 rounded-xl animate-pulse" />)}
      </div>
    );
  }

  if (!offer) return null;

  const uo = offer.userJobOffers?.[0];
  const explanation = uo?.scoreExplanation;

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 mb-6"
      >
        <ArrowLeft className="w-4 h-4" /> Volver
      </button>

      {/* Header */}
      <Card className="mb-6">
        <CardContent className="py-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-gray-900 mb-1">{offer.title}</h1>
              <div className="flex items-center gap-3 text-gray-500 mb-3 flex-wrap text-sm">
                <span className="flex items-center gap-1"><Building2 className="w-4 h-4" />{offer.company}</span>
                {offer.location && <span className="flex items-center gap-1"><MapPin className="w-4 h-4" />{offer.location}</span>}
                {offer.publishedAt && (
                  <span className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    {new Date(offer.publishedAt).toLocaleDateString('es-ES')}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                {offer.mode && <ModeBadge mode={offer.mode} />}
                {offer.seniority && <SeniorityBadge seniority={offer.seniority} />}
                {offer.salaryMin && (
                  <span className="text-sm font-semibold text-green-700 bg-green-50 px-3 py-1 rounded-full">
                    {offer.salaryMin.toLocaleString()}€{offer.salaryMax ? ` – ${offer.salaryMax.toLocaleString()}€` : '+'}
                  </span>
                )}
                {uo && <StatusBadge status={uo.status} />}
              </div>
            </div>
            <div className="flex flex-col items-end gap-3 flex-shrink-0">
              {uo && <ScoreBadge score={uo.score} />}
              <a href={offer.url} target="_blank" rel="noopener noreferrer">
                <Button variant="secondary" size="sm">
                  <ExternalLink className="w-3.5 h-3.5 mr-1" /> Ver oferta
                </Button>
              </a>
            </div>
          </div>

          {/* Quick actions */}
          <div className="flex gap-2 mt-4 pt-4 border-t border-gray-100">
            {QUICK_ACTIONS.map(({ label, status, variant }) => (
              <Button
                key={status}
                variant={variant}
                size="sm"
                loading={updateStatus.isPending}
                onClick={() => updateStatus.mutate(status)}
                className={uo?.status === status ? 'ring-2 ring-offset-1 ring-indigo-400' : ''}
              >
                {uo?.status === status && <CheckCircle className="w-3.5 h-3.5 mr-1" />}
                {label}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Description */}
          {offer.description && (
            <Card>
              <CardHeader>
                <h2 className="font-semibold text-gray-900">Descripción</h2>
              </CardHeader>
              <CardContent>
                <div className="prose prose-sm max-w-none text-gray-700 whitespace-pre-wrap">
                  {offer.description}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Requirements */}
          {offer.requirements && (
            <Card>
              <CardHeader>
                <h2 className="font-semibold text-gray-900">Requisitos</h2>
              </CardHeader>
              <CardContent>
                <div className="prose prose-sm max-w-none text-gray-700 whitespace-pre-wrap">
                  {offer.requirements}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="space-y-4">
          {/* Score explanation */}
          {explanation && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <h2 className="font-semibold text-gray-900">Puntuación</h2>
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                    <span className="font-bold text-gray-900">{explanation.total}/100</span>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 mb-3">{explanation.summary}</p>
                {explanation.positives.length > 0 && (
                  <div className="mb-3">
                    <p className="text-xs font-medium text-green-700 mb-1">Puntos positivos</p>
                    {explanation.positives.map((f, i) => (
                      <div key={i} className="flex justify-between text-xs text-gray-600 py-1 border-b border-gray-50">
                        <span>{f.detail}</span>
                        <span className="text-green-600 font-medium ml-2">+{f.points}</span>
                      </div>
                    ))}
                  </div>
                )}
                {explanation.negatives.length > 0 && (
                  <div>
                    <p className="text-xs font-medium text-red-700 mb-1">Penalizaciones</p>
                    {explanation.negatives.map((f, i) => (
                      <div key={i} className="flex justify-between text-xs text-gray-600 py-1 border-b border-gray-50">
                        <span>{f.detail}</span>
                        <span className="text-red-600 font-medium ml-2">{f.points}</span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Technologies */}
          {offer.technologies.length > 0 && (
            <Card>
              <CardHeader>
                <h2 className="font-semibold text-gray-900">Tecnologías</h2>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {offer.technologies.map((t) => (
                    <span key={t} className="text-xs bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-full font-medium">
                      {t}
                    </span>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Source */}
          <Card>
            <CardHeader>
              <h2 className="font-semibold text-gray-900">Fuente</h2>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600">{offer.source?.name}</p>
              <p className="text-xs text-gray-400 mt-1">
                Detectada: {new Date(offer.detectedAt).toLocaleDateString('es-ES')}
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
