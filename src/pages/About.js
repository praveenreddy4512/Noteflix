import React from 'react';
import { Link } from 'react-router-dom';

const Feature = ({ emoji, title, children }) => (
  <div className="bg-white/95 p-6 rounded-xl shadow-sm border border-gray-100">
    <div className="text-3xl mb-3">{emoji}</div>
    <h3 className="font-semibold text-lg mb-2">{title}</h3>
    <p className="text-sm text-gray-600">{children}</p>
  </div>
);

const About = () => {
  return (
    <div className="py-12 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Hero */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl text-white p-10 shadow-lg mb-8">
          <div className="md:flex md:items-center md:justify-between">
            <div className="md:w-2/3">
              <h1 className="text-4xl md:text-5xl font-extrabold leading-tight">About NoteFlix</h1>
              <p className="mt-4 text-blue-100 max-w-2xl">
                A friendly place to share, discover and organize study notes. We make learning
                collaborative, discoverable, and fast — built for students by students.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link to="/notes" className="bg-white text-blue-600 font-semibold px-4 py-2 rounded-lg shadow-sm">
                  Browse Notes
                </Link>
                <Link to="/upload" className="bg-white/10 border border-white text-white px-4 py-2 rounded-lg">
                  Upload a Note
                </Link>
              </div>
            </div>

            <div className="hidden md:block md:w-1/3 mt-6 md:mt-0">
              <div className="bg-white/10 rounded-xl p-6">
                <div className="text-sm text-blue-100">Quick stats</div>
                <div className="mt-4 grid grid-cols-2 gap-4 text-white">
                  <div className="text-center">
                    <div className="text-2xl font-bold">1.2K+</div>
                    <div className="text-xs opacity-80">Notes</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">4.8</div>
                    <div className="text-xs opacity-80">Avg Rating</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Features */}
        <div className="grid gap-6 md:grid-cols-3 mb-8">
          <Feature emoji="📚" title="Curated Content">
            Find high-quality notes organized by course, subject and popularity — hand-picked by the
            community.
          </Feature>
          <Feature emoji="🔍" title="Fast Discovery">
            Search, filter, and sort notes quickly so you can find the materials you need in seconds.
          </Feature>
          <Feature emoji="🤝" title="Share & Collaborate">
            Upload your notes, collaborate with classmates, and help others learn. Contribution is
            simple and instant.
          </Feature>
        </div>

        {/* Mission and Team */}
        <div className="bg-white/95 p-8 rounded-xl shadow-sm border border-gray-100 mb-8">
          <div className="md:flex md:gap-8">
            <div className="md:w-2/3">
              <h2 className="text-2xl font-semibold mb-2">Our Mission</h2>
              <div className="text-gray-700 space-y-4">
                <p>
                  We believe learning is better when people share what they know. NoteFlix exists to
                  reduce the friction between discovery, contribution, and collaboration so that
                  every student can find and publish useful study materials quickly.
                </p>

                <p>
                  Our goals are simple: make high-quality notes discoverable, make contribution easy,
                  and foster a respectful, supportive community. We prioritize organization and
                  searchability so learners can spend their time studying — not searching.
                </p>

                <p>
                  Accessibility and inclusivity guide our product choices. We aim to support a wide
                  range of formats and provide clear metadata (course, subject, tags) so resources
                  are usable by as many students as possible. We also encourage contributors to add
                  short summaries and learning objectives to help others quickly evaluate content.
                </p>

                <p>
                  Quality and trust matter. Community-driven signals (ratings, comments, and
                  curator picks) help surface reliable materials, while user controls protect
                  privacy and ownership. NoteFlix is built so creators retain control over what
                  they share and how it's licensed.
                </p>

                <p>
                  Long-term, we want NoteFlix to be a place where students save time, learn more
                  effectively, and contribute back to the community — a lightweight, sustainable
                  resource library built together.
                </p>
              </div>
            </div>

            <div className="md:w-1/3 mt-6 md:mt-0">
              <h3 className="text-lg font-medium mb-3">Meet the Team</h3>
              <div className="grid gap-3">
                <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-100">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold">K</div>
                  <div className="flex-1">
                    <div className="font-semibold">Kolli Sai Praveen Reddy</div>
                    <a href="https://github.com/praveenreddy4512" target="_blank" rel="noopener noreferrer" className="text-sm text-blue-600 hover:underline">github.com/praveenreddy4512</a>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-100">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-green-500 to-teal-600 flex items-center justify-center text-white font-bold">B</div>
                  <div className="flex-1">
                    <div className="font-semibold">B. Anand Emmanuel Raju</div>
                    <a href="https://github.com/5eisenBerg" target="_blank" rel="noopener noreferrer" className="text-sm text-blue-600 hover:underline">github.com/5eisenBerg</a>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-100">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-pink-600 flex items-center justify-center text-white font-bold">A</div>
                  <div className="flex-1">
                    <div className="font-semibold">Aditya Goutam</div>
                    <a href="https://github.com/AGMaster009" target="_blank" rel="noopener noreferrer" className="text-sm text-blue-600 hover:underline">github.com/AGMaster009</a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center py-8">
          <h3 className="text-xl font-semibold mb-3">Ready to contribute?</h3>
          <p className="text-gray-600 mb-4">Upload your notes or browse what others have shared.</p>
          <div className="flex items-center justify-center gap-3">
            <Link to="/upload" className="bg-blue-600 text-white px-5 py-3 rounded-lg font-semibold">Upload a Note</Link>
            <Link to="/notes" className="border border-gray-200 px-5 py-3 rounded-lg">Browse Notes</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
