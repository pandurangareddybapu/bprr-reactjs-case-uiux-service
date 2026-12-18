import type { IconKey } from '@cm/design-tokens';
import {
  Bell,
  Briefcase,
  CircleUser,
  FileText,
  LayoutDashboard,
  ListTodo,
  Search,
  Settings,
  ShieldCheck,
  Timer,
  UserCheck,
  Users,
  Workflow,
  type LucideIcon,
  type LucideProps,
} from 'lucide-react';

export type { LucideIcon, LucideProps };

/** Shared icon keys → Lucide (ISC) components. Explicit imports keep bundles tree-shaken. */
const REGISTRY: Record<IconKey, LucideIcon> = {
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
};

/** Decorative by default (aria-hidden); pass `label` when the icon conveys meaning on its own. */
export function Icon({
  name,
  label,
  size = 20,
  ...rest
}: { name: IconKey; label?: string } & LucideProps) {
  const Component = REGISTRY[name];
  return (
    <Component
      size={size}
      aria-hidden={label ? undefined : true}
      aria-label={label}
      role={label ? 'img' : undefined}
      {...rest}
    />
  );
}

export {
  ArrowDownRight,
  ArrowLeft,
  ArrowUpRight,
  Bell,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  ChevronUp,
  CircleExclamationPoint,
  Clock,
  Columns3,
  Download,
  EllipsisVertical,
  Eye,
  EyeOff,
  FileText,
  Funnel,
  Inbox,
  LogOut,
  Menu,
  Minus,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Paperclip,
  Plus,
  RefreshCw,
  Save,
  Search,
  Send,
  Sun,
  TriangleExclamationPoint,
  Upload,
  UserPlus,
  WifiOff,
  X,
} from 'lucide-react';
