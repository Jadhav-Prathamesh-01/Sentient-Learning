'use client';
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useSupabaseAuth } from '../hooks/useSupabaseAuth';

interface SmartHeaderProps {
  onExploreClick?: () => void;
}

const SmartHeader: React.FC<SmartHeaderProps> = ({ onExploreClick }) => {
  const { user, signOut } = useSupabaseAuth();
  const [isVisible, setIsVisible] = useState(false);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [showNavbar, setShowNavbar] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      
      // Get the Explore section position
      const exploreSection = document.getElementById('explore-section');
      if (!exploreSection) {
        // If no explore section found, show navbar after scrolling down a bit
        setIsVisible(currentScrollY > 50);
        setShowNavbar(currentScrollY > 50);
        setLastScrollY(currentScrollY);
        return;
      }
      
      const exploreSectionTop = exploreSection.offsetTop;
      
      // Only show navbar from explore section onwards
      const shouldShowNavbar = currentScrollY >= exploreSectionTop - 100;
      
      if (shouldShowNavbar) {
        setIsVisible(true);
        
        // Handle scroll direction for show/hide behavior
        if (currentScrollY > lastScrollY) {
          // Scrolling down - hide navbar
          setShowNavbar(false);
        } else if (currentScrollY < lastScrollY) {
          // Scrolling up - show navbar
          setShowNavbar(true);
        }
      } else {
        // Before Explore section - hide navbar completely
        setIsVisible(false);
        setShowNavbar(false);
      }
      
      setLastScrollY(currentScrollY);
    };

    // Add scroll listener
    window.addEventListener('scroll', handleScroll, { passive: true });
    
    // Initial check
    handleScroll();
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [lastScrollY]);

  const handleHomeClick = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExploreClick = () => {
    if (onExploreClick) {
      onExploreClick();
    } else {
      // Fallback: scroll to explore section
      const exploreSection = document.getElementById('explore-section');
      if (exploreSection) {
        exploreSection.scrollIntoView({ behavior: 'smooth' });
      }
    }
    setIsMobileMenuOpen(false);
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const handleLogout = async () => {
    try {
      await signOut();
      window.location.href = '/';
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <header 
      className={`fixed top-0 left-0 right-0 bg-white/10 backdrop-blur-md z-50 transition-all duration-300 ${
        isVisible 
          ? showNavbar 
            ? 'transform translate-y-0 opacity-100' 
            : 'transform -translate-y-full opacity-0'
          : 'transform -translate-y-full opacity-0'
      }`}
    >
      {/* Bottom border line */}
      <div className="absolute bottom-0 left-4 right-4 h-px bg-gray-200"></div>
      
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-3" onClick={handleHomeClick}>
            <Image
              src="/logo.jpeg"
              alt="Sentient Learning"
              width={32}
              height={32}
              className="w-8 h-8 rounded-lg object-cover"
            />
            <span className="text-xl font-bold text-gray-900">Sentient Learning</span>
          </Link>

          {/* Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            <button 
              onClick={handleHomeClick}
              className="text-gray-600 hover:text-gray-900 font-medium transition-colors duration-200"
            >
              Home
            </button>
            {!user && (
              <button 
                onClick={handleExploreClick}
                className="text-gray-600 hover:text-gray-900 font-medium transition-colors duration-200"
              >
                Explore
              </button>
            )}
            {!user && (
              <Link 
                href="/plans" 
                className="text-gray-600 hover:text-gray-900 font-medium transition-colors duration-200"
              >
                Plans
              </Link>
            )}
            {user && (user.user_role === 'admin' || user.login_source?.includes('college_table')) && (
              <Link 
                href="/chat" 
                className="text-gray-600 hover:text-gray-900 font-medium transition-colors duration-200"
              >
                Community
              </Link>
            )}
            <Link 
              href="/contact" 
              className="text-gray-600 hover:text-gray-900 font-medium transition-colors duration-200"
            >
              Contact Us
            </Link>
          </nav>

          {/* Right side logout symbol */}
          <div className="flex items-center space-x-4">
            {user && (
              <button 
                onClick={handleLogout}
                className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 rounded-lg transition-colors duration-200"
                title="Logout"
              >
                <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
              </button>
            )}
          </div>

          {/* Mobile menu button */}
          <button 
            onClick={toggleMobileMenu}
            className="md:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors duration-200"
          >
            {isMobileMenuOpen ? (
              <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-white/95 backdrop-blur-md border-t border-gray-200">
          <div className="px-4 py-4 space-y-4">
            <button 
              onClick={handleHomeClick}
              className="block w-full text-left text-gray-600 hover:text-gray-900 font-medium transition-colors duration-200"
            >
              Home
            </button>
            {!user && (
              <button 
                onClick={handleExploreClick}
                className="block w-full text-left text-gray-600 hover:text-gray-900 font-medium transition-colors duration-200"
              >
                Explore
              </button>
            )}
            {!user && (
              <Link 
                href="/plans" 
                className="block text-gray-600 hover:text-gray-900 font-medium transition-colors duration-200"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Plans
              </Link>
            )}
            {user && (user.user_role === 'admin' || user.login_source?.includes('college_table')) && (
              <Link 
                href="/chat" 
                className="block text-gray-600 hover:text-gray-900 font-medium transition-colors duration-200"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Community
              </Link>
            )}
            <Link 
              href="/contact" 
              className="block text-gray-600 hover:text-gray-900 font-medium transition-colors duration-200"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              Contact Us
            </Link>
            {user && (
              <div className="pt-4 border-t border-gray-200">
                <button 
                  onClick={handleLogout}
                  className="flex items-center justify-center w-full p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors duration-200"
                >
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default SmartHeader;