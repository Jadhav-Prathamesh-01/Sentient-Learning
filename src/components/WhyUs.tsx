import React from 'react';

const WhyUs = () => {
  return (
    <div className="w-full min-h-screen bg-white py-20 px-4 relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(0,0,0,0.1)_1px,transparent_1px)] bg-[size:40px_40px]"></div>
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Header Section */}
        <div className="text-center mb-24">
          <div className="inline-block mb-6">
            <span className="text-sm font-medium text-gray-500 uppercase tracking-[0.3em] mb-4 block">
              Excellence in Education
            </span>
            <h1 className="text-7xl md:text-8xl font-extralight text-gray-900 mb-6 tracking-tighter leading-none">
              Why Choose
            </h1>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 tracking-tight">
              EduPlatform?
            </h2>
          </div>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed font-light mt-8">
            Discover what makes us the preferred choice for educational institutions worldwide. 
            Our commitment to excellence drives every feature we build.
          </p>
        </div>

        {/* Features Grid with Numbers */}
        <div className="grid lg:grid-cols-2 gap-16 mb-20">
          {/* Left Column */}
          <div className="space-y-12">
            {/* Enterprise Security */}
            <div className="group flex items-start space-x-8 p-6 hover:bg-gray-50 rounded-2xl transition-all duration-300">
              <div className="flex-shrink-0">
                <div className="w-16 h-16 bg-gray-900 text-white rounded-full flex items-center justify-center text-2xl font-light group-hover:scale-110 transition-transform duration-300">
                  01
                </div>
              </div>
              <div className="flex-1 pt-2">
                <h3 className="text-2xl font-light text-gray-900 mb-3 tracking-wide">
                  Enterprise Security
                </h3>
                <p className="text-gray-600 leading-relaxed font-light text-lg">
                  Bank-grade encryption and compliance with educational data privacy standards
                </p>
              </div>
            </div>

            {/* 24/7 Support */}
            <div className="group flex items-start space-x-8 p-6 hover:bg-gray-50 rounded-2xl transition-all duration-300">
              <div className="flex-shrink-0">
                <div className="w-16 h-16 bg-gray-900 text-white rounded-full flex items-center justify-center text-2xl font-light group-hover:scale-110 transition-transform duration-300">
                  02
                </div>
              </div>
              <div className="flex-1 pt-2">
                <h3 className="text-2xl font-light text-gray-900 mb-3 tracking-wide">
                  24/7 Support
                </h3>
                <p className="text-gray-600 leading-relaxed font-light text-lg">
                  Round-the-clock technical support and educational consultancy services
                </p>
              </div>
            </div>

            {/* Collaborative Learning */}
            <div className="group flex items-start space-x-8 p-6 hover:bg-gray-50 rounded-2xl transition-all duration-300">
              <div className="flex-shrink-0">
                <div className="w-16 h-16 bg-gray-900 text-white rounded-full flex items-center justify-center text-2xl font-light group-hover:scale-110 transition-transform duration-300">
                  03
                </div>
              </div>
              <div className="flex-1 pt-2">
                <h3 className="text-2xl font-light text-gray-900 mb-3 tracking-wide">
                  Collaborative Learning
                </h3>
                <p className="text-gray-600 leading-relaxed font-light text-lg">
                  Foster teamwork with advanced group features and real-time collaboration tools
                </p>
              </div>
            </div>

            {/* Advanced Analytics */}
            <div className="group flex items-start space-x-8 p-6 hover:bg-gray-50 rounded-2xl transition-all duration-300">
              <div className="flex-shrink-0">
                <div className="w-16 h-16 bg-gray-900 text-white rounded-full flex items-center justify-center text-2xl font-light group-hover:scale-110 transition-transform duration-300">
                  04
                </div>
              </div>
              <div className="flex-1 pt-2">
                <h3 className="text-2xl font-light text-gray-900 mb-3 tracking-wide">
                  Advanced Analytics
                </h3>
                <p className="text-gray-600 leading-relaxed font-light text-lg">
                  Deep insights into learning patterns and institutional performance metrics
                </p>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-12">
            {/* Lightning Performance */}
            <div className="group flex items-start space-x-8 p-6 hover:bg-gray-50 rounded-2xl transition-all duration-300">
              <div className="flex-shrink-0">
                <div className="w-16 h-16 bg-gray-900 text-white rounded-full flex items-center justify-center text-2xl font-light group-hover:scale-110 transition-transform duration-300">
                  05
                </div>
              </div>
              <div className="flex-1 pt-2">
                <h3 className="text-2xl font-light text-gray-900 mb-3 tracking-wide">
                  Lightning Performance
                </h3>
                <p className="text-gray-600 leading-relaxed font-light text-lg">
                  Optimized infrastructure ensuring instant access and seamless user experience
                </p>
              </div>
            </div>

            {/* Student-Centric */}
            <div className="group flex items-start space-x-8 p-6 hover:bg-gray-50 rounded-2xl transition-all duration-300">
              <div className="flex-shrink-0">
                <div className="w-16 h-16 bg-gray-900 text-white rounded-full flex items-center justify-center text-2xl font-light group-hover:scale-110 transition-transform duration-300">
                  06
                </div>
              </div>
              <div className="flex-1 pt-2">
                <h3 className="text-2xl font-light text-gray-900 mb-3 tracking-wide">
                  Student-Centric
                </h3>
                <p className="text-gray-600 leading-relaxed font-light text-lg">
                  Designed with students at heart, promoting engagement and academic success
                </p>
              </div>
            </div>

            {/* Global Reach */}
            <div className="group flex items-start space-x-8 p-6 hover:bg-gray-50 rounded-2xl transition-all duration-300">
              <div className="flex-shrink-0">
                <div className="w-16 h-16 bg-gray-900 text-white rounded-full flex items-center justify-center text-2xl font-light group-hover:scale-110 transition-transform duration-300">
                  07
                </div>
              </div>
              <div className="flex-1 pt-2">
                <h3 className="text-2xl font-light text-gray-900 mb-3 tracking-wide">
                  Global Reach
                </h3>
                <p className="text-gray-600 leading-relaxed font-light text-lg">
                  Multi-language support and cultural adaptability for worldwide deployment
                </p>
              </div>
            </div>

            {/* Proven Excellence */}
            <div className="group flex items-start space-x-8 p-6 hover:bg-gray-50 rounded-2xl transition-all duration-300">
              <div className="flex-shrink-0">
                <div className="w-16 h-16 bg-gray-900 text-white rounded-full flex items-center justify-center text-2xl font-light group-hover:scale-110 transition-transform duration-300">
                  08
                </div>
              </div>
              <div className="flex-1 pt-2">
                <h3 className="text-2xl font-light text-gray-900 mb-3 tracking-wide">
                  Proven Excellence
                </h3>
                <p className="text-gray-600 leading-relaxed font-light text-lg">
                  Trusted by leading educational institutions with measurable success outcomes
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Stats Section */}
        <div className="border-t border-gray-200 ">
          <div className="grid md:grid-cols-4 gap-8 text-center">
          </div>
        </div>
      </div>
    </div>
  );
};

export default WhyUs;
