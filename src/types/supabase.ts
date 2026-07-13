export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      institutions: {
        Row: {
          id: number;
          name: string;
          short_name: string;
          slug: string;
          state_code: string;
          website_url: string | null;
          logo_url: string | null;
          active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: number;
          name: string;
          short_name: string;
          slug: string;
          state_code: string;
          website_url?: string | null;
          logo_url?: string | null;
          active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: number;
          name?: string;
          short_name?: string;
          slug?: string;
          state_code?: string;
          website_url?: string | null;
          logo_url?: string | null;
          active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      subjects: {
        Row: {
          id: number
          subject: string | null
        }
        Insert: {
          id?: number
          subject?: string | null
        }
        Update: {
          id?: number
          subject?: string | null
        }
        Relationships: [];
      }
      users: {
        Row: {
          institution_id: number | null;
          id: number
          clerk_id: string
          email: string
          first_name: string
          last_name: string
          created_at: string
          updated_at: string
          preferences: Json | null
        }
        Insert: {
          institution_id?: number | null;
          id?: number
          clerk_id: string
          email: string
          first_name: string
          last_name: string
          created_at?: string
          updated_at?: string
          preferences?: Json | null
        }
        Update: {
          institution_id?: number | null;
          id?: number
          clerk_id?: string
          email?: string
          first_name?: string
          last_name?: string
          created_at?: string
          updated_at?: string
          preferences?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: 'users_institution_id_fkey';
            columns: ['institution_id'];
            isOneToOne: false;
            referencedRelation: 'institutions';
            referencedColumns: ['id'];
          },
        ];
      }
      semester_plans: {
        Row: {
          id: number
          user_id: number
          term_id: number
          plan_name: string
          created_at: string
          updated_at: string
          complete: boolean
        }
        Insert: {
          id?: number
          user_id: number
          term_id: number
          plan_name?: string
          created_at?: string
          updated_at?: string
          complete?: boolean
        }
        Update: {
          id?: number
          user_id?: number
          term_id?: number
          plan_name?: string
          created_at?: string
          updated_at?: string
          complete?: boolean
        }
        Relationships: [
          {
            foreignKeyName: 'semester_plans_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'semester_plans_term_id_fkey';
            columns: ['term_id'];
            isOneToOne: false;
            referencedRelation: 'terms';
            referencedColumns: ['id'];
          },
        ];
      }
      semester_plan_courses: {
        Row: {
          id: number
          semester_plan_id: number
          course_id: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: number
          semester_plan_id: number
          course_id: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: number
          semester_plan_id?: number
          course_id?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'semester_plan_courses_semester_plan_id_fkey';
            columns: ['semester_plan_id'];
            isOneToOne: false;
            referencedRelation: 'semester_plans';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'semester_plan_courses_course_id_fkey';
            columns: ['course_id'];
            isOneToOne: false;
            referencedRelation: 'courses';
            referencedColumns: ['id'];
          },
        ];
      }
      courses: {
        Row: {
          id: number
          subject: string
          number: string
          title: string | null
          credit_hours: string | null
          description: string | null
          degree_attributes: string | null
          section_info: string | null
        }
        Insert: {
          id?: number
          subject: string
          number: string
          title?: string | null
          credit_hours?: string | null
          description?: string | null
          degree_attributes?: string | null
          section_info?: string | null
        }
        Update: {
          id?: number
          subject?: string
          number?: string
          title?: string | null
          credit_hours?: string | null
          description?: string | null
          degree_attributes?: string | null
          section_info?: string | null
        }
        Relationships: [];
      }
      terms: {
        Row: {
          id: number
          year: number
          season: 'fa' | 'sp' | 'su' | 'wi'
          combined: string
        }
        Insert: {
          id?: number
          year: number
          season: 'fa' | 'sp' | 'su' | 'wi'
          combined: string
        }
        Update: {
          id?: number
          year?: number
          season?: 'fa' | 'sp' | 'su' | 'wi'
          combined?: string
        }
        Relationships: [];
      }
      course_prereqs: {
        Row: {
          id: number
          course_id: number
          prereq_count: number | null
          prereq_logic: Json | null
        }
        Insert: {
          id?: number
          course_id: number
          prereq_count?: number | null
          prereq_logic?: Json | null
        }
        Update: {
          id?: number
          course_id?: number
          prereq_count?: number | null
          prereq_logic?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: 'course_prereqs_course_id_fkey';
            columns: ['course_id'];
            isOneToOne: false;
            referencedRelation: 'courses';
            referencedColumns: ['id'];
          },
        ];
      }
      course_offerings: {
        Row: {
          id: number
          course_id: number
          term_id: number
        }
        Insert: {
          id?: number
          course_id: number
          term_id: number
        }
        Update: {
          id?: number
          course_id?: number
          term_id?: number
        }
        Relationships: [
          {
            foreignKeyName: 'course_offerings_course_id_fkey';
            columns: ['course_id'];
            isOneToOne: false;
            referencedRelation: 'courses';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'course_offerings_term_id_fkey';
            columns: ['term_id'];
            isOneToOne: false;
            referencedRelation: 'terms';
            referencedColumns: ['id'];
          },
        ];
      }
      course_gpas: {
        Row: {
          id: number
          course_id: number
          term_id: number
          sched_type: string | null
          section_number: string | null
          a_plus: number | null
          a: number | null
          a_minus: number | null
          b_plus: number | null
          b: number | null
          b_minus: number | null
          c_plus: number | null
          c: number | null
          c_minus: number | null
          d_plus: number | null
          d: number | null
          d_minus: number | null
          f: number | null
          w: number | null
          primary_instructor: string | null
        }
        Insert: {
          id?: number
          course_id: number
          term_id: number
          sched_type?: string | null
          section_number?: string | null
          a_plus?: number | null
          a?: number | null
          a_minus?: number | null
          b_plus?: number | null
          b?: number | null
          b_minus?: number | null
          c_plus?: number | null
          c?: number | null
          c_minus?: number | null
          d_plus?: number | null
          d?: number | null
          d_minus?: number | null
          f?: number | null
          w?: number | null
          primary_instructor?: string | null
        }
        Update: {
          id?: number
          course_id?: number
          term_id?: number
          sched_type?: string | null
          section_number?: string | null
          a_plus?: number | null
          a?: number | null
          a_minus?: number | null
          b_plus?: number | null
          b?: number | null
          b_minus?: number | null
          c_plus?: number | null
          c?: number | null
          c_minus?: number | null
          d_plus?: number | null
          d?: number | null
          d_minus?: number | null
          f?: number | null
          w?: number | null
          primary_instructor?: string | null
        }
        Relationships: [
          {
            foreignKeyName: 'course_gpas_course_id_fkey';
            columns: ['course_id'];
            isOneToOne: false;
            referencedRelation: 'courses';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'course_gpas_term_id_fkey';
            columns: ['term_id'];
            isOneToOne: false;
            referencedRelation: 'terms';
            referencedColumns: ['id'];
          },
        ];
      }
      course_geneds: {
        Row: {
          id: number
          course_id: number
          acp: boolean
          cs: 'False' | 'US' | 'NW' | 'WCC' | null
          hum: 'False' | 'LA' | 'HP' | null
          nat: 'False' | 'PS' | 'LS' | null
          qr: 'False' | 'QR1' | 'QR2' | null
          sbs: 'False' | 'SS' | 'BSC' | null
        }
        Insert: {
          id?: number
          course_id: number
          acp?: boolean
          cs?: 'False' | 'US' | 'NW' | 'WCC' | null
          hum?: 'False' | 'LA' | 'HP' | null
          nat?: 'False' | 'PS' | 'LS' | null
          qr?: 'False' | 'QR1' | 'QR2' | null
          sbs?: 'False' | 'SS' | 'BSC' | null
        }
        Update: {
          id?: number
          course_id?: number
          acp?: boolean
          cs?: 'False' | 'US' | 'NW' | 'WCC' | null
          hum?: 'False' | 'LA' | 'HP' | null
          nat?: 'False' | 'PS' | 'LS' | null
          qr?: 'False' | 'QR1' | 'QR2' | null
          sbs?: 'False' | 'SS' | 'BSC' | null
        }
        Relationships: [
          {
            foreignKeyName: 'course_geneds_course_id_fkey';
            columns: ['course_id'];
            isOneToOne: false;
            referencedRelation: 'courses';
            referencedColumns: ['id'];
          },
        ];
      }
      degree_courses: {
        // TODO(schema-drift): src/lib/supabase.ts inserts/queries this
        // table using clerk_id, degree, course_title -- fields that
        // don't exist below. This Row/Insert/Update reflects what was
        // in the original handwritten type file (user_id, title), not
        // necessarily the real table. Go to Supabase Table Editor ->
        // degree_courses and confirm the ACTUAL column names, then fix
        // whichever side (this file, or the live table via migration)
        // is wrong so they match. Until then, src/lib/supabase.ts casts
        // its degree_courses calls through `as any` so the mismatch
        // doesn't block the build -- that is a marker, not a fix.
        Row: {
          id: number
          user_id: string
          course_id: number
          requirement: number
          title: string
        }
        Insert: {
          id?: number
          user_id: string
          course_id: number
          requirement: number
          title: string
        }
        Update: {
          id?: number
          user_id?: string
          course_id?: number
          requirement?: number
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: 'degree_courses_course_id_fkey';
            columns: ['course_id'];
            isOneToOne: false;
            referencedRelation: 'courses';
            referencedColumns: ['id'];
          },
        ];
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
  search_courses: {
    Args: {
      search_query: string;
      subject_filter: string | null;
      p_limit: number;
      p_offset: number;
    };
    Returns: {
      id: number;
      subject: string;
      number: string;
      title: string | null;
      credit_hours: string | null;
      description: string | null;
      degree_attributes: string | null;
      section_info: string | null;
      search_rank: number;
      total_count: number;
    }[];
  };
}
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

export interface Term {
  id: number;
  year: number;
  season: string;
  combined: string;
}