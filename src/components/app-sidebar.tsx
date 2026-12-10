'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { ThemeToggle } from '@/components/theme-toggle'
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { CatalystIcon } from '@/components/icons'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Calendar,
  Database,
  GraduationCap,
  School,
  Settings,
  Users,
  BookOpen,
  User,
  UserPlus,
  Menu,
  Building2,
  KeyRound,
  FlaskConical,
  ChevronDown,
  ChevronRight,
  UserCheck,
  Layout,
  Shield,
  LayoutDashboard,
  FileEdit,
} from 'lucide-react'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

type View = 'admin' | 'teacher' | 'student'

interface DashboardUser {
  userId: string
  name: string
  role: string
}

export interface AppSidebarProps {
  user: DashboardUser
  view: View
  setView: (view: View) => void
  selectedUserId: string | null
  setSelectedUserId: (userId: string | null) => void
  teachers: any[]
  students: any[]
  changeRequests: any[]
  dbStatus: 'checking' | 'success' | 'error'
  onGenerateTimetable: () => void
  onRegisterUser: () => void
  isGenerating: boolean
  isLoadingData: boolean
  currentTab: string
  setCurrentTab: (tab: string) => void
  onNavigateStart?: (tab: string, url: string) => void
}

const navigationGroups = {
  admin: [
    {
      title: 'Overview',
      icon: Layout,
      items: [
        {
          title: 'Dashboard',
          icon: LayoutDashboard,
          tab: 'timetable',
          url: '/dashboard',
        },
        {
          title: 'Change requests',
          icon: FileEdit,
          tab: 'requests',
          url: '/dashboard/requests',
        },
      ],
    },
    {
      title: 'Academic',
      icon: GraduationCap,
      items: [
        {
          title: 'Students',
          icon: GraduationCap,
          tab: 'students',
          url: '/dashboard/students',
        },
        {
          title: 'Teachers',
          icon: UserCheck,
          tab: 'teachers',
          url: '/dashboard/teachers',
        },
        {
          title: 'Courses',
          icon: BookOpen,
          tab: 'courses',
          url: '/dashboard/courses',
        },
        {
          title: 'Programs',
          icon: Database,
          tab: 'programs',
          url: '/dashboard/programs',
        },
        {
          title: 'Sections',
          icon: Users,
          tab: 'sections',
          url: '/dashboard/sections',
        },
      ],
    },
    {
      title: 'Infrastructure',
      icon: Building2,
      items: [
        {
          title: 'Rooms',
          icon: School,
          tab: 'rooms',
          url: '/dashboard/rooms',
        },
        {
          title: 'Departments',
          icon: Building2,
          tab: 'departments',
          url: '/dashboard/departments',
        },
        {
          title: 'Labs',
          icon: FlaskConical,
          tab: 'labs',
          url: '/dashboard/labs',
        },
      ],
    },
    {
      title: 'Administration',
      icon: Shield,
      items: [
        {
          title: 'User management',
          icon: KeyRound,
          tab: 'passwords',
          url: '/dashboard/user-management',
        },
      ],
    },
  ],
  teacher: [
    {
      title: 'Teaching',
      icon: User,
      items: [
        {
          title: 'My schedule',
          icon: Calendar,
          tab: 'timetable',
          url: '/dashboard',
        },
      ],
    },
  ],
  student: [
    {
      title: 'Studies',
      icon: GraduationCap,
      items: [
        {
          title: 'My timetable',
          icon: Calendar,
          tab: 'timetable',
          url: '/dashboard',
        },
      ],
    },
  ],
}

