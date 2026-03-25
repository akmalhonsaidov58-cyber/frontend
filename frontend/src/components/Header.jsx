import React from 'react';
import { Link } from 'react-router-dom';

const Header = () => {
  const user = JSON.parse(localStorage.getItem('user'));

  return (
    <nav className="bg-white shadow-md p-4 flex justify-between items-center px-10 sticky top-0 z-[1000]">
      <Link to="/" className="text-2xl font-bold text-blue-600 tracking-tighter uppercase italic">
        My-Store
      </Link>
      
      <div className="space-x-8 flex items-center font-medium">
        <Link to="/" className="hover:text-blue-600 transition-all">Bosh sahifa</Link>
        <Link to="/likes" className="hover:text-blue-600 transition-all">❤️ Likes</Link>
        <Link to="/cart" className="hover:text-blue-600 transition-all">🛒 Savatcha</Link>
        
        {user ? (
          <div className="flex items-center gap-4 border-l pl-6">
            {/* ISMNI BOSGANDA PROFILGA O'TISH QISMI: */}
            <Link 
              to="/profile" 
              className="font-bold text-gray-800 hover:text-blue-600 transition-all flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-xl border border-transparent hover:border-blue-200"
            >
              <span className="w-8 h-8 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center text-sm uppercase">
                {user.name[0]}
              </span>
              {user.name}
            </Link>
            
            <button 
              onClick={() => {
                localStorage.removeItem('user');
                window.location.href = '/auth';
              }}
              className="bg-red-50 text-red-500 px-3 py-1.5 rounded-xl font-bold text-sm hover:bg-red-500 hover:text-white transition-all"
            >
              Chiqish
            </button>
          </div>
        ) : (
          <Link 
            to="/auth" 
            className="bg-blue-600 text-white px-6 py-2 rounded-xl font-bold hover:bg-blue-700 transition-all"
          >
            Kirish
          </Link>
        )}
      </div>
    </nav>
  );
};

export default Header;