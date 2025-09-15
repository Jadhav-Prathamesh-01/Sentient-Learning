import React from 'react';

const About = () => {
  return (
    <div className="w-full min-h-screen bg-white py-20 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Main Title */}
        <div className="text-center mb-20">
          <h1 className="text-6xl md:text-7xl font-light text-gray-900 mb-8 tracking-tight">
            About Sentient AI
          </h1>
          <div className="w-24 h-1 bg-gray-900 mx-auto mb-8"></div>
          <p className="text-xl md:text-2xl text-gray-600 max-w-5xl mx-auto leading-relaxed font-light">
            We're on a mission to revolutionize primary education in India through AI-powered learning companions that make learning personal, engaging, and effective.
          </p>
        </div>

        {/* Content Grid */}
        <div className="grid lg:grid-cols-2 gap-20 items-start mb-24">
          {/* Our Mission */}
          <div className="bg-white p-10 border-l-4 border-gray-900">
            <h2 className="text-4xl font-light text-gray-900 mb-8 tracking-wide">Our Mission</h2>
            <p className="text-gray-700 leading-relaxed mb-8 text-lg font-light">
              To democratize quality education by creating AI-powered learning companions that adapt to every child's unique learning style, making education more personalized, engaging, and effective for students across India.
            </p>
            <p className="text-gray-600 leading-relaxed font-light text-lg">
              We believe that every child deserves access to world-class education, regardless of their location, economic background, or learning differences. Our AI companions bridge the gap between traditional teaching methods and modern learning needs.
            </p>
          </div>

          {/* Our Vision */}
          <div className="bg-white p-10 border-l-4 border-gray-900">
            <h2 className="text-4xl font-light text-gray-900 mb-8 tracking-wide">Our Vision</h2>
            <p className="text-gray-700 leading-relaxed mb-8 text-lg font-light">
              To become India's leading educational technology platform, empowering millions of students with AI-driven personalized learning experiences that foster creativity, critical thinking, and lifelong learning.
            </p>
            <p className="text-gray-600 leading-relaxed font-light text-lg">
              We envision a future where every Indian child has access to a personal AI tutor that understands their strengths, challenges, and interests, helping them reach their full potential while maintaining the joy of learning.
            </p>
          </div>
        </div>

        {/* Features Section */}
        <div className="border-t border-gray-200 pt-16">
          <div className="grid md:grid-cols-3 gap-12">
            <div className="text-center">
              <h3 className="text-2xl font-light text-gray-900 mb-6 tracking-wide">Personalized Learning</h3>
              <p className="text-gray-600 leading-relaxed font-light">
                AI companions that adapt to each child's unique learning style and pace, ensuring optimal educational outcomes.
              </p>
            </div>

            <div className="text-center">
              <h3 className="text-2xl font-light text-gray-900 mb-6 tracking-wide">Accessible Education</h3>
              <p className="text-gray-600 leading-relaxed font-light">
                Breaking barriers to provide quality education across all backgrounds, locations, and economic circumstances.
              </p>
            </div>

            <div className="text-center">
              <h3 className="text-2xl font-light text-gray-900 mb-6 tracking-wide">Innovation Driven</h3>
              <p className="text-gray-600 leading-relaxed font-light">
                Cutting-edge AI technology to foster creativity, critical thinking, and lifelong learning habits.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
