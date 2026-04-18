import { Routes, Route, Navigate } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import AprioriPage from "./pages/AprioriPage";
import NaiveBayesPage from "./pages/NaiveBayesPage";
import RuleBasedPage from "./pages/RuleBasedPage";
import DecisionTreePage from "./pages/DecisionTreePage";
import KNNPage from "./pages/KNNPage";

export default function App() {
  return (
    <>
      {/* Animated orb background */}
      <div className="bg-scene" aria-hidden="true">
        <div className="orb orb-1" />
        <div className="orb orb-2" />
        <div className="orb orb-3" />
        <div className="orb orb-4" />
      </div>

      <div className="app-layout">
        <Sidebar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Navigate to="/apriori" replace />} />
            <Route path="/apriori" element={<AprioriPage />} />
            <Route path="/naive-bayes" element={<NaiveBayesPage />} />
            <Route path="/rule-based" element={<RuleBasedPage />} />
            <Route path="/decision-tree" element={<DecisionTreePage />} />
            <Route path="/knn" element={<KNNPage />} />
          </Routes>
        </main>
      </div>
    </>
  );
}
