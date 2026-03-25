import React, { useEffect, useState } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, Autoplay, EffectFade } from 'swiper/modules';

// Swiper stillari
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import 'swiper/css/effect-fade';

import { 
  fetchBanners, 
  fetchProducts, 
  addToCart, 
  toggleLike, 
  createComment,
  fetchComments,
  getProductLikes // Har bir product uchun like olish
} from '../api/index';

const Home = () => {
  const [banners, setBanners] = useState([]);
  const [products, setProducts] = useState([]);
  const [comments, setComments] = useState([]);
  const [allLikes, setAllLikes] = useState([]); // Har bir product id bo‘yicha count
  const [loading, setLoading] = useState(true);

  // Modal uchun state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [commentText, setCommentText] = useState("");

  const user = JSON.parse(localStorage.getItem('user'));

  const loadData = async () => {
    setLoading(true);
    try {
      // Banner, products va comments parallel olish
      const [bannerRes, productRes, commentRes] = await Promise.all([
        fetchBanners(),
        fetchProducts(),
        fetchComments(),
      ]);

      setBanners(bannerRes.data || []);
      setProducts(productRes.data || []);
      setComments(commentRes.data || []);

      // Har bir product uchun like count olish
      const likeCounts = await Promise.all(
        (productRes.data || []).map(async (p) => {
          const res = await getProductLikes(p.id);
          return { product_id: p.id, count: res.data.length || 0 };
        })
      );
      setAllLikes(likeCounts);

    } catch (error) {
      console.error("Ma'lumot yuklashda xatolik:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAction = async (type, productId, e) => {
    if (e) e.stopPropagation();
    const userId = user?.id || user?.user_id;
    if (!userId) return alert("Iltimos, tizimga kiring! 🔑");

    try {
      if (type === 'cart') {
        await addToCart({ user_id: userId, product_id: productId });
        alert("Savatga qo'shildi! 🛒");
      } else if (type === 'like') {
        await toggleLike({ user_id: userId, product_id: productId });
        loadData(); // Likelar sonini yangilash
      }
    } catch (error) {
      alert("Xatolik yuz berdi");
    }
  };

  const openProductDetails = (product) => {
    setSelectedProduct(product);
    setCommentText("");
    setIsModalOpen(true);
  };

  const handleSendComment = async () => {
    const userId = user?.id || user?.user_id;
    if (!commentText.trim()) return alert("Matn kiriting!");

    try {
      await createComment({
        text: commentText,
        user_id: userId,
        product_id: selectedProduct.id
      });
      setCommentText("");
      loadData(); // Izohlarni yangilash
      alert("Izoh qo'shildi! ✅");
    } catch (error) {
      alert("Xato: Izoh yuborilmadi.");
    }
  };

  // Mahsulot uchun likelar soni
  const getProductLikeCount = (productId) => {
    const productLike = allLikes.find(l => l.product_id === productId);
    return productLike?.count || 0;
  };

  if (loading) return <div className="text-center py-20 font-black text-blue-600 animate-pulse text-2xl">YUKLANMOQDA...</div>;

  return (
    <div className="bg-gray-50 min-h-screen pb-20">
      {/* BANNER QISMI */}
      <section className="h-[300px] md:h-[450px] w-full mb-10 shadow-lg">
        <Swiper 
          modules={[Navigation, Pagination, Autoplay, EffectFade]} 
          effect="fade" 
          navigation 
          pagination={{ clickable: true }} 
          autoplay={{ delay: 5000 }} 
          loop={true} 
          className="h-full w-full"
        >
          {banners.map((banner) => (
            <SwiperSlide key={banner.id}>
              <div className="relative w-full h-full">
                <img src={banner.image} alt="" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/40 flex items-center px-10">
                  <h2 className="text-white text-5xl font-black uppercase tracking-widest">{banner.title}</h2>
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </section>

      {/* MAHSULOTLAR GRID */}
      <div className="container mx-auto px-4">
        <h3 className="text-3xl font-black mb-10 border-l-8 border-blue-600 pl-4 uppercase italic">Mahsulotlar</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
          {products.map((p) => (
            <div 
              key={p.id} 
              onClick={() => openProductDetails(p)}
              className="bg-white rounded-[2rem] shadow-sm hover:shadow-2xl p-5 flex flex-col border border-gray-100 transition-all cursor-pointer group"
            >
              <div className="relative overflow-hidden rounded-2xl mb-4">
                <img src={p.image} alt={p.name} className="h-48 w-full object-contain group-hover:scale-110 transition-transform duration-500" />
                <div className="absolute top-2 right-2 bg-white/80 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-red-500 shadow-sm">
                  ❤️ {getProductLikeCount(p.id)}
                </div>
              </div>
              <h4 className="font-bold text-lg text-gray-800 mb-1">{p.name}</h4>
              <p className="text-blue-600 font-black text-2xl mb-4">${p.price}</p>
              
              <div className="mt-auto flex gap-2">
                <button 
                  onClick={(e) => handleAction('like', p.id, e)} 
                  className="p-3 border-2 border-gray-100 rounded-2xl hover:bg-red-50 transition-colors"
                >
                  ❤️
                </button>
                <button 
                  onClick={(e) => handleAction('cart', p.id, e)} 
                  className="flex-1 bg-blue-600 text-white font-black py-3 rounded-2xl hover:bg-blue-700 shadow-lg shadow-blue-100 transition-all active:scale-95 uppercase text-sm"
                >
                  Savatga
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* MODAL: Mahsulot detallari */}
      {isModalOpen && selectedProduct && (
        <div className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/60 backdrop-blur-md p-4 overflow-y-auto">
          <div className="bg-white rounded-[3rem] w-full max-w-4xl max-h-[90vh] overflow-hidden shadow-2xl flex flex-col md:flex-row">
            
            {/* Chap: Rasm */}
            <div className="md:w-1/2 bg-gray-50 p-10 flex items-center justify-center relative">
               <button 
                onClick={() => setIsModalOpen(false)} 
                className="absolute top-6 left-6 w-10 h-10 bg-white rounded-full shadow-md flex items-center justify-center font-bold text-gray-500 hover:text-black md:hidden"
               >✕</button>
               <img src={selectedProduct.image} alt="" className="max-h-full object-contain drop-shadow-2xl" />
            </div>

            {/* O'ng: Ma'lumotlar va Izohlar */}
            <div className="md:w-1/2 p-8 flex flex-col h-[600px] md:h-auto">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h2 className="text-3xl font-black text-gray-800 leading-tight uppercase">{selectedProduct.name}</h2>
                  <p className="text-blue-600 text-3xl font-black mt-2">${selectedProduct.price}</p>
                </div>
                <button 
                  onClick={() => setIsModalOpen(false)} 
                  className="hidden md:flex w-12 h-12 bg-gray-100 rounded-2xl items-center justify-center font-bold text-gray-400 hover:bg-red-50 hover:text-red-500 transition-all"
                >✕</button>
              </div>

              <div className="flex items-center gap-4 mb-6">
                <span className="bg-red-50 text-red-500 px-4 py-2 rounded-xl font-bold text-sm">
                  ❤️ {getProductLikeCount(selectedProduct.id)} kishiga yoqdi
                </span>
                <span className="bg-blue-50 text-blue-500 px-4 py-2 rounded-xl font-bold text-sm">
                  📦 Stokda: {selectedProduct.stock || 0} ta
                </span>
              </div>

              {/* Izohlar */}
              <div className="flex-1 flex flex-col min-h-0">
                <h4 className="font-bold text-gray-400 uppercase text-xs tracking-widest mb-4">Fikrlar va Izohlar</h4>
                <div className="flex-1 overflow-y-auto pr-2 space-y-4 mb-4 custom-scrollbar">
                  {comments.filter(c => c.product_id === selectedProduct.id).length > 0 ? (
                    comments.filter(c => c.product_id === selectedProduct.id).map(comment => (
                      <div key={comment.id} className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
                        <div className="flex justify-between mb-1">
                           <span className="font-bold text-sm text-blue-600">{comment.user.name}</span>
                           <span className="text-[10px] text-gray-400">{new Date(comment.createdAt).toLocaleDateString()}</span>
                        </div>
                        <p className="text-gray-700 text-sm leading-relaxed">{comment.text}</p>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-10 text-gray-400 italic">Hozircha izohlar mavjud emas. Birinchi bo'lib fikr bildiring!</div>
                  )}
                </div>

                {/* Izoh yozish */}
                <div className="mt-auto pt-4 border-t">
                  <div className="relative">
                    <input 
                      type="text" 
                      className="w-full p-4 bg-gray-100 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 pr-16 text-sm"
                      placeholder="Fikringizni qoldiring..."
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleSendComment()}
                    />
                    <button 
                      onClick={handleSendComment}
                      className="absolute right-2 top-2 bottom-2 bg-blue-600 text-white px-4 rounded-xl font-bold text-sm hover:bg-blue-700 transition-all"
                    >
                      OK
                    </button>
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

export default Home;