'use client';

import React, { useState } from 'react';
import Heros from "../components/Heros";
import Explore from "../components/Explore";
import About from "../components/About";
import WhyUs from "../components/WhyUs";
import Trust from "../components/Trust";
import Footer from "../components/Footer";
import SmartHeader from "../components/SmartHeader";
import RoleSelectionDialog from "../components/RoleSelectionDialog";

export default function Home() {
  const [isRoleDialogOpen, setIsRoleDialogOpen] = useState(false);

  const handleExploreClick = () => {
    setIsRoleDialogOpen(true);
  };

  return (
    <div className="min-h-screen">
      <SmartHeader onExploreClick={handleExploreClick} />
      <main className="w-full">
        <Heros />
        <Explore />
        <About />
        <WhyUs />
        <Trust />
      </main>
      <Footer />
      
      {/* Role Selection Dialog */}
      <RoleSelectionDialog 
        isOpen={isRoleDialogOpen}
        onClose={() => setIsRoleDialogOpen(false)}
      />
    </div>
  );
}
