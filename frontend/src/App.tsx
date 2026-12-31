import { Navigate, Route, Routes } from "react-router-dom";
import { MotionConfig } from "motion/react";
import { AppLayout } from "@/components/layout/AppLayout";
import { StoreProvider } from "@/lib/store";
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
      <StoreProvider>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/demo" element={<DemoStorePage />} />
          <Route path="/app" element={<AppLayout />}>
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
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </StoreProvider>
    </MotionConfig>
  );
}
