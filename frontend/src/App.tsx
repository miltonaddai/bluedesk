import { Navigate, Outlet, Route, Routes } from "react-router-dom";
import { MotionConfig } from "motion/react";
import { AppLayout } from "@/components/layout/AppLayout";
import { AccountProvider, RequireAccount } from "@/lib/account";
import { ThemeProvider } from "@/lib/theme";
import { ActiveWorkspace, WorkspaceProvider } from "@/lib/workspace";
import { StoreProvider } from "@/lib/store";
import { AuthPage } from "@/pages/AuthPage";
import { InvitePage } from "@/pages/InvitePage";
import { OnboardingPage } from "@/pages/OnboardingPage";
import { LandingPage } from "@/pages/LandingPage";
import { InboxPage } from "@/pages/InboxPage";
import { TicketsPage } from "@/pages/TicketsPage";
import { CustomerProfilePage, CustomersPage } from "@/pages/CustomersPage";
import { ArticleEditorPage, KnowledgePage } from "@/pages/KnowledgePage";
import { ReportsPage } from "@/pages/ReportsPage";
import { WidgetBuilderPage } from "@/pages/WidgetBuilderPage";
import { SettingsPage } from "@/pages/SettingsPage";
import { DemoStorePage } from "@/pages/DemoStorePage";

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/demo" element={<DemoStorePage />} />
          <Route element={<AccountProvider><Outlet /></AccountProvider>}>
            <Route path="/signup" element={<AuthPage key="signup" mode="signup" />} />
            <Route path="/login" element={<AuthPage key="login" mode="login" />} />
            <Route path="/invite/:token" element={<InvitePage />} />
            <Route element={<RequireAccount><WorkspaceProvider><Outlet /></WorkspaceProvider></RequireAccount>}>
              <Route path="/onboarding" element={<OnboardingPage />} />
              <Route path="/app" element={<ActiveWorkspace><StoreProvider><AppLayout /></StoreProvider></ActiveWorkspace>}>
                <Route index element={<Navigate to="/app/inbox" replace />} />
                <Route path="inbox" element={<InboxPage />} />
                <Route path="tickets" element={<TicketsPage />} />
                <Route path="customers" element={<CustomersPage />} />
                <Route path="customers/:id" element={<CustomerProfilePage />} />
                <Route path="knowledge" element={<KnowledgePage />} />
                <Route path="knowledge/:id" element={<ArticleEditorPage />} />
                <Route path="reports" element={<ReportsPage />} />
                <Route path="widget" element={<WidgetBuilderPage />} />
                <Route path="settings" element={<SettingsPage />} />
              </Route>
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </ThemeProvider>
    </MotionConfig>
  );
}
