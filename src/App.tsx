import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import ParticleBackground from "@/components/ParticleBackground";
import Navigation from "@/components/Navigation";
import Landing from "@/pages/Landing";
import CharacterCreate from "@/pages/CharacterCreate";
import JobSelect from "@/pages/JobSelect";
import Interview from "@/pages/Interview";
import FollowUp from "@/pages/FollowUp";
import ReviewHall from "@/pages/ReviewHall";
import Warehouse from "@/pages/Warehouse";
import Achievements from "@/pages/Achievements";

export default function App() {
  return (
    <Router>
      <div className="relative min-h-screen">
        <ParticleBackground />
        <Navigation />
        <div className="relative z-10">
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/character" element={<CharacterCreate />} />
            <Route path="/jobs" element={<JobSelect />} />
            <Route path="/interview/:jobId" element={<Interview />} />
            <Route path="/followup" element={<FollowUp />} />
            <Route path="/review" element={<ReviewHall />} />
            <Route path="/warehouse" element={<Warehouse />} />
            <Route path="/achievements" element={<Achievements />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}