function NavigationGroup({
  group,
  pendingRequests,
  onItemClick,
  isFirst,
}: {
  group: any
  pendingRequests: number
  onItemClick: (item: any) => void
  isFirst: boolean
}) {
  const [isOpen, setIsOpen] = React.useState(true)
  const pathname = usePathname()
  const hasActiveItem = group.items.some((item: any) => pathname === item.url)

  React.useEffect(() => {
    if (hasActiveItem) {
      setIsOpen(true)
    }
  }, [hasActiveItem])

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen} className={isFirst ? '' : 'mt-6'}>
      <CollapsibleTrigger asChild>
        <button
          type="button"
          className="w-full flex items-center justify-between px-2 mb-2 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors duration-150"
        >
          <span>{group.title}</span>
          {isOpen ? (
            <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" strokeWidth={1.5} />
          ) : (
            <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" strokeWidth={1.5} />
          )}
        </button>
      </CollapsibleTrigger>
      <CollapsibleContent className="space-y-1">
        {group.items.map((item: any) => {
          const isActive = pathname === item.url
          return (
            <Link key={item.tab} href={item.url} prefetch={true} onClick={() => onItemClick(item)}>
              <div
                className={cn(
                  'w-full flex items-center gap-2.5 min-h-[44px] lg:min-h-0 lg:h-9 px-2.5 rounded-lg text-sm transition-colors duration-150 border-l-2',
                  isActive
                    ? 'bg-sidebar-accent text-sidebar-accent-foreground font-medium border-l-primary'
                    : 'border-l-transparent text-sidebar-foreground/80 hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground'
                )}
              >
                <span className="w-4 flex items-center justify-center shrink-0">
                  <item.icon
                    className={cn(
                      'h-4 w-4',
                      isActive ? 'text-primary' : 'text-muted-foreground'
                    )}
                    strokeWidth={1.5}
                  />
                </span>
                <span className="flex-1 truncate">{item.title}</span>
                {item.tab === 'requests' && pendingRequests > 0 && (
                  <Badge variant="secondary" className="font-mono tabular-nums text-xs px-1.5 py-0">
                    {pendingRequests}
                  </Badge>
                )}
              </div>
            </Link>
          )
        })}
      </CollapsibleContent>
    </Collapsible>
  )
}

