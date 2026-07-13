import { useEffect, useState } from 'react';
import {
  BrowserRouter as Router,
  Navigate,
  Route,
  Routes,
} from 'react-router-dom';
import {
  SignedIn,
  SignedOut,
  useAuth,
  useUser,
} from '@clerk/clerk-react';

import Plan from './pages/Plan';
import Explore from './pages/Explore';
import Settings from './pages/Settings';
import SignIn from './pages/SignIn';
import SignUp from './pages/SignUp';
import SchoolSelection from './pages/SchoolSelection';

import Navigation from './components/Navigation';

import type {
  CourseData,
  DisplayCourse,
  SemestersData,
} from './types/database';
import type {
  Database,
  Json,
} from './types/supabase';

import {
  addCourseToSemesterPlan,
  createSemesterPlan,
  getOrCreateUser,
  getUserPreferences,
  getUserSemesterPlans,
  initializeUserSemesterPlans,
  parseSemesterId,
  supabase,
  setSupabaseTokenGetter,
} from './lib/supabase';

interface SemesterIds {
  [key: string]: {
    planId: number;
    termId: number;
  };
}

interface UserPreferences {
  ui?: {
    grid?: boolean;
    compact?: boolean;
  };
  selectedDegree?: string;
}

interface CourseIds {
  [key: string]: number;
}

type CourseOffering =
  Database['public']['Tables']['course_offerings']['Row'] & {
    terms: Database['public']['Tables']['terms']['Row'];
  };

type SemesterPlanCourse =
  Database['public']['Tables']['semester_plan_courses']['Row'] & {
    courses: Database['public']['Tables']['courses']['Row'] & {
      course_offerings?: CourseOffering[];
    };
  };

type SemesterPlan =
  Database['public']['Tables']['semester_plans']['Row'] & {
    terms: Database['public']['Tables']['terms']['Row'];
    semester_plan_courses: SemesterPlanCourse[];
  };

interface PrereqData {
  courseId: number;
  prereqLogic: Json | null;
}

interface PrereqRow {
  course_id: number;
  prereq_logic: Json | null;
}

const DEFAULT_PREFERENCES: UserPreferences = {
  ui: {
    grid: false,
    compact: false,
  },
};

const parseUserPreferences = (
  value: Json | null,
): UserPreferences => {
  if (
    typeof value !== 'object' ||
    value === null ||
    Array.isArray(value)
  ) {
    return DEFAULT_PREFERENCES;
  }

  const uiValue = value.ui;

  const ui =
    typeof uiValue === 'object' &&
    uiValue !== null &&
    !Array.isArray(uiValue)
      ? {
          grid:
            typeof uiValue.grid === 'boolean'
              ? uiValue.grid
              : false,
          compact:
            typeof uiValue.compact === 'boolean'
              ? uiValue.compact
              : false,
        }
      : DEFAULT_PREFERENCES.ui;

  const selectedDegree =
    typeof value.selectedDegree === 'string'
      ? value.selectedDegree
      : undefined;

  return {
    ui,
    selectedDegree,
  };
};

const SEASON_NAMES: Record<
  Database['public']['Tables']['terms']['Row']['season'],
  string
> = {
  fa: 'Fall',
  sp: 'Spring',
  su: 'Summer',
  wi: 'Winter',
};

