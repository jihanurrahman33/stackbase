import { Logo } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/layout/theme";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="ruled flex flex-1 flex-col">
      <header className="flex items-center justify-between p-5">
        <Logo />
        <ThemeToggle />
      </header>
      <main className="border-line bg-surface m-auto w-[min(25rem,92vw)] rounded-lg border p-7 shadow-[6px_6px_0_var(--line)]">
        {children}
      </main>
      <div className="h-16" />
    </div>
  );
}
