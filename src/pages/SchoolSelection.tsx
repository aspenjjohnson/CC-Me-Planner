import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

interface Institution {
  id: number;
  name: string;
  short_name: string;
  slug: string;
  state_code: string;
}

interface SchoolSelectionProps {
  userId: number | null;
  onSelected: (institutionId: number) => void;
}

const SchoolSelection = ({
  userId,
  onSelected,
}: SchoolSelectionProps) => {
  const [institutions, setInstitutions] =
  useState<Institution[]>([]);

    const [selectedId, setSelectedId] =
    useState<number | null>(null);

    const [loading, setLoading] =
    useState(true);

    const [saving, setSaving] =
    useState(false);

    const [error, setError] =
    useState('');

    console.log({
    userId,
    selectedId,
    });

  useEffect(() => {
    const loadInstitutions = async () => {
      const { data, error: loadError } = await supabase
        .from('institutions')
        .select('id, name, short_name, slug, state_code')
        .eq('active', true)
        .order('name');

      if (loadError) {
        console.error('Unable to load institutions:', loadError);
        setError('We could not load the available colleges.');
        setLoading(false);
        return;
      }

      setInstitutions(data ?? []);
      setLoading(false);
    };

    loadInstitutions();
  }, []);

  const handleContinue = async () => {
    if (!userId || selectedId === null) {
      return;
    }

    setSaving(true);
    setError('');

    const { error: saveError } = await supabase
      .from('users')
      .update({
        institution_id: selectedId,
        updated_at: new Date().toISOString(),
      })
      .eq('id', userId);

    if (saveError) {
      console.error('Unable to save institution:', saveError);
      setError('Your college selection could not be saved.');
      setSaving(false);
      return;
    }

    onSelected(selectedId);
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-900">
        <p className="text-slate-200">
          Loading available colleges...
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-900 px-4 py-16 text-white">
      <div className="mx-auto max-w-3xl">
        <header className="mb-10 text-center">
          <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-primary">
            Welcome to CCMe Planner
          </p>

          <h1 className="text-4xl font-bold">
            Choose your college
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-slate-400">
            Your college determines which courses, degree requirements,
            and academic pathways appear in your planner.
          </p>
        </header>

        <section className="space-y-4">
          {institutions.map((institution) => {
            const selected = institution.id === selectedId;

            return (
              <button
                key={institution.id}
                type="button"
                onClick={() => setSelectedId(institution.id)}
                aria-pressed={selected}
                className={`w-full rounded-2xl border p-6 text-left transition ${
                  selected
                    ? 'border-primary bg-primary/10'
                    : 'border-slate-700 bg-slate-800 hover:border-slate-500'
                }`}
              >
                <div className="flex items-center gap-5">
                  <div
                    className="flex h-16 w-16 items-center justify-center rounded-xl bg-slate-950 font-bold text-primary"
                    aria-hidden="true"
                  >
                    {institution.short_name}
                  </div>

                  <div>
                    <h2 className="text-xl font-semibold">
                      {institution.name}
                    </h2>

                    <p className="mt-1 text-sm text-slate-400">
                      {institution.state_code}
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </section>

        {error && (
            <p
                role="alert"
                className="mt-5 rounded-xl border border-red-800 bg-red-950 p-4 text-red-200"
            >
                {error}
            </p>
            )}

            {userId === null && (
            <p
                role="alert"
                className="mt-5 rounded-xl border border-amber-700 bg-amber-950 p-4 text-amber-200"
            >
                Your account record could not be loaded. Please refresh
                the page or sign in again.
            </p>
            )}

            <button
            type="button"
            onClick={handleContinue}
            disabled={
                selectedId === null ||
                saving ||
                userId === null
            }
            className="mt-8 w-full rounded-xl bg-primary px-6 py-3 font-semibold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
            >
            {saving
                ? 'Saving your college...'
                : 'Continue to your planner'}
            </button>
      </div>
    </main>
  );
};

export default SchoolSelection;