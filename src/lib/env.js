import "server-only";

export function requireEnv(name) {
  const value = process.env[name];
  if (!value) {
    const message = `${name} is missing. Add it to .env.local, and to the project settings on Vercel.`;
    console.error(message);
    throw new Error(message);
  }
  return value;
}
