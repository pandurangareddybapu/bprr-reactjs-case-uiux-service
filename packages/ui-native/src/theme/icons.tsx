import type { IconKey } from '@cm/design-tokens';
import {
  ArrowLeft,
  Bell,
  Briefcase,
  Camera,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Circle,
  CircleExclamationPoint,
  CircleUser,
  Clock,
  Download,
  FileText,
  LayoutDashboard,
  ListTodo,
  Lock,
  LogOut,
  Paperclip,
  Plus,
  Search,
  Send,
  Settings,
  ShieldCheck,
  Timer,
  UserCheck,
  Users,
  WifiOff,
  Workflow,
  X,
  type LucideIcon,
} from 'lucide-react-native';

/**
 * Lucide (ISC) icons for both our shared icon keys and the Material icon names
 * React Native Paper uses internally — so no proprietary or extra icon font ships.
 */
export const NATIVE_ICONS: Record<string, LucideIcon> = {
  // shared keys
  dashboard: LayoutDashboard,
  cases: Briefcase,
  customers: Users,
  workQueue: ListTodo,
  workflows: Workflow,
  assignments: UserCheck,
  sla: Timer,
  documents: FileText,
  notifications: Bell,
  administration: ShieldCheck,
  settings: Settings,
  search: Search,
  profile: CircleUser,
  // Paper / app glyph names
  close: X,
  magnify: Search,
  'arrow-left': ArrowLeft,
  'chevron-left': ChevronLeft,
  'chevron-right': ChevronRight,
  'menu-down': ChevronDown,
  'menu-up': ChevronUp,
  check: Check,
  'alert-circle': CircleExclamationPoint,
  plus: Plus,
  camera: Camera,
  paperclip: Paperclip,
  download: Download,
  send: Send,
  clock: Clock,
  lock: Lock,
  logout: LogOut,
  offline: WifiOff,
};

export function NativeIcon({
  name,
  size = 22,
  color,
}: {
  name: IconKey | string;
  size?: number;
  color?: string;
}) {
  const Component = NATIVE_ICONS[name] ?? Circle;
  return <Component size={size} color={color} />;
}
