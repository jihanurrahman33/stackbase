import type { Metadata } from "next";
import { ThemeToggle } from "@/components/layout/theme";
import { AsyncSection } from "@/components/ui/async-section";
import { Shimmer } from "@/components/ui/shimmer";
import { PageHeader, Panel } from "@/components/ui/surface";
import { DeleteAccountForm, PasswordForm, ProfileForm } from "@/features/settings/settings-forms";
import { getUser } from "@/lib/api/queries";

export const metadata: Metadata = { title: "Settings" };

async function Profile() {
  return <ProfileForm user={await getUser()} />;
}

export default function SettingsPage() {
  return (
    <>
      <PageHeader title="Settings" description="Your account and preferences." />
      <div className="max-w-xl space-y-6">
        <Panel title="Profile">
          <AsyncSection fallback={<Shimmer className="h-36" />} errorTitle="Your profile did not load">
            <Profile />
          </AsyncSection>
        </Panel>
        <Panel title="Appearance" description="Saved on this device.">
          <ThemeToggle />
        </Panel>
        <Panel title="Password">
          <PasswordForm />
        </Panel>
        <Panel title="Delete account" description="Permanently removes your account and everything in your library.">
          <DeleteAccountForm />
        </Panel>
      </div>
    </>
  );
}
