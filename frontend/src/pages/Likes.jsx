import React, { useEffect, useState } from 'react';
import { fetchUserLikes, toggleLike, addToCart, fetchComments, createComment } from '../api/index';

const Likes = () => {
  const [likedProducts, setLikedProducts] = useState([]);
  const [allComments, setAllComments] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modal uchun state-lar
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [commentText, setCommentText] = useState("");

  const user = JSON.parse(localStorage.getItem('user'));
  const userId = user?.id || user?.user_id;

  const loadData = async () => {
    if (!userId) {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      // Likelar va izohlarni parallel yuklaymiz
      const [likesRes, commentsRes] = await Promise.all([
        fetchUserLikes(userId),
        fetchComments().catch(() => ({ data: [] }))
      ]);

      setLikedProducts(Array.isArray(likesRes.data) ? likesRes.data : likesRes.data?.likes || []);
      setAllComments(commentsRes.data || []);
    } catch (error) {
      console.error("Ma'lumot yuklashda xato:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [userId]);

  // Modalni ochish
  const openProductModal = (product) => {
    setSelectedProduct(product);
    setCommentText("");
    setIsModalOpen(true);
  };

  // Like o'chirish
  const handleUnlike = async (e, productId) => {
    e.stopPropagation(); // Modal ochilib ketmasligi uchun
    try {
      await toggleLike({ user_id: userId, product_id: productId });
      setLikedProducts(prev => prev.filter(item => item.product_id !== productId));
    } catch (error) {
      alert("Xatolik yuz berdi");
    }
  };

  // Savatga qo'shish
  const handleAddToCart = async (e, productId) => {
    e.stopPropagation(); // Modal ochilib ketmasligi uchun
    try {
      await addToCart({ user_id: userId, product_id: productId });
      alert("Mahsulot savatga qo'shildi! 🛒");
    } catch (error) {
      alert("Savatga qo'shishda xatolik");
    }
  };

  // Izoh yuborish
  const handleSendComment = async () => {
    if (!commentText.trim()) return;
    try {
      await createComment({
        text: commentText,
        user_id: userId,
        product_id: selectedProduct.id
      });
      setCommentText("");
      // Izohlarni qayta yuklash
      const res = await fetchComments();
      setAllComments(res.data || []);
    } catch (error) {
      alert("Izoh qoldirishda xatolik");
    }
  };

  // Likelar sonini sanash (Siz bergan struktura bo'yicha)
  const getLikeCount = (productId) => {
    return likedProducts.filter(l => l.product_id === productId).length;
  };

  if (loading) return (
    <div className="flex justify-center items-center h-screen font-black text-red-500 animate-pulse">
      YUKLANMOQDA...
    </div>
  );

  return (
    <div className="container mx-auto p-6 min-h-screen">
      <h2 className="text-3xl font-black mb-10 border-l-8 border-red-500 pl-4 uppercase italic">
        Saralanganlar ❤️
      </h2>

      {likedProducts.length === 0 ? (
        <div className="bg-white p-20 rounded-[3rem] text-center border shadow-sm">
          <p className="text-gray-400 text-xl font-medium">Hozircha hech narsa yo'q ❄️</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {likedProducts.map((item) => (
            <div 
              key={item.id} 
              onClick={() => openProductModal(item.product)}
              className="bg-white p-6 rounded-[2.5rem] shadow-sm border hover:shadow-2xl transition-all group relative cursor-pointer"
            >
              <button 
                onClick={(e) => handleUnlike(e, item.product_id)}
                className="absolute top-4 right-4 z-10 p-3 bg-red-50 text-red-500 rounded-2xl hover:bg-red-500 hover:text-white transition-all shadow-sm"
              >
                ❤️
              </button>

              <div className="relative h-48 w-full mb-6 overflow-hidden rounded-2xl">
                <img 
                  src={item.product?.image || 'https://via.placeholder.com/300'} 
                  className="h-full w-full object-contain group-hover:scale-110 transition-transform duration-500" 
                  alt={item.product?.name} 
                />
              </div>

              <div className="space-y-2">
                <h4 className="font-bold text-gray-800 text-lg truncate uppercase">
                  {item.product?.name}
                </h4>
                <div className="flex justify-between items-center pt-2">
                  <p className="text-2xl font-black text-blue-600">${item.product?.price}</p>
                  <button 
                    onClick={(e) => handleAddToCart(e, item.product_id)}
                    className="bg-yellow-400 hover:bg-yellow-500 p-3 rounded-2xl shadow-lg transition-all active:scale-90"
                  >
                    
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* --- MODAL (DETALLAR VA IZOHLAR) --- */}
      {isModalOpen && selectedProduct && (
        <div className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/60 backdrop-blur-md p-4 overflow-y-auto">
          <div className="bg-white rounded-[3rem] w-full max-w-4xl max-h-[90vh] overflow-hidden shadow-2xl flex flex-col md:row relative">
            
            <button 
                onClick={() => setIsModalOpen(false)}
                className="absolute top-6 right-6 z-50 w-12 h-12 bg-gray-100 rounded-2xl flex items-center justify-center font-bold hover:bg-red-500 hover:text-white transition-all"
            >✕</button>

            <div className="flex flex-col md:flex-row h-full">
              {/* Rasm tomoni */}
              <div className="md:w-1/2 bg-gray-50 p-10 flex items-center justify-center">
                <img src={selectedProduct.image} alt="" className="max-h-full object-contain drop-shadow-2xl" />
              </div>

              {/* Ma'lumot va Kommentlar tomoni */}
              <div className="md:w-1/2 p-8 flex flex-col h-[600px] md:h-auto">
                <h2 className="text-3xl font-black text-gray-800 uppercase mb-2">{selectedProduct.name}</h2>
                <p className="text-blue-600 text-3xl font-black mb-6">${selectedProduct.price}</p>
                
                <div className="flex gap-3 mb-8">
                  <span className="bg-red-50 text-red-500 px-4 py-2 rounded-xl font-bold text-sm">
                    ❤️ {getLikeCount(selectedProduct.id)} ta like
                  </span>
                  <span className="bg-gray-100 text-gray-600 px-4 py-2 rounded-xl font-bold text-sm">
                    ID: #{selectedProduct.id}
                  </span>
                </div>

                <div className="flex-1 flex flex-col min-h-0">
                  <h4 className="font-bold text-gray-400 uppercase text-xs tracking-widest mb-4">Fikrlar</h4>
                  
                  {/* Kommentlar ro'yxati */}
                  <div className="flex-1 overflow-y-auto pr-2 space-y-4 mb-4 custom-scrollbar">
                    {allComments.filter(c => c.product_id === selectedProduct.id).length > 0 ? (
                      allComments.filter(c => c.product_id === selectedProduct.id).map(comment => (
                        <div key={comment.id} className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
                          <p className="text-gray-700 text-sm leading-relaxed">{comment.text}</p>
                          <span className="text-[10px] text-gray-400 mt-2 block italic">
                            {new Date(comment.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      ))
                    ) : (
                      <p className="text-center text-gray-400 py-10">Hozircha izohlar yo'q...</p>
                    )}
                  </div>

                  {/* Izoh yuborish */}
                  <div className="relative mt-auto">
                    <input 
                      type="text" 
                      className="w-full p-4 bg-gray-100 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 pr-16"
                      placeholder="Izoh qoldiring..."
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleSendComment()}
                    />
                    <button 
                      onClick={handleSendComment}
                      className="absolute right-2 top-2 bottom-2 bg-blue-600 text-white px-4 rounded-xl font-bold text-sm"
                    > OK </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Likes;