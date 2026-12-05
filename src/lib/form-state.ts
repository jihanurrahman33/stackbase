export type FormState = {
  ok?: boolean;
  message?: string;
  fields?: Record<string, string>;
  values?: Record<string, string>;
};

export type FormAction = (state: FormState, form: FormData) => Promise<FormState>;
