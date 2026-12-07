import rolesJson from "./roles.json";

export type FirstStep = { title: string; detail: string; time: string };

// Mirrors every field of an entry in roles.json, no more and no less.
export type Role = {
  id: string;
  name_ar: string;
  field: string;
  summary: string;
  core_skills: string[];
  fits_backgrounds: string[];
  signals: string[];
  first_steps: FirstStep[];
};

// Typed assignment: if roles.json drifts from Role, type-checking fails here.
export const ROLES: Role[] = rolesJson;

/** Returns a list of human-readable problems; empty means the data is valid. */
export function validateRoles(roles: Role[]): string[] {
  const problems: string[] = [];
  const seen = new Set<string>();
  const isBlank = (value: unknown) => typeof value !== "string" || value.trim() === "";

  roles.forEach((role, index) => {
    const label = `roles[${index}] (${role.id || "no id"})`;
    if (seen.has(role.id)) problems.push(`${label}: duplicate id "${role.id}"`);
    seen.add(role.id);

    for (const key of ["id", "name_ar", "field", "summary"] as const) {
      if (isBlank(role[key])) problems.push(`${label}: "${key}" is empty`);
    }
    for (const key of ["core_skills", "fits_backgrounds", "signals"] as const) {
      const list = role[key];
      if (!Array.isArray(list) || list.length === 0) problems.push(`${label}: "${key}" is empty`);
      else
        list.forEach((item, i) => {
          if (isBlank(item)) problems.push(`${label}: "${key}[${i}]" is empty`);
        });
    }
    if (!Array.isArray(role.first_steps) || role.first_steps.length === 0) {
      problems.push(`${label}: "first_steps" is empty`);
    } else {
      role.first_steps.forEach((step, i) => {
        for (const key of ["title", "detail", "time"] as const) {
          if (isBlank(step?.[key])) problems.push(`${label}: "first_steps[${i}].${key}" is empty`);
        }
      });
    }
  });
  return problems;
}

// Dev-only integrity check on load. Production builds strip this branch.
if (import.meta.env?.DEV) {
  const problems = validateRoles(ROLES);
  if (problems.length > 0)
    console.error(`[roles.json] ${problems.length} problem(s):\n- ${problems.join("\n- ")}`);
}
