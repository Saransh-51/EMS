const Footer = () => {
  return (
    <footer className="mt-20 bg-gradient-to-b from-gray-50 to-gray-100 border-t border-gray-200">
      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          {/* Brand Section */}
          <div className="flex flex-col items-center md:items-start text-center md:text-left">
            <h3 className="text-2xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent mb-2">
              CUEngage © 2025
            </h3>
            <p className="text-gray-700 font-semibold mb-3">All Rights Reserved</p>
            <p className="text-gray-600 text-sm leading-relaxed">
              Made with <span className="text-red-600 text-lg">❤</span> by{" "}
              <a
                className="text-orange-600 hover:text-orange-700 font-bold transition-colors"
                href="https://instagram.com/chitkarau"
                target="_blank"
                rel="noopener noreferrer"
              >
                NewEraWeb (NEW)
              </a>
            </p>
          </div>

          {/* Social Connect Section */}
          <div className="flex flex-col items-center">
            <h4 className="text-lg font-bold text-gray-900 mb-4">Connect with Us</h4>
            <div className="flex justify-center space-x-6">
              <a
                href="https://instagram.com/chitkarau"
                className="text-pink-600 hover:text-pink-700 transition-all duration-300 transform hover:scale-125 p-2 rounded-lg hover:bg-pink-50"
                aria-label="Instagram"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5"></rect>
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5"></line>
                </svg>
              </a>
              <a
                href="https://www.facebook.com/ChitkaraU"
                className="text-blue-600 hover:text-blue-700 transition-all duration-300 transform hover:scale-125 p-2 rounded-lg hover:bg-blue-50"
                aria-label="Facebook"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                </svg>
              </a>
            </div>
          </div>

          {/* About Section */}
          <div className="flex flex-col items-center md:items-end text-center md:text-right">
            <h4 className="text-lg font-bold text-gray-900 mb-4">About CUEngage</h4>
            <p className="text-gray-700 text-sm leading-relaxed font-medium">
              CUEngage is dedicated to creating unforgettable experiences for
              students through engaging events and activities.
            </p>
            <p className="text-gray-600 text-sm leading-relaxed mt-3">
              Join us as we celebrate creativity, talent, and collaboration within
              our community.
            </p>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-gray-300 pt-6">
          <div className="text-center">
            <p className="text-gray-600 text-sm font-medium">
              © 2025 CUEngage. Built with passion for Chitkara University.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
