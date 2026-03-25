import React, { useEffect, useState } from 'react';
import { fetchOrders } from '../api/index'; // API funksiyasini import qilamiz
import { useNavigate } from 'react-router-dom';

const Profile = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  
  const user = JSON.parse(localStorage.getItem('user'));
  const userId = user?.id || user?.user_id;

  useEffect(() => {
    const loadMyOrders = async () => {
      if (!userId) {
        setLoading(false);
        return;
      }
      try {
        // API faylingizdagi fetchOrders funksiyasidan foydalanamiz
        const res = await fetchOrders(); 
        
        // Faqat shu userga tegishli orderlarni filtrlaymiz
        const myOrders = res.data.filter(order => order.user_id === userId);
        setOrders(myOrders);
      } catch (error) {
        console.error("Buyurtmalarni yuklashda xato:", error);
      } finally {
        setLoading(false);
      }
    };

    loadMyOrders();
  }, [userId]);

  // Tizimdan chiqish funksiyasi
  const handleLogout = () => {
    if (window.confirm("Tizimdan chiqmoqchimisiz?")) {
      localStorage.removeItem('user');
      navigate('/login');
      window.location.reload(); // Headerdagi holat yangilanishi uchun
    }
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case 'pending': return "bg-amber-100 text-amber-600 border border-amber-200";
      case 'completed': return "bg-emerald-100 text-emerald-600 border border-emerald-200";
      case 'cancelled': return "bg-rose-100 text-rose-600 border border-rose-200";
      default: return "bg-slate-100 text-slate-600";
    }
  };

  if (loading) return (
    <div className="flex justify-center items-center h-screen">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
    </div>
  );

  return (
    <div className="container mx-auto p-6 min-h-screen pb-20">
      {/* Profil Card */}
      <div className="bg-white rounded-[3rem] p-8 shadow-sm border mb-10 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex flex-col md:flex-row items-center gap-6 text-center md:text-left">
          <div className="w-28 h-28 bg-gradient-to-br from-blue-600 to-blue-400 rounded-[2.5rem] flex items-center justify-center text-white text-5xl font-black shadow-xl shadow-blue-100">
            {user?.name ? user.name[0].toUpperCase() : 'U'}
          </div>
          <div>
            <h2 className="text-3xl font-black text-gray-800 tracking-tight">{user?.name}</h2>
            <p className="text-gray-400 font-medium">{user?.email}</p>
            <div className="flex gap-2 mt-3 justify-center md:justify-start">
              <span className="px-4 py-1 bg-blue-50 text-blue-600 rounded-xl text-xs font-bold uppercase tracking-wider">
                {user?.role || 'Mijoz'}
              </span>
            </div>
          </div>
        </div>
        
        <button 
          onClick={handleLogout}
          className="bg-rose-50 text-rose-500 px-8 py-3 rounded-2xl font-bold hover:bg-rose-500 hover:text-white transition-all active:scale-95 border border-rose-100"
        >
          Tizimdan chiqish
        </button>
      </div>

      <div className="flex items-center justify-between mb-8">
        <h3 className="text-2xl font-black border-l-8 border-blue-600 pl-4 uppercase italic">
          Buyurtmalarim <span className="text-blue-600 ml-2">({orders.length})</span>
        </h3>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white p-20 rounded-[3rem] text-center border shadow-sm flex flex-col items-center">
          <div className="text-6xl mb-4">📦</div>
          <p className="text-gray-400 text-xl font-bold">Sizda hali buyurtmalar mavjud emas</p>
          <button onClick={() => navigate('/')} className="mt-6 text-blue-600 font-bold hover:underline">Xaridni boshlash →</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5">
          {orders.map((order) => (
            <div key={order.id} className="bg-white p-6 rounded-[2.5rem] border shadow-sm flex flex-col md:flex-row items-center justify-between gap-6 hover:shadow-xl hover:border-blue-100 transition-all group">
              <div className="flex items-center gap-6 w-full md:w-auto">
                <div className="w-24 h-24 bg-gray-50 rounded-[2rem] p-3 group-hover:bg-blue-50 transition-colors">
                  <img 
                    src={order.product?.image || 'https://via.placeholder.com/150'} 
                    alt="" 
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="flex-1">
                  <h4 className="font-black text-gray-800 text-xl leading-tight mb-1">
                    {order.product?.name || "Mahsulot nomi mavjud emas"}
                  </h4>
                  <div className="flex flex-wrap gap-x-4 gap-y-1">
                    <p className="text-sm text-gray-400 font-bold uppercase tracking-tighter">
                      ID: <span className="text-gray-600">#{order.id}</span>
                    </p>
                    <p className="text-sm text-gray-400 font-bold uppercase tracking-tighter">
                      Sana: <span className="text-gray-600">{new Date(order.createdAt).toLocaleDateString()}</span>
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-row md:flex-col items-center md:items-end justify-between w-full md:w-auto border-t md:border-0 pt-4 md:pt-0 gap-4">
                <div className="text-right">
                  <p className="text-gray-400 text-xs font-bold uppercase mb-1">Jami summa</p>
                  <p className="text-3xl font-black text-blue-600 tracking-tighter">${order.totalPrice}</p>
                </div>
                <span className={`px-5 py-2 rounded-2xl text-[10px] font-black uppercase tracking-widest ${getStatusStyle(order.status)}`}>
                  {order.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Profile;