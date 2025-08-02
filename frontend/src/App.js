import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import './App.css';
import Dashboard from './components/Dashboard';
import OpportunityDetail from './components/OpportunityDetail';
import Header from './components/Header';
import Footer from './components/Footer';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import PremiumPage from './components/Premium/PremiumPage';
import ToolsPage from './components/Tools/ToolsPage';
import AuthGuard from './components/shared/AuthGuard';

function App() {
  return (
    <div className="dark">
      <Router>
        <div className="min-h-screen bg-gradient-to-br from-dark-950 via-dark-900 to-dark-950">
          <Header />
          <main className="relative flex-1">
            {/* Background glow effects */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              <div className="absolute top-0 left-1/4 w-96 h-96 bg-brand-primary/5 rounded-full blur-3xl"></div>
              <div className="absolute top-1/3 right-1/4 w-80 h-80 bg-brand-secondary/5 rounded-full blur-3xl"></div>
              <div className="absolute bottom-1/4 left-1/3 w-72 h-72 bg-brand-accent/5 rounded-full blur-3xl"></div>
            </div>
            
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/opportunity/:ideaId" element={<OpportunityDetail />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/premium" element={<PremiumPage />} />
              <Route path="/tools" element={
                <AuthGuard>
                  <ToolsPage />
                </AuthGuard>
              } />
            </Routes>
          </main>
          <Footer />
        </div>
      </Router>
    </div>
  );
}

export default App;