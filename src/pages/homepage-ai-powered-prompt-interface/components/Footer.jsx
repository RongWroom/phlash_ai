import React from 'react';

// TODO: Consider replacing these placeholder SVGs with a dedicated icon library 
// (e.g., Heroicons, React Icons) or more refined custom SVGs for better consistency and maintainability.

const Footer = () => {
  return (
    <footer className="bg-white py-12 md:py-16"> {/* Pure white background, generous padding */}
      <div className="container mx-auto px-6 max-w-screen-xl"> {/* Consistent with design principles */}
        <div className="flex flex-col md:flex-row justify-between items-center text-center md:text-left">
          <div className="text-sm text-neutral-600 mb-6 md:mb-0"> {/* Secondary text color, adjusted margin */}
            &copy; {new Date().getFullYear()} Phlash AI. All rights reserved.
          </div>
          <div className="flex items-center space-x-6">
            {/* Twitter/X Icon */}
            <a 
              href="/twitter" // Replace with actual social media link
              aria-label="Twitter"
              className="text-neutral-500 hover:text-cyan-600 transition-all duration-300 ease-in-out transform hover:scale-110"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 md:w-6 md:h-6"><path d="M12 2.03998C6.49609 2.03998 2.01562 6.52045 2.01562 12.0244C2.01562 17.5283 6.49609 22.0088 12 22.0088C17.5039 22.0088 21.9844 17.5283 21.9844 12.0244C21.9844 6.52045 17.5039 2.03998 12 2.03998ZM16.8906 10.0361C16.9687 10.1728 16.9844 10.3361 16.9844 10.4994C16.9844 14.083 14.4062 18.1611 9.57812 18.1611C7.75781 18.1611 6.10938 17.6377 4.78125 16.7549C5.03125 16.7814 5.28125 16.7941 5.53125 16.7941C6.96875 16.7941 8.26562 16.3136 9.28125 15.4679C7.92188 15.4414 6.79688 14.5451 6.42188 13.3097C6.60938 13.3361 6.79688 13.3494 7.00000 13.3494C7.28125 13.3494 7.54688 13.3097 7.79688 13.2431C6.37500 12.9533 5.32812 11.6564 5.32812 10.1005V10.0609C5.75000 10.3097 6.25000 10.4533 6.78125 10.4814C5.90625 9.89154 5.31250 8.87201 5.31250 7.71576C5.31250 7.07611 5.48438 6.49350 5.78125 5.99350C7.31250 7.89154 9.45312 9.06049 11.8750 9.18451C11.8281 8.94623 11.7969 8.69428 11.7969 8.44232C11.7969 6.73139 13.1562 5.37201 14.8672 5.37201C15.7187 5.37201 16.4687 5.73139 17.0000 6.29096C17.6562 6.16693 18.2812 5.91498 18.8281 5.56830C18.6094 6.24310 18.1562 6.80267 17.5625 7.16201C18.1406 7.08978 18.6875 6.94623 19.1875 6.73139C18.7812 7.31146 18.2656 7.79193 17.6562 8.16400L16.8906 10.0361Z"/></svg>
            </a>
            {/* LinkedIn Icon */}
            <a 
              href="/linkedin" // Replace with actual social media link
              aria-label="LinkedIn"
              className="text-neutral-500 hover:text-cyan-600 transition-all duration-300 ease-in-out transform hover:scale-110"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 md:w-6 md:h-6"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.225 0z"/></svg>
            </a>
            {/* GitHub Icon */}
            <a 
              href="/github" // Replace with actual social media link
              aria-label="GitHub"
              className="text-neutral-500 hover:text-cyan-600 transition-all duration-300 ease-in-out transform hover:scale-110"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 md:w-6 md:h-6"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