function SidebarPanel({
  user,
  view,
  setView,
  selectedUserId,
  setSelectedUserId,
  teachers,
  students,
  changeRequests,
  dbStatus,
  onGenerateTimetable,
  onRegisterUser,
  isGenerating,
  isLoadingData,
  onItemNavigate,
}: AppSidebarProps & { onItemNavigate?: (item: any) => void }) {
  const pathname = usePathname()
  const pendingRequests = changeRequests.filter((r) => r.status === 'pending').length

  return (
    <div className="flex flex-col h-full bg-sidebar text-sidebar-foreground">
      {/* Header */}
      <div className="flex items-center gap-2.5 h-14 px-4 border-b border-sidebar-border shrink-0">
        <CatalystIcon className="h-5 w-5 text-primary shrink-0" />
        <div className="min-w-0 leading-tight">
          <div className="font-headline text-sm font-medium tracking-tight text-foreground truncate">
            Catalyst
          </div>
          <div className="text-xs text-muted-foreground truncate">Schedule portal</div>
        </div>
      </div>

      {/* User Profile & View Selector */}
      <div className="p-4 border-b border-sidebar-border space-y-3 shrink-0">
        <div className="flex items-center gap-2.5">
          <Avatar className="h-8 w-8">
            <AvatarFallback className="bg-secondary text-secondary-foreground text-xs font-medium">
              {user.name
                .split(' ')
                .map((n) => n[0])
                .join('')
                .toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate text-foreground leading-snug">{user.name}</p>
            <p className="text-xs text-muted-foreground capitalize leading-snug">{user.role}</p>
          </div>
        </div>

        {user.role === 'admin' && (
          <div className="space-y-2">
            <Select
              value={view}
              onValueChange={(v) => {
                setView(v as View)
                setSelectedUserId(null)
              }}
            >
              <SelectTrigger className="w-full h-9 text-sm bg-background">
                <SelectValue placeholder="Select view" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="admin">
                  <div className="flex items-center gap-2">
                    <Settings className="h-4 w-4 text-muted-foreground" strokeWidth={1.5} />
                    <span>Admin view</span>
                  </div>
                </SelectItem>
                <SelectItem value="teacher">
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-muted-foreground" strokeWidth={1.5} />
                    <span>Teacher view</span>
                  </div>
                </SelectItem>
                <SelectItem value="student">
                  <div className="flex items-center gap-2">
                    <GraduationCap className="h-4 w-4 text-muted-foreground" strokeWidth={1.5} />
                    <span>Student view</span>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>

            {view !== 'admin' && (
              <Select value={selectedUserId || ''} onValueChange={setSelectedUserId}>
                <SelectTrigger className="w-full h-9 text-sm bg-background">
                  <SelectValue placeholder="Select user" />
                </SelectTrigger>
                <SelectContent>
                  {(view === 'teacher' ? teachers : students).map((item) => (
                    <SelectItem key={item.id} value={item.id}>
                      {item.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
        )}
      </div>

      {/* Navigation Menu */}
      <div className="flex-1 overflow-y-auto px-3 py-4">
        {navigationGroups[view].map((group, groupIndex) => (
          <NavigationGroup
            key={group.title}
            group={group}
            isFirst={groupIndex === 0}
            pendingRequests={pendingRequests}
            onItemClick={(item: any) => {
              onItemNavigate?.(item)
            }}
          />
        ))}

        {user.role === 'admin' && view === 'admin' && (
          <div className="mt-6 pt-4 border-t border-sidebar-border space-y-2">
            <p className="px-2 text-xs font-medium text-muted-foreground">Actions</p>
            <Button
              variant="outline"
              size="sm"
              className="w-full justify-start gap-2.5 px-2.5"
              onClick={() => {
                onRegisterUser()
                onItemNavigate?.(null)
              }}
            >
              <UserPlus className="h-4 w-4 text-muted-foreground" strokeWidth={1.5} />
              <span>Register user</span>
            </Button>
            <Button
              size="sm"
              className="w-full justify-start gap-2.5 px-2.5 bg-primary hover:bg-primary/90 text-primary-foreground"
              onClick={() => {
                onGenerateTimetable()
                onItemNavigate?.(null)
              }}
              disabled={isGenerating || isLoadingData || dbStatus !== 'success'}
            >
              <CatalystIcon className="h-4 w-4" />
              <span>{isGenerating ? 'Generating...' : 'Generate timetable'}</span>
            </Button>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="border-t border-sidebar-border px-4 py-3 shrink-0 space-y-3">
        <div className="flex items-center gap-2 text-xs">
          <span
            className={cn(
              'h-2 w-2 rounded-full shrink-0',
              dbStatus === 'success'
                ? 'bg-emerald-500'
                : dbStatus === 'error'
                  ? 'bg-destructive'
                  : 'bg-muted-foreground'
            )}
          />
          <span className="text-muted-foreground">
            {dbStatus === 'checking' && 'Connecting'}
            {dbStatus === 'success' && 'SQLite connected'}
            {dbStatus === 'error' && 'Database offline'}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-xs text-muted-foreground">Theme</span>
          <ThemeToggle />
        </div>
      </div>
    </div>
  )
}

export function DesktopSidebar(props: AppSidebarProps) {
  const pathname = usePathname()

  return (
    <aside className="hidden lg:flex w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar sticky top-0 h-screen">
      <SidebarPanel
        {...props}
        onItemNavigate={(item) => {
          if (item?.url && item.url !== pathname) {
            props.onNavigateStart?.(item.tab, item.url)
          }
        }}
      />
    </aside>
  )
}

export function AppSidebar(props: AppSidebarProps) {
  const [open, setOpen] = React.useState(false)
  const pathname = usePathname()

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden h-11 w-11 p-0"
        >
          <Menu className="h-5 w-5" strokeWidth={1.5} />
          <span className="sr-only">Toggle navigation menu</span>
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-72 p-0 overflow-y-auto border-r border-sidebar-border">
        <SheetHeader className="sr-only">
          <SheetTitle>Navigation Menu</SheetTitle>
        </SheetHeader>
        <SidebarPanel
          {...props}
          onItemNavigate={(item) => {
            setOpen(false)
            if (item?.url && item.url !== pathname) {
              props.onNavigateStart?.(item.tab, item.url)
            }
          }}
        />
      </SheetContent>
    </Sheet>
  )
}

export function SidebarLayout({ children }: { children: React.ReactNode }) {
  return <div className="flex min-h-screen w-full bg-background">{children}</div>
}
