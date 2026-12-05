import { Logo } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/layout/theme";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid flex-1 lg:grid-cols-[5fr_6fr]">
      <aside className="on-brand bg-brand flex flex-col justify-between gap-6 p-6 text-white lg:p-12">
        <Logo />
        <p className="hidden max-w-md text-5xl leading-[1.05] font-extrabold tracking-tight lg:block">
          Everything useful you learn should have a place.
        </p>
        <p className="hidden text-[#dfe3ff] lg:block">Snippets, bookmarks and notes in one private library.</p>
      </aside>
      <div className="flex flex-col p-6">
        <header className="self-end">
          <ThemeToggle />
        </header>
        <main className="m-auto w-full max-w-sm py-10">{children}</main>
      </div>
    </div>
  );
}
