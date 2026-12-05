import { GitFork } from "lucide-react";
import Link from "next/link";
import { buttonClass } from "@/components/ui/button";
import { SubmitButton } from "@/components/ui/submit-button";
import { BySession } from "@/features/auth/by-session";
import { getOptionalUser } from "@/lib/api/queries";

type Props = {
  author: string;
  /** Where the owner finds their own copy. */
  ownHref: string;
  action: () => Promise<void>;
  label: string;
};

async function MemberAction({ author, ownHref, action, label }: Props) {
  const user = await getOptionalUser();
  if (user?.username === author) {
    return (
      <Link href={ownHref} className={buttonClass({ variant: "secondary" })}>
        Open in your library
      </Link>
    );
  }
  return (
    <form action={action}>
      <SubmitButton>
        <GitFork className="size-4" aria-hidden /> {label}
      </SubmitButton>
    </form>
  );
}

/** The call to action on anything public: fork it, open your own, or sign in. */
export function ForkAction(props: Props) {
  return (
    <BySession
      fallback={<span aria-hidden className="h-10 w-44" />}
      member={<MemberAction {...props} />}
      guest={
        <Link href="/login" className={buttonClass()}>
          Sign in to fork
        </Link>
      }
    />
  );
}
