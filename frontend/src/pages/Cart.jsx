import React, { useEffect, useState } from 'react';
import { fetchCart, removeFromCart, createOrder, } from '../api/index';

const Cart = () => {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false); 
  const [orderStatus, setOrderStatus] = useState('idle'); // idle, loading, success

  const user = JSON.parse(localStorage.getItem('user'));
  const userId = user?.id || user?.user_id;

  const loadCart = async () => {
    if (!userId) return setLoading(false);
    try {
      setLoading(true);
      const res = await fetchCart(userId);
      // Backend strukturangizga binoan: res.data.products
      if (res.data && Array.isArray(res.data.products)) {
        setCartItems(res.data.products);
      } else {
        setCartItems([]);
      }
    } catch (error) {
      console.error("Savatni yuklashda xato:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCart();
  }, [userId]);

  const handleRemove = async (productId) => {
    try {
      await removeFromCart({ user_id: userId, product_id: productId });
      loadCart();
    } catch (error) {
      alert("O'chirishda xatolik");
    }
  };

  const totalPrice = cartItems.reduce((sum, p) => sum + (Number(p.price) || 0), 0);

  // --- BUYURTMANI TASDIQLASH ---
  const handleConfirmOrder = async () => {
    if (cartItems.length === 0) return;

    try {
      setOrderStatus('loading');
      
      /**
       * MUHIM: Sizning backend modelida (order.js) product_id majburiy.
       * Shuning uchun har bir mahsulotni alohida order sifatida yuboramiz.
       */
      const orderPromises = cartItems.map((product) => {
        return createOrder({
          user_id: userId,
          product_id: product.id, // 400 xatosini yo'qotish uchun bu shart!
          totalPrice: product.price,
          status: "pending"
        });
      });

      // Barcha orderlar serverga yuborilishini kutamiz
      await Promise.all(orderPromises);
      
      setOrderStatus('success');
      
      // Savatni backendda ham tozalash (agar route bo'lsa) 
      // bo'lmasa frontendda tozalaymiz:
      setCartItems([]); 

      setTimeout(() => {
        setShowModal(false);
        setOrderStatus('idle');
      }, 3000);

    } catch (error) {
      // 400 xatosi aynan shu yerda ushlanadi
      console.error("Xatolik tafsiloti:", error.response?.data);
      alert("Xatolik: " + (error.response?.data || "Buyurtma berishda muammo"));
      setOrderStatus('idle');
    }
  };

  if (loading) return <div className="text-center p-10 font-black text-blue-600">Yuklanmoqda...</div>;

  return (
    <div className="container mx-auto p-6 min-h-screen">
      <h2 className="text-3xl font-black mb-8 border-l-8 border-yellow-400 pl-4 uppercase">Savat</h2>
      
      {cartItems.length === 0 && orderStatus !== 'success' ? (
        <div className="bg-white p-20 rounded-[3rem] text-center border shadow-sm text-gray-400">
          Savat bo'sh 🛒
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            {cartItems.map((product) => (
              <div key={product.id} className="bg-white p-5 rounded-3xl shadow-sm flex items-center justify-between border">
                <div className="flex items-center gap-4">
                  <img src={product.image} className="w-20 h-20 object-contain" alt="" />
                  <div>
                    <h4 className="font-bold text-gray-800">{product.name}</h4>
                    <p className="text-blue-600 font-black text-xl">${product.price}</p>
                  </div>
                </div>
                <button 
                  onClick={() => handleRemove(product.id)}
                  className="text-red-500 hover:bg-red-50 px-4 py-2 rounded-xl font-bold"
                >
                  O'chirish
                </button>
              </div>
            ))}
          </div>
          
          <div className="bg-white p-8 rounded-[2.5rem] shadow-xl h-fit border sticky top-20">
            <h3 className="text-xl font-bold mb-6 italic">Jami hisob:</h3>
            <p className="text-4xl font-black text-green-600 mb-8">${totalPrice.toLocaleString()}</p>
            <button 
              onClick={() => setShowModal(true)}
              className="w-full bg-blue-600 text-white font-black py-4 rounded-2xl hover:bg-blue-700 shadow-lg transition-all active:scale-95"
            >
              RASMIYLASHTIRISH
            </button>
          </div>
        </div>
      )}

      {/* --- MODAL --- */}
      {showModal && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-[2.5rem] w-full max-w-md p-8 shadow-2xl">
            {orderStatus === 'success' ? (
              <div className="text-center py-6">
                <div className="text-6xl mb-4 animate-bounce">✅</div>
                <h3 className="text-2xl font-black text-gray-800">Rahmat!</h3>
                <p className="text-gray-500">Buyurtmangiz muvaffaqiyatli qabul qilindi.</p>
              </div>
            ) : (
              <div>
                <h3 className="text-2xl font-black mb-4 text-center">Buyurtmani tasdiqlang</h3>
                <div className="bg-gray-50 p-4 rounded-2xl mb-6 text-center">
                  <p className="text-gray-600">Jami to'lov:</p>
                  <p className="text-3xl font-black text-blue-600">${totalPrice}</p>
                </div>
                <div className="flex gap-3">
                  <button 
                    onClick={() => setShowModal(false)}
                    className="flex-1 py-4 bg-gray-100 rounded-2xl font-bold text-gray-500"
                  >
                    Bekor qilish
                  </button>
                  <button 
                    onClick={handleConfirmOrder}
                    disabled={orderStatus === 'loading'}
                    className="flex-1 py-4 bg-green-500 rounded-2xl font-bold text-white shadow-lg hover:bg-green-600 disabled:opacity-50"
                  >
                    {orderStatus === 'loading' ? 'Yuborilmoqda...' : 'Tasdiqlash'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;