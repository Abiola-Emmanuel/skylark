"use client";

import Field from "@/components/Field";
import { useLoad } from "@/lib/admin/api";
import { checkSettings, terms } from "@/lib/forms/admin";
import Button from "./Button";
import { FormDialog } from "./Dialog";
import { Waiting } from "./List";
import Notice, { useDone } from "./Notice";
import Title from "./Title";

export default function Settings({ title }) {
  const settings = useLoad("settings");
  const { open, setOpen, close, done, notice, setNotice } = useDone(settings.reload);
  const { data } = settings;

  return (
    <>
      <Title>{title}</Title>
      <p className="mt-3 text-ink-soft">
        The school year and term we are in now. Change them when a new term starts.
      </p>
      {!data && <Waiting from={settings} />}
      {data && (
        <div className="mt-8 max-w-120 rounded-panel border border-rule bg-tint p-6">
          <dl className="grid gap-4">
            <div>
              <dt className="text-ink-soft">School year</dt>
              <dd className="headline mt-1 text-4xl font-bold text-brand">{data.school_year}</dd>
            </div>
            <div>
              <dt className="text-ink-soft">Term</dt>
              <dd className="headline mt-1 text-4xl font-bold text-brand">{data.term}</dd>
            </div>
          </dl>
          <div className="mt-6">
            <Button look="main" onClick={() => setOpen(true)}>
              Change
            </Button>
          </div>
        </div>
      )}

      {open && (
        <FormDialog
          title="Change the school year and term"
          send={["patch", "settings"]}
          check={checkSettings}
          onClose={close}
          onDone={({ school_year, term }) => done(`Saved. It is now ${school_year}, term ${term}.`)}
        >
          {(errors) => (
            <>
              <Field
                label="School year"
                name="school_year"
                hint="Like 2026/2027"
                defaultValue={data.school_year}
                required
                autoComplete="off"
                error={errors.school_year}
              />
              <Field as="select" label="Term" name="term" defaultValue={data.term} required error={errors.term}>
                {terms.map((term) => (
                  <option key={term} value={term}>
                    Term {term}
                  </option>
                ))}
              </Field>
            </>
          )}
        </FormDialog>
      )}
      <Notice onClose={() => setNotice("")}>{notice}</Notice>
    </>
  );
}
