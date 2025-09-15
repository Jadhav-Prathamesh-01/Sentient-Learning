import React from 'react';

const Trust = () => {
  return (
    <div className="w-full min-h-screen bg-white py-20 px-4 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0">
        <div className="absolute top-20 left-10 w-2 h-2 bg-blue-400 rounded-full opacity-60 animate-pulse"></div>
        <div className="absolute top-40 right-20 w-1 h-1 bg-purple-400 rounded-full opacity-40 animate-pulse delay-500"></div>
        <div className="absolute bottom-32 left-1/4 w-1.5 h-1.5 bg-cyan-400 rounded-full opacity-50 animate-pulse delay-1000"></div>
        <div className="absolute bottom-20 right-1/3 w-1 h-1 bg-pink-400 rounded-full opacity-30 animate-pulse delay-1500"></div>
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Header Section */}
        <div className="text-center mb-20">
          <div className="inline-block mb-6">
            <span className="text-sm font-medium text-gray-600 uppercase tracking-[0.3em] mb-6 block">
              Real Stories, Real Impact
            </span>
            <h1 className="text-6xl md:text-7xl lg:text-8xl font-extralight text-black mb-4 tracking-tighter leading-none">
              Trusted by
            </h1>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-light text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-purple-600 to-cyan-600 tracking-tight">
              Educators Across India
            </h2>
          </div>
          <p className="text-xl text-gray-700 max-w-4xl mx-auto leading-relaxed font-light mt-8">
            See how Sentient AI is making a difference in classrooms and homes nationwide.
          </p>
        </div>

        {/* Testimonials Grid */}
        <div className="grid lg:grid-cols-3 gap-8 mb-16">
          {/* Testimonial 1 - Teacher */}
          <div className="group relative">
            <div className="bg-gray-50 border border-gray-200 rounded-3xl p-8 hover:bg-gray-100 hover:border-gray-300 transition-all duration-500 transform hover:-translate-y-2 hover:shadow-xl">
              {/* Quote Icon */}
              <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h4v10h-10z"/>
                </svg>
              </div>

              {/* Testimonial Text */}
              <p className="text-gray-800 text-lg leading-relaxed mb-8 font-light">
                "Sentient AI has transformed how my students engage with learning. The AI companions make complex concepts simple and fun!"
              </p>

              {/* Profile */}
              <div className="flex items-center">
                <div className="w-14 h-14 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold text-lg mr-4">
                  PS
                </div>
                <div>
                  <h4 className="text-gray-900 font-medium text-lg">Priya Sharma</h4>
                  <p className="text-gray-600 text-sm">Primary School Teacher</p>
                  <p className="text-gray-500 text-sm">Delhi</p>
                </div>
              </div>
            </div>
          </div>

          {/* Testimonial 2 - Parent */}
          <div className="group relative lg:mt-12">
            <div className="bg-gray-50 border border-gray-200 rounded-3xl p-8 hover:bg-gray-100 hover:border-gray-300 transition-all duration-500 transform hover:-translate-y-2 hover:shadow-xl">
              {/* Quote Icon */}
              <div className="w-12 h-12 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h4v10h-10z"/>
                </svg>
              </div>

              {/* Testimonial Text */}
              <p className="text-gray-800 text-lg leading-relaxed mb-8 font-light">
                "My daughter loves her AI learning buddy. Her grades have improved significantly, and she actually looks forward to studying now."
              </p>

              {/* Profile */}
              <div className="flex items-center">
                <div className="w-14 h-14 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full flex items-center justify-center text-white font-semibold text-lg mr-4">
                  RK
                </div>
                <div>
                  <h4 className="text-gray-900 font-medium text-lg">Rajesh Kumar</h4>
                  <p className="text-gray-600 text-sm">Parent</p>
                  <p className="text-gray-500 text-sm">Mumbai</p>
                </div>
              </div>
            </div>
          </div>

          {/* Testimonial 3 - Principal */}
          <div className="group relative">
            <div className="bg-gray-50 border border-gray-200 rounded-3xl p-8 hover:bg-gray-100 hover:border-gray-300 transition-all duration-500 transform hover:-translate-y-2 hover:shadow-xl">
              {/* Quote Icon */}
              <div className="w-12 h-12 bg-gradient-to-r from-cyan-600 to-blue-600 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h4v10h-10z"/>
                </svg>
              </div>

              {/* Testimonial Text */}
              <p className="text-gray-800 text-lg leading-relaxed mb-8 font-light">
                "The progress tracking and analytics help us identify students who need extra support. It's revolutionizing education."
              </p>

              {/* Profile */}
              <div className="flex items-center">
                <div className="w-14 h-14 bg-gradient-to-r from-cyan-600 to-blue-600 rounded-full flex items-center justify-center text-white font-semibold text-lg mr-4">
                  AP
                </div>
                <div>
                  <h4 className="text-gray-900 font-medium text-lg">Dr. Anita Patel</h4>
                  <p className="text-gray-600 text-sm">School Principal</p>
                  <p className="text-gray-500 text-sm">Bangalore</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Trust Indicators */}
        <div className="border-t border-gray-200 pt-16">
          <div className="grid md:grid-cols-4 gap-8 text-center">
            <div className="group">
              <div className="text-4xl font-extralight text-gray-900 mb-3 group-hover:text-blue-600 transition-colors duration-300">
                250+
              </div>
              <p className="text-gray-600 font-light tracking-wide">Schools</p>
            </div>
            <div className="group">
              <div className="text-4xl font-extralight text-gray-900 mb-3 group-hover:text-purple-600 transition-colors duration-300">
                50,000+
              </div>
              <p className="text-gray-600 font-light tracking-wide">Students</p>
            </div>
            <div className="group">
              <div className="text-4xl font-extralight text-gray-900 mb-3 group-hover:text-cyan-600 transition-colors duration-300">
                15+
              </div>
              <p className="text-gray-600 font-light tracking-wide">Cities</p>
            </div>
            <div className="group">
              <div className="text-4xl font-extralight text-gray-900 mb-3 group-hover:text-pink-600 transition-colors duration-300">
                96%
              </div>
              <p className="text-gray-600 font-light tracking-wide">Satisfaction</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Trust;
