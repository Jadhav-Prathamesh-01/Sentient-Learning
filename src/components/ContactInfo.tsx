import React from 'react';

const ContactInfo = () => {
  const contactCards = [
    {
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      ),
      title: 'Email',
      description: 'Send us an email and we\'ll respond promptly',
      contact: 'info@sentientlearning.com',
      href: 'mailto:info@sentientlearning.com',
      bgColor: 'bg-blue-100',
      iconColor: 'text-blue-600',
      linkColor: 'text-blue-600 hover:text-blue-700'
    },
    {
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
        </svg>
      ),
      title: 'Phone',
      description: 'Call us during business hours',
      contact: '+1 (555) 123-4567',
      href: 'tel:+15551234567',
      bgColor: 'bg-green-100',
      iconColor: 'text-green-600',
      linkColor: 'text-green-600 hover:text-green-700',
      extra: 'Mon-Fri, 9 AM - 6 PM EST'
    },
    {
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ),
      title: 'Office',
      description: 'Visit our headquarters',
      contact: '123 Education Boulevard\nLearning City, LC 12345',
      href: '#',
      bgColor: 'bg-purple-100',
      iconColor: 'text-purple-600',
      linkColor: 'text-purple-600'
    },
    {
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      title: 'Response Time',
      description: 'We typically respond within',
      contact: '24 hours',
      href: '#',
      bgColor: 'bg-orange-100',
      iconColor: 'text-orange-600',
      linkColor: 'text-orange-600',
      isResponseTime: true
    }
  ];

  return (
    <div className="space-y-6">
      {contactCards.map((card, index) => (
        <div 
          key={index}
          className="bg-white rounded-2xl shadow-xl p-6 hover:shadow-2xl transition-all duration-300 transform hover:scale-[1.02] group"
          style={{ animationDelay: `${index * 100}ms` }}
        >
          <div className="flex items-start space-x-4">
            <div className={`${card.bgColor} p-3 rounded-xl transition-transform duration-300 group-hover:scale-110`}>
              <div className={card.iconColor}>
                {card.icon}
              </div>
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-gray-900 mb-2 text-lg">{card.title}</h3>
              <p className="text-gray-600 mb-3">{card.description}</p>
              
              {card.isResponseTime ? (
                <p className="text-3xl font-bold text-orange-600">{card.contact}</p>
              ) : card.href && card.href !== '#' ? (
                <a 
                  href={card.href} 
                  className={`${card.linkColor} font-semibold transition-colors duration-200 hover:underline`}
                >
                  {card.contact}
                </a>
              ) : (
                <p className={`${card.linkColor} font-semibold whitespace-pre-line`}>
                  {card.contact}
                </p>
              )}
              
              {card.extra && (
                <p className="text-sm text-gray-500 mt-2">{card.extra}</p>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ContactInfo;