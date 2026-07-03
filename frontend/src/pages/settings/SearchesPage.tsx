import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Plus, Trash2, ToggleLeft, ToggleRight } from 'lucide-react';
import { searchPrefsApi, sourcesApi } from '../../services/api';
import { Card, CardContent, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import type { SearchPreference } from '../../types';

export default function SearchesPage() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [keywords, setKeywords] = useState('');
  const [location, setLocation] = useState('');

  const { data: searches = [], isLoading } = useQuery<SearchPreference[]>({
    queryKey: ['search-preferences'],
    queryFn: searchPrefsApi.list,
  });

  const { data: sources = [] } = useQuery({
    queryKey: ['job-sources'],
    queryFn: sourcesApi.list,
  });

  const create = useMutation({
    mutationFn: () => searchPrefsApi.create({
      name,
      keywords: keywords.split(',').map((k) => k.trim()).filter(Boolean),
      location: location || undefined,
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['search-preferences'] });
      setShowForm(false);
      setName(''); setKeywords(''); setLocation('');
    },
  });

  const toggle = useMutation({
    mutationFn: (id: string) => searchPrefsApi.toggle(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['search-preferences'] }),
  });

  const remove = useMutation({
    mutationFn: (id: string) => searchPrefsApi.remove(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['search-preferences'] }),
  });

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Búsquedas</h1>
          <p className="text-gray-500 mt-1">Configura tus búsquedas automáticas</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="w-4 h-4 mr-1" /> Nueva búsqueda
        </Button>
      </div>

      {showForm && (
        <Card className="mb-6">
          <CardHeader><h2 className="font-semibold">Nueva búsqueda</h2></CardHeader>
          <CardContent className="space-y-4">
            <Input
              label="Nombre de la búsqueda"
              placeholder="Backend Java Junior"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Palabras clave <span className="text-gray-400">(separadas por comas)</span>
              </label>
              <input
                type="text"
                value={keywords}
                onChange={(e) => setKeywords(e.target.value)}
                placeholder="Java, Spring Boot, API REST"
                className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <Input
              label="Ubicación (opcional)"
              placeholder="Madrid, España"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
            <div className="flex gap-2 justify-end">
              <Button variant="secondary" onClick={() => setShowForm(false)}>Cancelar</Button>
              <Button
                onClick={() => create.mutate()}
                loading={create.isPending}
                disabled={!name || !keywords}
              >
                Crear búsqueda
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {isLoading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => <div key={i} className="h-24 bg-gray-100 rounded-xl animate-pulse" />)}
        </div>
      ) : searches.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-gray-400">
            No hay búsquedas configuradas. Crea la primera.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {searches.map((s) => (
            <Card key={s.id}>
              <CardContent className="py-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-medium text-gray-900">{s.name}</p>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${s.active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                        {s.active ? 'Activa' : 'Inactiva'}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500">
                      Keywords: <span className="text-gray-700">{s.keywords.join(', ')}</span>
                    </p>
                    {s.location && <p className="text-xs text-gray-400 mt-0.5">📍 {s.location}</p>}
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button
                      onClick={() => toggle.mutate(s.id)}
                      className="text-gray-400 hover:text-indigo-600 transition-colors"
                    >
                      {s.active ? <ToggleRight className="w-6 h-6 text-indigo-600" /> : <ToggleLeft className="w-6 h-6" />}
                    </button>
                    <button
                      onClick={() => remove.mutate(s.id)}
                      className="text-gray-400 hover:text-red-500 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
