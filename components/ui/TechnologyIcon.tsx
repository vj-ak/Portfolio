import Image from 'next/image';
import { GenIcon, type IconType } from 'react-icons';
import { DiMsqlServer } from 'react-icons/di';
import {
  LuAccessibility,
  LuActivity,
  LuBlocks,
  LuBot,
  LuBoxes,
  LuDatabase,
  LuMessagesSquare,
  LuPlug,
  LuRadioTower,
  LuScanSearch,
  LuShield,
  LuShieldCheck,
  LuWaypoints,
  LuWorkflow,
  LuZap,
} from 'react-icons/lu';
import {
  SiAdobe,
  SiClaude,
  SiDocker,
  SiDotnet,
  SiFlutter,
  SiGithubcopilot,
  SiKubernetes,
  SiMongodb,
  SiNextdotjs,
  SiOpenai,
  SiPostgresql,
  SiPostman,
  SiRabbitmq,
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

type TechnologyMark = { Icon: IconType; color: string } | { asset: string; format?: 'png' };

const dotnetLogo = { Icon: SiDotnet, color: 'light-dark(#512BD4, #A78BFA)' };
const monochrome = 'light-dark(#000, #FFF)';
/** Braze's mark is one near-black colour, so it is drawn here to turn light at night (react-icons has none). */
const BrazeMark: IconType = GenIcon({
  tag: 'svg',
  attr: { viewBox: '0 0 256 256' },
  child: [
    {
      tag: 'path',
      attr: {
        d: 'M115.665455,146.618182 C117.76,126.603636 130.327273,110.312727 144.989091,110.312727 C159.650909,110.312727 167.563636,126.603636 165.469091,146.618182 C163.374545,166.632727 151.272727,183.156364 137.541818,183.156364 C123.810909,183.156364 112.64,170.589091 115.665455,146.618182 M128,237.381818 C95.4203166,237.428273 64.5231317,222.918545 43.7527273,197.818182 C61.9054545,203.636364 82.1527273,198.516364 97.9781818,182.923636 C99.6494284,181.247143 101.204543,179.458761 102.632727,177.570909 C109.847273,193.163636 123.810909,201.076364 137.774545,201.076364 C161.512727,201.076364 181.527273,176.64 183.854545,146.385455 C186.181818,116.130909 169.192727,92.16 146.618182,92.16 C138.426818,92.046441 130.366511,94.2227238 123.345455,98.4436364 L130.327273,57.7163636 C131.023255,54.4563454 130.257956,51.0550185 128.232727,48.4072727 C126.138182,45.1490909 124.276364,43.7527273 121.483636,43.7527273 L88.9018182,43.7527273 C86.9755948,43.8531012 85.4024904,45.3278866 85.1781818,47.2436364 C84.3124445,51.0792109 83.6905928,54.9657841 83.3163636,58.88 C83.0836364,61.44 84.9454545,62.3709091 87.04,62.3709091 L110.778182,62.3709091 C107.054545,85.6436364 99.6072727,130.792727 97.5127273,142.196364 C95.3170885,152.990461 90.066367,162.926442 82.3854545,170.821818 C69.3527273,183.854545 45.3818182,186.88 31.1854545,172.683636 C26.2981818,167.563636 18.6181818,154.996364 18.6181818,128 C18.6181818,67.5900899 67.5900899,18.6181818 128,18.6181818 C188.40991,18.6181818 237.381818,67.5900899 237.381818,128 C237.381818,188.40991 188.40991,237.381818 128,237.381818 M128,0 C57.307552,0 0,57.307552 0,128 C0,198.692448 57.307552,256 128,256 C198.692448,256 256,198.692448 256,128 C256,57.307552 198.692448,0 128,0',
      },
      child: [],
    },
  ],
});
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
  ['flutter', { Icon: SiFlutter, color: 'light-dark(#0276AD, #54C5F8)' }],
  ['next.js', { Icon: SiNextdotjs, color: monochrome }],
  ['tailwind css', { Icon: SiTailwindcss, color: 'light-dark(#0891B2, #06B6D4)' }],
  ['accessibility', { Icon: LuAccessibility, color: technologyIconColors.accessibility }],
  ['component libraries', { Icon: LuBlocks, color: technologyIconColors.web }],
  ['azure', { asset: 'microsoft-azure' }],
  ['microsoft azure', { asset: 'microsoft-azure' }],
  ['azure devops', { Icon: VscAzureDevops, color: '#0078D7' }],
  ['docker', { Icon: SiDocker, color: '#1D63ED' }],
  ['kubernetes', { Icon: SiKubernetes, color: '#326CE5' }],
  ['azure functions', { Icon: LuZap, color: technologyIconColors.delivery }],
  ['google cloud', { asset: 'google-cloud' }],
  ['microservices', { Icon: LuBoxes, color: technologyIconColors.data }],
  ['event-driven integration', { Icon: LuWaypoints, color: technologyIconColors.data }],
  ['solace', { Icon: LuRadioTower, color: technologyIconColors.data }],
  ['production monitoring', { Icon: LuActivity, color: technologyIconColors.accessibility }],
  ['jira', { asset: 'jira' }],
  ['braze', { Icon: BrazeMark, color: 'light-dark(#212124, #FFF)' }],
  ['adobe campaign', { Icon: SiAdobe, color: '#FA0F00' }],
  ['miro', { asset: 'miro' }],
  ['microsoft teams', { asset: 'microsoft-teams' }],
  ['microsoft 365', { asset: 'microsoft-365' }],
  ['postman', { Icon: SiPostman, color: '#FF6C37' }],
  ['bruno', { asset: 'bruno' }],
  ['windows app (vms)', { asset: 'windows-app' }],
  ['ci/cd', { Icon: LuWorkflow, color: technologyIconColors.delivery }],
  ['sql server', { Icon: DiMsqlServer, color: '#CC2927' }],
  ['postgresql', { Icon: SiPostgresql, color: 'light-dark(#336791, #87B9E3)' }],
  ['rabbitmq', { Icon: SiRabbitmq, color: '#FF6600' }],
  ['cosmos db', { Icon: TbPlanet, color: technologyIconColors.delivery }],
  ['mongodb', { Icon: SiMongodb, color: 'light-dark(#00684A, #00ED64)' }],
  ['azure openai', { Icon: SiOpenai, color: monochrome }],
  ['agentic ai apps', { Icon: LuBot, color: technologyIconColors.ai }],
  ['google gemini', { asset: 'google-gemini-icon' }],
  ['claude', { Icon: SiClaude, color: 'light-dark(#C46042, #D97757)' }],
  ['github copilot', { Icon: SiGithubcopilot, color: monochrome }],
  ['microsoft copilot', { asset: 'microsoft-copilot-icon', format: 'png' }],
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
        src={`/images/technologies/${mark.asset}.${mark.format ?? 'svg'}`}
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
