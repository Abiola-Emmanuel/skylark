export default function LogOutButton() {
  return (
    <form action="/api/auth/logout" method="post" className="px-side pb-[clamp(5rem,8vw,7.5rem)]">
      <button className="button cursor-pointer bg-brand px-7 py-4 text-white outline-brand hover:bg-brand-dark">
        Log out
      </button>
    </form>
  );
}
