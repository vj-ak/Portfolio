import Image from 'next/image';
import type { IconType } from 'react-icons';
import { DiMsqlServer } from 'react-icons/di';
import {
  LuAccessibility,
  LuBlocks,
  LuBot,
  LuDatabase,
  LuMessagesSquare,
  LuPlug,
  LuScanSearch,
  LuShield,
  LuShieldCheck,
  LuWorkflow,
} from 'react-icons/lu';
import {
  SiClaude,
  SiDocker,
  SiDotnet,
  SiGithubcopilot,
  SiKubernetes,
  SiMongodb,
  SiNextdotjs,
  SiOpenai,
  SiReact,
  SiTailwindcss,
  SiTypescript,
} from 'react-icons/si';
import { TbDatabaseSearch, TbPlanet } from 'react-icons/tb';
import { VscAzureDevops } from 'react-icons/vsc';

export const technologyIconColors = {
  ai: 'light-dark(#6D28D9, #BFA4FF)',
  data: 'light-dark(#0F766E, #5EEAD4)',
  web: 'light-dark(#0E7490, #67E8F9)',
  delivery: 'light-dark(#1D4ED8, #8AB4FF)',
  security: 'light-dark(#A03B14, #F8A978)',
  accessibility: 'light-dark(#166534, #86EFAC)',
};

type TechnologyMark = { Icon: IconType; color: string } | { asset: string };

const dotnetLogo = { Icon: SiDotnet, color: 'light-dark(#512BD4, #A78BFA)' };
const monochrome = 'light-dark(#000, #FFF)';
const iconSize = 'size-[1.125rem] shrink-0';

const technologyIcons = new Map<string, TechnologyMark>([
  ['c#', { asset: 'c-sharp' }],
  ['c sharp', { asset: 'c-sharp' }],
  ['typescript', { Icon: SiTypescript, color: '#3178C6' }],
  ['javascript', { asset: 'javascript' }],
  ['python', { asset: 'python' }],
  ['sql', { Icon: LuDatabase, color: technologyIconColors.data }],
  ['.net core', dotnetLogo],
  ['asp.net core', dotnetLogo],
  ['web api', { Icon: LuPlug, color: technologyIconColors.web }],
  ['entity framework core', { Icon: TbDatabaseSearch, color: dotnetLogo.color }],
  ['rbac & auth', { Icon: LuShieldCheck, color: technologyIconColors.security }],
  ['react', { Icon: SiReact, color: 'light-dark(#087EA4, #61DAFB)' }],
  ['angular', { asset: 'angular-icon' }],
  ['next.js', { Icon: SiNextdotjs, color: monochrome }],
  ['tailwind css', { Icon: SiTailwindcss, color: 'light-dark(#0891B2, #06B6D4)' }],
  ['accessibility', { Icon: LuAccessibility, color: technologyIconColors.accessibility }],
  ['component libraries', { Icon: LuBlocks, color: technologyIconColors.web }],
  ['azure', { asset: 'microsoft-azure' }],
  ['microsoft azure', { asset: 'microsoft-azure' }],
  ['azure devops', { Icon: VscAzureDevops, color: '#0078D7' }],
  ['docker', { Icon: SiDocker, color: '#1D63ED' }],
  ['kubernetes', { Icon: SiKubernetes, color: '#326CE5' }],
  ['jira', { asset: 'jira' }],
  ['ci/cd', { Icon: LuWorkflow, color: technologyIconColors.delivery }],
  ['sql server', { Icon: DiMsqlServer, color: '#CC2927' }],
  ['cosmos db', { Icon: TbPlanet, color: technologyIconColors.delivery }],
  ['mongodb', { Icon: SiMongodb, color: 'light-dark(#00684A, #00ED64)' }],
  ['azure openai', { Icon: SiOpenai, color: monochrome }],
  ['agentic ai apps', { Icon: LuBot, color: technologyIconColors.ai }],
  ['google gemini', { asset: 'google-gemini-icon' }],
  ['claude', { Icon: SiClaude, color: 'light-dark(#C46042, #D97757)' }],
  ['github copilot', { Icon: SiGithubcopilot, color: monochrome }],
  ['visual studio code', { asset: 'visual-studio-code' }],
  ['visual studio', { asset: 'visual-studio' }],
  ['prompt engineering', { Icon: LuMessagesSquare, color: technologyIconColors.web }],
  ['retrieval (rag)', { Icon: LuScanSearch, color: technologyIconColors.data }],
  ['retrieval assistants', { Icon: LuScanSearch, color: technologyIconColors.data }],
  ['governance', { Icon: LuShield, color: technologyIconColors.security }],
]);

export function TechnologyIcon({ name }: { name: string }) {
  const mark = technologyIcons.get(name.trim().toLowerCase());
  if (!mark) {
    return (
      <span aria-hidden className={`grid ${iconSize} place-items-center`}>
        <span className="h-1.5 w-1.5 rotate-45 bg-accent" />
      </span>
    );
  }
  if ('asset' in mark) {
    return (
      <Image
        src={`/images/technologies/${mark.asset}.svg`}
        alt=""
        width={18}
        height={18}
        unoptimized
        className={`${iconSize} object-contain`}
      />
    );
  }
  const { Icon, color } = mark;
  return <Icon aria-hidden="true" focusable="false" className={iconSize} color={color} />;
}
