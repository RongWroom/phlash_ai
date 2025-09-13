import React from "react";
import { BrowserRouter, Routes as RouterRoutes, Route } from "react-router-dom";
import ScrollToTop from "components/ScrollToTop";
import ErrorBoundary from "components/ErrorBoundary";
import Header from "components/ui/Header";
import Homepage from "pages/homepage-ai-powered-prompt-interface";
import HowItWorks from "pages/how-it-works-ai-process-transparency";
import MatchResults from "pages/match-results-photographer-showcase";
import DevPortraitsFlowTest from "pages/dev-portraits-flow-test";
import NotFound from "pages/NotFound";

const Routes = () => {
  return (
    <BrowserRouter>
      <ErrorBoundary>
        <ScrollToTop />
        <Header />
        <RouterRoutes>
          <Route path="/" element={<Homepage />} />
          <Route path="/homepage-ai-powered-prompt-interface" element={<Homepage />} />
          <Route path="/how-it-works-ai-process-transparency" element={<HowItWorks />} />
          <Route path="/match-results-photographer-showcase" element={<MatchResults />} />
          <Route path="/dev-portraits-flow-test" element={<DevPortraitsFlowTest />} />
          <Route path="*" element={<NotFound />} />
        </RouterRoutes>
      </ErrorBoundary>
    </BrowserRouter>
  );
};

export default Routes;