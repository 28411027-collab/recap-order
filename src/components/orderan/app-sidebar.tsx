import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Bell, Heart, LayoutDashboard, LogOut, NotebookPen, ShoppingBag, Wallet } from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { supabase } from "@/integrations/supabase/client";

const menu = [
  { judul: "Dashboard", url: "/dashboard", ikon: LayoutDashboard },
  { judul: "Riwayat Pesanan", url: "/pesanan", ikon: ShoppingBag },
  { judul: "Keuangan", url: "/keuangan", ikon: Wallet },
  { judul: "Pengingat", url: "/pengingat", ikon: Bell },
  { judul: "Catatan", url: "/catatan", ikon: NotebookPen },
] as const;

export function AppSidebar({ email }: { email?: string | null | undefined }) {
  const { state, isMobile, setOpenMobile } = useSidebar();
  const collapsed = state === "collapsed" && !isMobile;
  const pathname = useRouterState({ select: (r) => r.location.pathname });
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  async function keluar() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  return (
    <Sidebar collapsible="icon" className="border-r-0">
      <SidebarHeader className="px-3 pt-5 pb-2">
        <Link to="/dashboard" className="flex items-center gap-2.5 px-1">
          <span className="grid size-9 shrink-0 place-items-center rounded-2xl bg-gradient-primary text-primary-foreground shadow-glow">
            <Heart className="size-4 fill-current" />
          </span>
          {!collapsed && (
            <span className="font-display text-2xl italic font-medium tracking-tight text-foreground">
              recap order
            </span>
          )}
        </Link>
      </SidebarHeader>

      <SidebarContent className="px-1">
        <SidebarGroup>
          {!collapsed && <SidebarGroupLabel className="text-xs tracking-wide text-muted-foreground">Menu</SidebarGroupLabel>}
          <SidebarGroupContent>
            <SidebarMenu className="gap-1.5">
              {menu.map((item) => {
                const aktif = pathname === item.url || pathname.startsWith(item.url + "/");
                return (
                  <SidebarMenuItem key={item.url}>
                    <SidebarMenuButton
                      asChild
                      isActive={aktif}
                      tooltip={item.judul}
                      className="h-11 rounded-2xl px-3 font-semibold data-[active=true]:bg-sidebar-accent data-[active=true]:text-sidebar-accent-foreground data-[active=true]:shadow-soft"
                    >
                      <Link to={item.url} onClick={() => setOpenMobile(false)}>
                        <item.ikon className="size-[18px]" />
                        <span>{item.judul}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-3">
        {!collapsed && (
          <div className="mb-2 rounded-2xl bg-blush p-4">
            <p className="font-display text-base italic text-foreground">Semangat jualan hari ini ♡</p>
            <p className="mt-1 truncate text-xs text-muted-foreground">{email}</p>
          </div>
        )}
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton onClick={keluar} tooltip="Keluar" className="h-10 rounded-2xl px-3 text-muted-foreground">
              <LogOut className="size-[18px]" />
              <span>Keluar</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
