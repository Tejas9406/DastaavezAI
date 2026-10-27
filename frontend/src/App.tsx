import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { AppLayout } from './components/layout/AppLayout';

import { OverviewPage } from './pages/OverviewPage';
import { ApplicationsPage } from './pages/ApplicationsPage';
import { ApplicationDetailsPage } from './pages/ApplicationDetailsPage';
import { DocumentUploadPage } from './pages/DocumentUploadPage';
import { DocumentReviewPage } from './pages/DocumentReviewPage';
import { EvaluationResultsPage } from './pages/EvaluationResultsPage';
import { RegulatoryRulesPage } from './pages/RegulatoryRulesPage';
import { AuditTrailPage } from './pages/AuditTrailPage';
import { SettingsPage } from './pages/SettingsPage';

export function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<AppLayout />}>
            <Route index element={<OverviewPage />} />
            <Route path="applications" element={<ApplicationsPage />} />
            <Route path="applications/:id" element={<ApplicationDetailsPage />} />
            <Route path="upload" element={<DocumentUploadPage />} />
            <Route path="review" element={<DocumentReviewPage />} />
            <Route path="evaluations" element={<EvaluationResultsPage />} />
            <Route path="rules" element={<RegulatoryRulesPage />} />
            <Route path="audit" element={<AuditTrailPage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
