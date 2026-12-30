"use client";

import { useState } from "react";
import Field from "@/components/Field";
import { useSave } from "@/lib/admin/api";
import { checkPerson, roles } from "@/lib/forms/admin";
import Button from "./Button";
import Dialog, { closeDialog } from "./Dialog";
import Problem from "./Problem";

export const roleNames = { student: "Student", teacher: "Teacher", admin: "Admin" };

// Approves a waiting person, or edits one who has a role.
export default function PersonForm({ person, isMe, classes, onSaved, onClose }) {
  const [values, setValues] = useState({
    full_name: person.full_name,
    role: person.role ?? "",
    class_id: person.class_id ?? "",
  });
  const [wrong, setWrong] = useState({});
  const [askAdmin, setAskAdmin] = useState(false);
  const { save, saving, message, errors } = useSave();

  const input = { ...values, was: person.role };
  const shown = { ...errors, ...wrong };
  const change = (event) => setValues({ ...values, [event.target.name]: event.target.value });

  async function send() {
    const answer = await save("patch", `people/${person.id}`, input);
    if (answer) onSaved(answer, checkPerson(input).values);
    // Back to the fields, where the problem is shown.
    else setAskAdmin(false);
  }

  function submit(event) {
    event.preventDefault();
    const found = checkPerson(input).errors;
    setWrong(found);
    if (Object.keys(found).length) {
      event.currentTarget.elements[Object.keys(found)[0]]?.focus?.();
      return;
    }
    if (values.role === "admin" && person.role !== "admin") setAskAdmin(true);
    else send();
  }

  if (askAdmin)
    return (
      <Dialog key="ask" title={`Make ${values.full_name} an admin?`} onClose={onClose}>
        <p className="mt-3">
          An admin can read every request and message, approve and delete people, and make other
          admins. Only do this for school staff you trust.
        </p>
        <p className="mt-3 font-semibold wrap-anywhere">{person.email}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button autoFocus onClick={() => setAskAdmin(false)}>
            Go back
          </Button>
          <Button look="main" busy={saving} onClick={send}>
            Yes, make admin
          </Button>
        </div>
      </Dialog>
    );

  return (
    <Dialog
      key="form"
      title={person.role ? "Edit person" : "Approve account"}
      onClose={onClose}
    >
      <p className="mt-2 text-ink-soft wrap-anywhere">{person.email}</p>
      <form noValidate onSubmit={submit} className="mt-6 grid gap-6">
        <Field
          label="Full name"
          name="full_name"
          value={values.full_name}
          onChange={change}
          required
          autoComplete="off"
          error={shown.full_name}
        />
        {isMe ? (
          <p>You are an admin. You cannot change your own role.</p>
        ) : (
          <fieldset aria-describedby={shown.role ? "role-error" : undefined}>
            <legend className="font-semibold">Role</legend>
            <div className="mt-2 flex flex-wrap gap-x-6 gap-y-2">
              {roles.map((role) => (
                <label key={role} className="flex cursor-pointer items-center gap-2 py-1.5">
                  <input
                    type="radio"
                    name="role"
                    value={role}
                    checked={values.role === role}
                    onChange={change}
                    className="size-5 accent-brand"
                  />
                  {roleNames[role]}
                </label>
              ))}
            </div>
            {shown.role && (
              <p id="role-error" role="alert" className="mt-2 font-medium text-alert">
                {shown.role}
              </p>
            )}
          </fieldset>
        )}
        {values.role === "student" && (
          <Field
            as="select"
            label="Class"
            name="class_id"
            value={values.class_id}
            onChange={change}
            required
            error={shown.class_id}
          >
            <option value="">Choose a class</option>
            {classes.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </Field>
        )}
        <Problem>{message}</Problem>
        <div className="flex flex-wrap gap-3">
          <Button onClick={closeDialog}>Cancel</Button>
          <Button type="submit" look="main" busy={saving}>
            {person.role ? "Save" : "Approve"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
