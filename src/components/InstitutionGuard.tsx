import { useEffect, useState } from 'react';
import { useUser } from '@clerk/clerk-react';
import {
  Navigate,
  Outlet,
} from 'react-router-dom';
import { supabase } from '../lib/supabase';

export default function InstitutionGuard() {
  const { user, isLoaded } = useUser();

  const [institutionId, setInstitutionId] =
    useState<number | null | undefined>(undefined);

  useEffect(() => {
    async function loadInstitution() {
      if (!user) {
        return;
      }

      const { data, error } = await supabase
        .from('users')
        .select('institution_id')
        .eq('clerk_id', user.id)
        .maybeSingle();

      if (error || !data) {
        setInstitutionId(null);
        return;
      }

      setInstitutionId(data.institution_id);
    }

    if (isLoaded) {
      loadInstitution();
    }
  }, [isLoaded, user]);

  if (!isLoaded || institutionId === undefined) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background-dark">
        <p className="text-white">
          Preparing your planner...
        </p>
      </main>
    );
  }

  if (!user) {
    return (
      <Navigate
        to="/sign-in"
        replace
      />
    );
  }

  if (institutionId === null) {
    return (
      <Navigate
        to="/onboarding/school"
        replace
      />
    );
  }

  return <Outlet />;
}