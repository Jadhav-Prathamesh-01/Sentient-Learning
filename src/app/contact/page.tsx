'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Header from '../../components/Header';
import ContactForm from '../../components/ContactForm';
import ContactAnimation from '../../components/ContactAnimation';
import Notification from '../../components/Notification';
import Footer from '../../components/Footer';
import RoleSelectionDialog from '../../components/RoleSelectionDialog';

const ContactPage = () => {
  const router = useRouter();
  const [notification, setNotification] = useState<{
    show: boolean;
    type: 'success' | 'error';
    message: string;
  }>({
    show: false,
    type: 'success',
    message: ''
  });
  const [isRoleDialogOpen, setIsRoleDialogOpen] = useState(false);

  const handleSubmitSuccess = () => {
    setNotification({
      show: true,
      type: 'success',
      message: 'Message sent successfully! We will get back to you soon.'
    });
    setTimeout(() => {
      setNotification(prev => ({ ...prev, show: false }));
    }, 5000);
  };

  const handleSubmitError = (error: string) => {
    setNotification({
      show: true,
      type: 'error',
      message: error
    });
    setTimeout(() => {
      setNotification(prev => ({ ...prev, show: false }));
    }, 5000);
  };

  const handleExploreClick = () => {
    setIsRoleDialogOpen(true);
  };

  return (
    <main className="min-h-screen bg-[#f1f1f1]">
      <Header onExploreClick={handleExploreClick} />
      
      <section className="pt-24 pb-16 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-6xl font-bold text-gray-800 mb-6">
            Get in Touch
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-12">
            Have questions about our educational platform? We would love to hear from you. 
            Send us a message and we will respond as soon as possible.
          </p>
        </div>
      </section>

      <section className="px-4 pb-16">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            
            <div className="order-2 lg:order-1">
              <ContactForm 
                onSubmitSuccess={handleSubmitSuccess}
                onSubmitError={() => handleSubmitError('Failed to send message. Please try again.')}
              />
            </div>

            <div className="order-1 lg:order-2 flex items-center justify-center">
              <ContactAnimation />
            </div>
          </div>
        </div>
      </section>

      {notification.show && (
        <Notification
          type={notification.type}
          message={notification.message}
          onClose={() => setNotification(prev => ({ ...prev, show: false }))}
        />
      )}

      {/* Role Selection Dialog */}
      <RoleSelectionDialog 
        isOpen={isRoleDialogOpen}
        onClose={() => setIsRoleDialogOpen(false)}
      />

      <Footer />
    </main>
  );
};

export default ContactPage;
