import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm, Controller } from 'react-hook-form';
import { profileApi } from '../../services/api';
import { Card, CardContent, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import type { UserProfile, WorkMode, Seniority } from '../../types';
import { useEffect } from 'react';

const WORK_MODES: { value: WorkMode; label: string }[] = [
  { value: 'REMOTE', label: 'Remoto' },
  { value: 'HYBRID', label: 'Híbrido' },
  { value: 'ONSITE', label: 'Presencial' },
];

const SENIORITY_LEVELS: { value: Seniority; label: string }[] = [
  { value: 'TRAINEE', label: 'Trainee' },
  { value: 'JUNIOR', label: 'Junior' },
  { value: 'MID', label: 'Mid' },
  { value: 'SENIOR', label: 'Senior' },
  { value: 'LEAD', label: 'Lead' },
];

type ProfileForm = Partial<UserProfile> & {
  technologiesText: string;
  blockedKeywordsText: string;
  blockedCompaniesText: string;
};

export default function ProfilePage() {
  const queryClient = useQueryClient();

  const { data: profile, isLoading } = useQuery({
    queryKey: ['profile'],
    queryFn: profileApi.get,
  });

  const { register, handleSubmit, control, reset, formState: { errors, isSubmitting } } = useForm<ProfileForm>();

  useEffect(() => {
    if (profile) {
      reset({
        ...profile,
        technologiesText: profile.technologies?.join(', ') ?? '',
        blockedKeywordsText: profile.blockedKeywords?.join(', ') ?? '',
        blockedCompaniesText: profile.blockedCompanies?.join(', ') ?? '',
      });
    }
  }, [profile, reset]);

  const update = useMutation({
    mutationFn: (data: Partial<UserProfile>) => profileApi.update(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['profile'] }),
  });

  const onSubmit = async (data: ProfileForm) => {
    const payload: Partial<UserProfile> = {
      ...data,
      technologies: data.technologiesText?.split(',').map((t) => t.trim()).filter(Boolean) ?? [],
      blockedKeywords: data.blockedKeywordsText?.split(',').map((t) => t.trim()).filter(Boolean) ?? [],
      blockedCompanies: data.blockedCompaniesText?.split(',').map((t) => t.trim()).filter(Boolean) ?? [],
    };
    delete (payload as any).technologiesText;
    delete (payload as any).blockedKeywordsText;
    delete (payload as any).blockedCompaniesText;
    await update.mutateAsync(payload);
  };

  if (isLoading) {
    return (
      <div className="p-8 max-w-3xl mx-auto space-y-4">
        {[...Array(3)].map((_, i) => <div key={i} className="h-40 bg-gray-100 rounded-xl animate-pulse" />)}
      </div>
    );
  }

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Perfil profesional</h1>
        <p className="text-gray-500 mt-1">Configura tu perfil para recibir ofertas relevantes</p>
      </div>

      {update.isSuccess && (
        <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-700">
          Perfil actualizado correctamente
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <Card>
          <CardHeader><h2 className="font-semibold">Información básica</h2></CardHeader>
          <CardContent className="space-y-4">
            <Input label="Nombre" {...register('name')} />
            <div className="grid grid-cols-2 gap-4">
              <Input label="Ubicación" placeholder="Madrid, España" {...register('location')} />
              <Input label="País" placeholder="España" {...register('country')} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Biografía</label>
              <textarea
                {...register('bio')}
                rows={3}
                className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                placeholder="Breve descripción de tu perfil..."
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><h2 className="font-semibold">Preferencias laborales</h2></CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Modalidad deseada</label>
              <div className="flex gap-3 flex-wrap">
                <Controller
                  name="desiredModes"
                  control={control}
                  render={({ field }) => (
                    <>
                      {WORK_MODES.map(({ value, label }) => (
                        <label key={value} className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                            checked={field.value?.includes(value) ?? false}
                            onChange={(e) => {
                              const current = field.value ?? [];
                              field.onChange(
                                e.target.checked ? [...current, value] : current.filter((m) => m !== value)
                              );
                            }}
                          />
                          <span className="text-sm text-gray-700">{label}</span>
                        </label>
                      ))}
                    </>
                  )}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Nivel de seniority</label>
              <Controller
                name="seniority"
                control={control}
                render={({ field }) => (
                  <div className="flex gap-2 flex-wrap">
                    {SENIORITY_LEVELS.map(({ value, label }) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => field.onChange(value)}
                        className={`px-3 py-1.5 text-sm rounded-full border font-medium transition-colors ${
                          field.value === value
                            ? 'bg-indigo-600 text-white border-indigo-600'
                            : 'bg-white text-gray-600 border-gray-300 hover:border-indigo-300'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                )}
              />
            </div>

            <Input
              label="Salario mínimo deseado (€/año)"
              type="number"
              placeholder="30000"
              {...register('minSalary', { valueAsNumber: true })}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader><h2 className="font-semibold">Tecnologías y filtros</h2></CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tecnologías <span className="text-gray-400 font-normal">(separadas por comas)</span>
              </label>
              <textarea
                {...register('technologiesText')}
                rows={2}
                className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                placeholder="Java, Spring Boot, React, TypeScript, PostgreSQL"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Palabras bloqueadas <span className="text-gray-400 font-normal">(separadas por comas)</span>
              </label>
              <textarea
                {...register('blockedKeywordsText')}
                rows={2}
                className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                placeholder="senior, lead, architect, manager"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Empresas bloqueadas <span className="text-gray-400 font-normal">(separadas por comas)</span>
              </label>
              <textarea
                {...register('blockedCompaniesText')}
                rows={2}
                className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                placeholder="Empresa1, Empresa2"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><h2 className="font-semibold">Links profesionales</h2></CardHeader>
          <CardContent className="space-y-4">
            <Input label="LinkedIn" placeholder="https://linkedin.com/in/tu-perfil" {...register('linkedinUrl')} />
            <Input label="GitHub" placeholder="https://github.com/tu-usuario" {...register('githubUrl')} />
            <Input label="Portfolio" placeholder="https://tuportfolio.com" {...register('portfolioUrl')} />
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button type="submit" loading={isSubmitting} size="lg">
            Guardar cambios
          </Button>
        </div>
      </form>
    </div>
  );
}
