import { getSettings } from '@/lib/settings';
import { SettingsForm } from '@/components/admin/SettingsForm';
import { ResumeUploader } from '@/components/admin/ResumeUploader';
import { ProfileStatsForm } from '@/components/admin/ProfileStatsForm';
import { Notice, PageHeader } from '@/components/studio/ui';
import { SettingsTabs } from './SettingsTabs';
import { saveProfileStatsAction, saveSettingsAction, uploadResumeAction } from './actions';

export const metadata = { title: 'Site settings' };

export const dynamic = 'force-dynamic';

type Params = Record<string, string | string[] | undefined>;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? '';

export default async function SettingsPage({ searchParams }: { searchParams: Promise<Params> }) {
  const [params, settings] = await Promise.all([searchParams, getSettings()]);
  const notice = first(params.notice);

  return (
    <div className="space-y-8">
      <PageHeader title="Settings" description="Your public site’s content, contact details and search defaults." />
      <SettingsTabs active="site" />
      {notice && (
        <Notice tone={first(params.tone) === 'error' ? 'error' : 'ok'} dismissHref="/admin/settings">
          {notice}
        </Notice>
      )}
      <div className="max-w-2xl space-y-12">
        <ResumeUploader action={uploadResumeAction} currentUrl={settings.resume} />
        <SettingsForm action={saveSettingsAction} initial={settings} />
        <ProfileStatsForm
          action={saveProfileStatsAction}
          initial={{ metrics: settings.metrics, heroMeta: settings.heroMeta, aboutFacts: settings.aboutFacts }}
        />
      </div>
    </div>
  );
}
