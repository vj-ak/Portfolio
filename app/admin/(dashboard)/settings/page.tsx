import { getSettings } from '@/lib/settings';
import { SettingsForm } from '@/components/admin/SettingsForm';
import { ResumeUploader } from '@/components/admin/ResumeUploader';
import { ProfileStatsForm } from '@/components/admin/ProfileStatsForm';
import { saveProfileStatsAction, saveSettingsAction, uploadResumeAction } from './actions';

export const dynamic = 'force-dynamic';

export default async function SettingsPage() {
  const settings = await getSettings();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-h2 text-ink">Site settings</h1>
        <p className="mt-1 text-body text-ink-secondary">
          Edit your public site content, contact details, and SEO defaults.
        </p>
      </div>
      <ResumeUploader action={uploadResumeAction} currentUrl={settings.resume} />
      <SettingsForm action={saveSettingsAction} initial={settings} />
      <ProfileStatsForm
        action={saveProfileStatsAction}
        initial={{ metrics: settings.metrics, heroMeta: settings.heroMeta, aboutFacts: settings.aboutFacts }}
      />
    </div>
  );
}
