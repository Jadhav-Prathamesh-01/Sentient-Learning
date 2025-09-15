'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Header from '../../components/Header';
import PlanCard from '../../components/PlanCard';
import PlanModal from '../../components/PlanModal';
import Footer from '../../components/Footer';
import RoleSelectionDialog from '../../components/RoleSelectionDialog';

interface Plan {
  id: 'basic' | 'standard' | 'premium';
  name: string;
  type: string;
  price: string;
  duration: string;
  description: string;
  features: string[];
  aiAccess: string;
  tools: string[];
  specialFeatures: string[];
  popular?: boolean;
}

const PlansPage = () => {
  const router = useRouter();
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isRoleDialogOpen, setIsRoleDialogOpen] = useState(false);

  const plans: Plan[] = [
    {
      id: 'basic',
      name: 'Basic Plan',
      type: 'Single Student',
      price: '$9.99',
      duration: '/month',
      description: 'Perfect for individual students who want to enhance their learning experience with AI-powered tools.',
      aiAccess: 'Access to 2 AI Assistants',
      features: [
        'Personal AI Study Assistant',
        'AI Homework Helper',
        'Smart Note Taking',
        'Study Schedule Planner',
        'Progress Tracking',
        'Basic Analytics'
      ],
      tools: [
        'AI Presentation Maker',
        'Study Guide Generator',
        'Quiz Creator',
        'Flashcard Builder',
        'Research Assistant',
        'Writing Helper'
      ],
      specialFeatures: [
        '24/7 AI Support',
        'Mobile App Access',
        'Cloud Storage (5GB)',
        'Export to PDF/PPT'
      ]
    },
    {
      id: 'standard',
      name: 'Standard Plan',
      type: 'Single Teacher',
      price: '$19.99',
      duration: '/month',
      popular: true,
      description: 'Designed for educators who want to create engaging content and manage their teaching more effectively.',
      aiAccess: 'Access to 2 AI Assistants + Teacher AI',
      features: [
        'Advanced AI Teaching Assistant',
        'AI Content Generator',
        'Lesson Plan Creator',
        'Student Progress Analytics',
        'Grade Management',
        'Parent Communication Tools'
      ],
      tools: [
        'AI PowerPoint Generator',
        'Curriculum Content Creator',
        'Assignment Builder',
        'Test Question Generator',
        'Interactive Worksheet Maker',
        'Video Lesson Creator'
      ],
      specialFeatures: [
        'Priority Support',
        'Advanced Analytics',
        'Cloud Storage (50GB)',
        'Multi-format Export',
        'Student Portal Access',
        'Parent Dashboard'
      ]
    },
    {
      id: 'premium',
      name: 'Premium Plan',
      type: 'College/Institution',
      price: '$99.99',
      duration: '/month',
      description: 'Comprehensive solution for educational institutions wanting to build a connected learning community.',
      aiAccess: 'Unlimited AI Access + Custom AI Training',
      features: [
        'Institution-wide AI Integration',
        'Community Building Platform',
        'Live Chat & Video Conferencing',
        'Advanced Analytics Dashboard',
        'Custom Branding',
        'Multi-campus Support'
      ],
      tools: [
        'Bulk Content Generation',
        'Institution Management System',
        'Student-Teacher Collaboration Hub',
        'Advanced Assessment Tools',
        'Research Collaboration Platform',
        'Custom Integration APIs'
      ],
      specialFeatures: [
        'Dedicated Account Manager',
        'Custom AI Training',
        'Unlimited Storage',
        'White-label Solution',
        'Priority Technical Support',
        'Monthly Strategy Sessions',
        'Custom Feature Development'
      ]
    }
  ];

  const handleChoosePlan = (plan: Plan) => {
    setSelectedPlan(plan);
    setIsModalOpen(true);
  };

  const handleExploreClick = () => {
    setIsRoleDialogOpen(true);
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 relative overflow-hidden">
      {/* Background decorative elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-4 -right-4 w-96 h-96 bg-gradient-to-br from-blue-400/20 to-purple-600/20 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-8 -left-8 w-96 h-96 bg-gradient-to-tr from-indigo-400/20 to-cyan-600/20 rounded-full blur-3xl"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-r from-purple-400/10 to-pink-600/10 rounded-full blur-3xl"></div>
      </div>
      
      <Header onExploreClick={handleExploreClick} />
      
      {/* Hero Section */}
      <section className="pt-32 pb-24 px-4 relative z-10">
        <div className="max-w-7xl mx-auto text-center">
          <div className="mb-8 animate-fade-in">
            <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 text-white px-8 py-4 rounded-full text-sm font-bold tracking-wide uppercase shadow-xl">
              ✨ Choose Your Path to Success
            </span>
          </div>
          <h1 className="text-8xl font-black text-gray-900 mb-8 leading-tight animate-fade-in-up">
            Unlock Your
            <span className="block bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent animate-pulse">
              Learning Potential
            </span>
          </h1>
          <p className="text-2xl text-gray-700 max-w-4xl mx-auto mb-16 leading-relaxed font-medium animate-fade-in-up">
            Transform your educational journey with cutting-edge AI technology. 
            <span className="text-purple-600 font-semibold">Intelligent, Personalized, Powerful.</span>
          </p>
        </div>
      </section>

      {/* Plans Section */}
      <section className="px-4 pb-24 relative z-10">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <div className="inline-block mb-6">
              <span className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-2 rounded-full text-sm font-bold tracking-wide uppercase">
                Plans & Pricing
              </span>
            </div>
            <h2 className="text-5xl font-bold text-gray-900 mb-6">
              Plans Built for Every
              <span className="block bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                Learning Journey
              </span>
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              From individual learners to educational institutions, discover the perfect solution 
              that grows with your ambitions and unlocks unlimited potential.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-12">
            {plans.map((plan, index) => (
              <div 
                key={plan.id}
                className="animate-fade-in-up"
                style={{ animationDelay: `${index * 0.2}s` }}
              >
                <PlanCard
                  plan={plan}
                  onChoose={() => handleChoosePlan(plan)}
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Plan Modal */}
      <PlanModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        plan={selectedPlan}
      />

      {/* Role Selection Dialog */}
      <RoleSelectionDialog 
        isOpen={isRoleDialogOpen}
        onClose={() => setIsRoleDialogOpen(false)}
      />

      <Footer />
    </main>
  );
};

export default PlansPage;