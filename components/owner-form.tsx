"use client";

import {
  startTransition,
  useActionState,
  useEffect,
  useRef,
  type ReactNode,
} from "react";

export type FormState = { error?: string; notice?: string };
export type OwnerAction = (
  state: FormState,
  form: FormData,
) => Promise<FormState>;

export function OwnerForm({
  action,
  children,
  className = "",
  confirm,
  resetOnSuccess = false,
}: {
  action: OwnerAction;
  children: (pending: boolean) => ReactNode;
  className?: string;
  confirm?: string;
  resetOnSuccess?: boolean;
}) {
  const [state, dispatch, pending] = useActionState(action, {});
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (resetOnSuccess && state.notice && !state.error && !pending)
      formRef.current?.reset();
  }, [pending, resetOnSuccess, state]);

  return (
    <form
      ref={formRef}
      action={dispatch}
      aria-busy={pending}
      className={`owner-form ${className}`}
      onSubmit={(event) => {
        event.preventDefault();
        if (pending || (confirm && !window.confirm(confirm))) return;
        const form = event.currentTarget;
        const submitter = (event.nativeEvent as SubmitEvent).submitter;
        const data = new FormData(form, submitter);
        startTransition(() => dispatch(data));
      }}
    >
      {children(pending)}
      {state.error && (
        <p className="form-error" role="alert">
          {state.error}
        </p>
      )}
      {state.notice && (
        <p className="muted text-sm" role="status">
          {state.notice}
        </p>
      )}
    </form>
  );
}

export function SaveButton({
  pending,
  children = "I-save",
}: {
  pending: boolean;
  children?: ReactNode;
}) {
  return (
    <button type="submit" className="button button-primary" disabled={pending}>
      {pending ? "Sandali…" : children}
    </button>
  );
}
