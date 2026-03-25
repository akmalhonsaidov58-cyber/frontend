    import React, { useState } from 'react';
    import { register, login } from '../api/index'; // login funksiyasi qo'shildi
    import { useNavigate } from 'react-router-dom';

    const Auth = () => {
    const [isLogin, setIsLogin] = useState(true);
    const [formData, setFormData] = useState({ name: '', email: '', password: '' });
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
        let response;
        
        if (isLogin) {
            // LOGIN QISMI
            // Login qilganda odatda faqat email va password yuboriladi
            response = await login({ 
            email: formData.email, 
            password: formData.password 
            });
        } else {
            // RO'YXATDAN O'TISH QISMI
            response = await register(formData);
        }

        const { data } = response;
        
        // Backenddan kelgan user obyektini saqlash (id va boshqa ma'lumotlar bilan)
        const userData = data.user || data;
        
        if (userData) {
            localStorage.setItem('user', JSON.stringify(userData));
            alert(isLogin ? "Hush kelibsiz!" : "Muvaffaqiyatli ro'yxatdan o'tdingiz!");
            navigate('/');
            window.location.reload(); 
        } else {
            alert("Ma'lumot olishda xatolik yuz berdi");
        }

        } catch (err) {
        console.error(err);
        alert("Xatolik: " + (err.response?.data?.message || "Server bilan aloqa yo'q"));
        }
    };

    return (
        <div className="flex justify-center items-center min-h-screen bg-gray-100 p-4">
        <form onSubmit={handleSubmit} className="bg-white p-8 rounded-3xl shadow-xl w-full max-w-md">
            <h2 className="text-3xl font-black mb-6 text-center text-gray-800">
            {isLogin ? 'Kirish' : 'Ro‘yxatdan o‘tish'}
            </h2>
            
            <div className="space-y-4">
            {!isLogin && (
                <div>
                <label className="block text-sm font-bold text-gray-700 mb-1 ml-1">To'liq ismingiz</label>
                <input 
                    type="text" 
                    placeholder="Ism sharif" 
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all" 
                    onChange={e => setFormData({...formData, name: e.target.value})} 
                    required 
                />
                </div>
            )}

            <div>
                <label className="block text-sm font-bold text-gray-700 mb-1 ml-1">Email manzilingiz</label>
                <input 
                type="email" 
                placeholder="example@mail.com" 
                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all" 
                onChange={e => setFormData({...formData, email: e.target.value})} 
                required 
                />
            </div>

            <div>
                <label className="block text-sm font-bold text-gray-700 mb-1 ml-1">Parolingiz</label>
                <input 
                type="password" 
                placeholder="••••••••" 
                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all" 
                onChange={e => setFormData({...formData, password: e.target.value})} 
                required 
                />
            </div>
            </div>

            <button className="w-full bg-blue-600 text-white py-4 rounded-2xl font-bold text-lg mt-8 hover:bg-blue-700 active:scale-[0.98] transition-all shadow-lg shadow-blue-200">
            {isLogin ? 'Tizimga kirish' : 'Hisob yaratish'}
            </button>

            <p className="mt-6 text-center text-gray-600">
            {isLogin ? "Hisobingiz yo'qmi?" : "Hisobingiz bormi?"} 
            <span 
                onClick={() => setIsLogin(!isLogin)} 
                className="ml-2 text-blue-600 font-bold cursor-pointer hover:underline"
            >
                {isLogin ? "Ro'yxatdan o'ting" : "Kirish qismiga o'ting"}
            </span>
            </p>
        </form>
        </div>
    );
    };

    export default Auth;