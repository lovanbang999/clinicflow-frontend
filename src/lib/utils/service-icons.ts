import {
  AmbulanceIcon,
  BabyIcon,
  BandaidsIcon,
  BoneIcon,
  BrainIcon,
  ClipboardTextIcon,
  DropIcon,
  EarIcon,
  EyeIcon,
  FirstAidKitIcon,
  FlaskIcon,
  GenderIntersexIcon,
  HandHeartIcon,
  HeartbeatIcon,
  HeartIcon,
  MicroscopeIcon,
  PersonIcon,
  PillIcon,
  PulseIcon,
  ScanIcon,
  StethoscopeIcon,
  SyringeIcon,
  TestTubeIcon,
  ThermometerIcon,
  ToothIcon,
  VirusIcon,
  WavesIcon,
  WindIcon,
  type Icon,
} from '@phosphor-icons/react';

/** The icons a service can have. The name is saved in `Service.iconUrl`. */
export const SERVICE_ICONS: Record<string, Icon> = {
  Stethoscope: StethoscopeIcon,
  Heart: HeartIcon,
  Heartbeat: HeartbeatIcon,
  Pulse: PulseIcon,
  Brain: BrainIcon,
  Bone: BoneIcon,
  Eye: EyeIcon,
  Ear: EarIcon,
  Tooth: ToothIcon,
  Lungs: WindIcon,
  Skin: DropIcon,
  Baby: BabyIcon,
  Women: GenderIntersexIcon,
  Person: PersonIcon,
  Mind: HandHeartIcon,
  Flask: FlaskIcon,
  TestTube: TestTubeIcon,
  Microscope: MicroscopeIcon,
  Virus: VirusIcon,
  Ultrasound: WavesIcon,
  Scan: ScanIcon,
  Syringe: SyringeIcon,
  Bandage: BandaidsIcon,
  Pill: PillIcon,
  Thermometer: ThermometerIcon,
  FirstAid: FirstAidKitIcon,
  Ambulance: AmbulanceIcon,
  Clipboard: ClipboardTextIcon,
};

/** Names saved while the app still used another icon set. */
const OLD_NAMES: Record<string, string> = {
  HeartPulse: 'Heartbeat',
  Activity: 'Pulse',
  FlaskConical: 'Flask',
  FlaskRound: 'Flask',
  TestTube2: 'TestTube',
  TestTubes: 'TestTube',
  ScanLine: 'Scan',
  Droplet: 'Skin',
  Waves: 'Ultrasound',
  Bandaid: 'Bandage',
};

/** By category code, never by name: names change with the language. */
const CATEGORY_ICONS: Record<string, string> = {
  CAT_NOIKHOA: 'Stethoscope',
  CAT_XETNGHIEM: 'TestTube',
  CAT_CDHA: 'Scan',
  CAT_NHIKHOA: 'Baby',
  CAT_SANPHUKHOA: 'Women',
  CAT_CHINHHINH: 'Bone',
  CAT_TAMLY: 'Mind',
  CAT_TMH: 'Ear',
  CAT_DALIEU: 'Skin',
  CAT_NHAKHOA: 'Tooth',
  CAT_NHANKHOA: 'Eye',
  CAT_THANKINH: 'Brain',
};

interface ServiceLike {
  iconUrl?: string | null;
  category?: { code: string } | null;
}

/** `iconUrl` holds either an icon name or the address of a picture. */
export const isPicture = (iconUrl?: string | null): iconUrl is string =>
  Boolean(iconUrl && /[/.]/.test(iconUrl));

const namedIcon = (name?: string | null): Icon | undefined =>
  name ? SERVICE_ICONS[OLD_NAMES[name] ?? name] : undefined;

export function getServiceIcon({ iconUrl, category }: ServiceLike): Icon {
  return namedIcon(iconUrl) ?? namedIcon(CATEGORY_ICONS[category?.code ?? '']) ?? StethoscopeIcon;
}