const App = () => {
  const { user, isLoaded: isClerkLoaded } = useUser();
  const { getToken, isLoaded: isAuthLoaded } = useAuth();

  const [supabaseAuthReady, setSupabaseAuthReady] =
    useState(false);

  const [semestersData, setSemestersData] =
    useState<SemestersData>({});

  const [loading, setLoading] = useState(true);
  const [loadingSemesters, setLoadingSemesters] =
    useState(true);

  const [userId, setUserId] =
    useState<number | null>(null);

  const [institutionId, setInstitutionId] =
    useState<number | null | undefined>(undefined);

  // Separate from institutionId === null (which means "signed in,
  // no school chosen yet"). This tracks a genuine failure in
  // getOrCreateUser so it isn't silently treated the same as
  // "needs to pick a school."
  const [initError, setInitError] = useState<string | null>(null);

  const [semesterIds, setSemesterIds] =
    useState<SemesterIds>({});

  const [courseIds, setCourseIds] =
    useState<CourseIds>({});

  const [coursePrereqs, setCoursePrereqs] =
    useState<PrereqData[]>([]);

  const [userPreferences, setUserPreferences] =
    useState<UserPreferences | undefined>(undefined);

  const handleInstitutionSelected = (
    selectedInstitutionId: number,
  ) => {
    setLoadingSemesters(true);
    setInstitutionId(selectedInstitutionId);
  };

  // --- Wire up the Clerk -> Supabase token bridge. ---
  // This MUST be its own top-level effect. It was previously
  // declared with useEffect(...) *inside* the async initializeUser
  // function inside another useEffect below -- that's a Rules of
  // Hooks violation: hooks can only be called synchronously in the
  // component body, not inside a callback or after an await. Nesting
  // it there meant it wasn't reliably registered, and
  // setSupabaseTokenGetter could end up never actually wired to the
  // real getToken(), leaving every authenticated Supabase call
  // unauthenticated.
  useEffect(() => {
    if (!isAuthLoaded) {
      return;
    }

    setSupabaseTokenGetter(async () => getToken());
    setSupabaseAuthReady(true);
  }, [getToken, isAuthLoaded]);

  // --- Resolve (or create) the Supabase user row for the signed-in Clerk user. ---
  useEffect(() => {
    let cancelled = false;

    const initializeUser = async () => {
      if (!isClerkLoaded || !supabaseAuthReady) {
        return;
      }

      if (!user) {
        if (!cancelled) {
          setUserId(null);
          setInstitutionId(undefined);
          setInitError(null);
          setSemestersData({});
          setSemesterIds({});
          setCourseIds({});
          setCoursePrereqs([]);
          setUserPreferences(undefined);
          setLoading(false);
          setLoadingSemesters(false);
        }
        return;
      }

      setLoading(true);

      try {
        const dbUser = await getOrCreateUser(user);

        if (!dbUser) {
          throw new Error('Failed to get or create user.');
        }

        if (cancelled) {
          return;
        }

        setInitError(null);
        setUserId(dbUser.id);
        setInstitutionId(dbUser.institution_id ?? null);
      } catch (error: unknown) {
        console.error('Error initializing user:', error);

        if (!cancelled) {
          setUserId(null);
          // Don't set institutionId here -- leaving it undefined
          // keeps the loading/error state distinct from "needs to
          // pick a school" (institutionId === null).
          setInitError(
            'We could not load your account. Please refresh the page or sign in again.',
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void initializeUser();

    return () => {
      cancelled = true;
    };
  }, [isClerkLoaded, supabaseAuthReady, user]);

  useEffect(() => {
    let cancelled = false;

    const loadPlannerData = async () => {
      if (
        !user ||
        userId === null ||
        institutionId === null ||
        institutionId === undefined
      ) {
        setLoadingSemesters(false);
        return;
      }

      setLoadingSemesters(true);

      try {
        const preferences = await getUserPreferences(userId);

        if (cancelled) {
          return;
        }

        setUserPreferences(parseUserPreferences(preferences));

        await initializeUserSemesterPlans(userId);

        const semesterPlans = await getUserSemesterPlans(userId);

        if (cancelled) {
          return;
        }

        const newSemesterIds: SemesterIds = {};
        const newCourseIds: CourseIds = {};
        const formattedSemesters: SemestersData = {};

        semesterPlans.forEach((plan: SemesterPlan) => {
          const termInfo = plan.terms;
          const key = `${termInfo.season.toUpperCase()}${termInfo.year}`;

          newSemesterIds[key] = {
            planId: plan.id,
            termId: plan.term_id,
          };

          formattedSemesters[key] = {
            id: key,
            name: `${SEASON_NAMES[termInfo.season]} ${termInfo.year}`,
            completed: plan.complete ?? false,
            coursecards: plan.semester_plan_courses.map(
              (planCourse: SemesterPlanCourse) => {
                const course = planCourse.courses;

                const courseDisplayId = `${course.subject}${course.number}_${planCourse.id}`;

                newCourseIds[courseDisplayId] = course.id;

                return {
                  id: courseDisplayId,
                  subject: course.subject,
                  number: course.number,
                  name: course.title ?? '',
                  description: course.description ?? '',
                  creditHours: course.credit_hours ?? '',
                  degreeAttributes: course.degree_attributes ?? '',
                  terms:
                    course.course_offerings?.map(
                      (offering) =>
                        `${SEASON_NAMES[offering.terms.season]} ${offering.terms.year}`,
                    ) ?? [],
                  yearTerms:
                    course.course_offerings?.map(
                      (offering) =>
                        `${offering.terms.year}-${offering.terms.season}`,
                    ) ?? [],
                  years:
                    course.course_offerings?.map((offering) =>
                      offering.terms.year.toString(),
                    ) ?? [],
                };
              },
            ),
          };
        });

        setSemesterIds(newSemesterIds);
        setCourseIds(newCourseIds);
        setSemestersData(formattedSemesters);
      } catch (error: unknown) {
        console.error('Error loading planner data:', error);
      } finally {
        if (!cancelled) {
          setLoadingSemesters(false);
        }
      }
    };

    void loadPlannerData();

    return () => {
      cancelled = true;
    };
  }, [institutionId, user, userId]);

  useEffect(() => {
    let cancelled = false;

    const fetchPrereqs = async () => {
      if (
        !user ||
        institutionId === null ||
        institutionId === undefined
      ) {
        return;
      }

      const courseIdList = Object.values(courseIds);

      if (courseIdList.length === 0) {
        setCoursePrereqs([]);
        return;
      }

      try {
        const { data: prereqData, error } = await supabase
          .from('course_prereqs')
          .select('course_id, prereq_logic')
          .in('course_id', courseIdList);

        if (error) {
          throw error;
        }

        if (cancelled) {
          return;
        }

        setCoursePrereqs(
          (prereqData as PrereqRow[]).map((row) => ({
            courseId: row.course_id,
            prereqLogic: row.prereq_logic,
          })),
        );
      } catch (error: unknown) {
        console.error('Error fetching prerequisites:', error);
      }
    };

    void fetchPrereqs();

    return () => {
      cancelled = true;
    };
  }, [courseIds, institutionId, user]);

  const handleAddToSemester = async (
    course: CourseData,
    semesterId: string,
  ) => {
    if (!user || institutionId == null) {
      return;
    }

    const newCourseId = `${course.subject}${course.number}_${Date.now()}`;

    setCourseIds((previous) => ({
      ...previous,
      [newCourseId]: course.id,
    }));

    setSemestersData((previous) => {
      const semester = previous[semesterId];

      if (!semester) {
        console.error(`Semester ${semesterId} was not found.`);
        return previous;
      }

      const newCourse: DisplayCourse = {
        id: newCourseId,
        subject: course.subject ?? '',
        number: course.number ?? '',
        name: course.title ?? '',
        description: course.description ?? '',
        creditHours: course.credit_hours ?? '',
        degreeAttributes: course.degree_attributes ?? '',
        terms:
          course.course_offerings?.map(
            (offering) =>
              `${SEASON_NAMES[offering.terms.season]} ${offering.terms.year}`,
          ) ?? [],
        yearTerms:
          course.course_offerings?.map(
            (offering) => `${offering.terms.year}-${offering.terms.season}`,
          ) ?? [],
        years:
          course.course_offerings?.map((offering) =>
            offering.terms.year.toString(),
          ) ?? [],
      };

      return {
        ...previous,
        [semesterId]: {
          ...semester,
          coursecards: [...semester.coursecards, newCourse],
        },
      };
    });

    try {
      const dbUser = await getOrCreateUser(user);

      if (!dbUser) {
        throw new Error('Unable to find the signed-in user.');
      }

      const semesterInfo = parseSemesterId(semesterId);

      if (!semesterInfo) {
        throw new Error(`Invalid semester ID: ${semesterId}`);
      }

      const existingSemesterPlan = (
        await getUserSemesterPlans(dbUser.id)
      ).find((plan) => {
        const termInfo = plan.terms;
        const key = `${termInfo.season.toUpperCase()}${termInfo.year}`;

        return key === semesterId;
      });

      const semesterPlan =
        existingSemesterPlan ??
        (await createSemesterPlan(
          dbUser.id,
          semesterInfo.year,
          semesterInfo.season,
        ));

      if (!semesterPlan) {
        throw new Error('Failed to create the semester plan.');
      }

      await addCourseToSemesterPlan(semesterPlan.id, course.id);
    } catch (error: unknown) {
      console.error('Error adding course to semester:', error);
    }
  };

  if (
    !isClerkLoaded ||
    !isAuthLoaded ||
    !supabaseAuthReady ||
    loading
  ) {
    return (
      <main
        className="flex min-h-screen items-center justify-center bg-background-light dark:bg-background-dark"
        aria-live="polite"
      >
        <p className="text-slate-700 dark:text-slate-200">
          Loading your academic plan...
        </p>
      </main>
    );
  }

  if (initError) {
    return (
      <main
        className="flex min-h-screen items-center justify-center bg-background-light px-4 dark:bg-background-dark"
        aria-live="polite"
      >
        <div className="max-w-md rounded-xl border border-red-800 bg-red-950 p-6 text-center text-red-200">
          <p>{initError}</p>
        </div>
      </main>
    );
  }

  return (
    <Router>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <SignedIn>
          {institutionId == null ? (
            <Routes>
              <Route
                path="/onboarding/school"
                element={
                  <SchoolSelection
                    userId={userId}
                    onSelected={handleInstitutionSelected}
                  />
                }
              />

              <Route
                path="*"
                element={<Navigate to="/onboarding/school" replace />}
              />
            </Routes>
          ) : (
            <>
              <Navigation />

              <main className="container mx-auto px-4 py-8 pt-20">
                <Routes>
                  <Route
                    path="/"
                    element={
                      <Plan
                        semestersData={semestersData}
                        setSemestersData={setSemestersData}
                        userId={userId}
                        semesterIds={semesterIds}
                        courseIds={courseIds}
                        setCourseIds={setCourseIds}
                        onAddToSemester={handleAddToSemester}
                        isLoading={loadingSemesters}
                        coursePrereqs={coursePrereqs}
                        initialPreferences={userPreferences}
                      />
                    }
                  />

                  <Route
                    path="/explore"
                    element={
                      <Explore
                        semesters={Object.values(semestersData).map(
                          ({ id, name }) => ({ id, name }),
                        )}
                        onAddToSemester={handleAddToSemester}
                      />
                    }
                  />

                  <Route
                    path="/settings"
                    element={
                      <Settings
                        semestersData={semestersData}
                        setSemestersData={setSemestersData}
                        userPreferences={userPreferences}
                      />
                    }
                  />

                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </main>
            </>
          )}
        </SignedIn>

        <SignedOut>
          <Routes>
            <Route path="/" element={<SignIn />} />
            <Route path="/sign-in" element={<SignIn />} />
            <Route path="/sign-up" element={<SignUp />} />
            <Route
              path="*"
              element={<Navigate to="/sign-in" replace />}
            />
          </Routes>
        </SignedOut>
      </div>
    </Router>
  );
};

export default App;