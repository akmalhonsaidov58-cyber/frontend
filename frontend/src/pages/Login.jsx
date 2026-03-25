import React, { useState } from 'react';
import { login } from '../api';
import { useNavigate } from 'react-router-dom';

const Login = () => {
  const [form, setForm] = useState({ email: '', password: '', name: 'User' });
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Backendda Login endpointi yo'qligi uchun registratsiya route'ini simulyatsiya qildik
      const { data } = await login(form); 
      localStorage.setItem('user', JSON.stringify(data.user));
      navigate('/');
    } catch (err) { alert("Xatolik yuz berdi"); }
  };

  return (
    <div className="flex justify-center items-center h-screen bg-gray-100">
      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-xl shadow-md w-96">
        <h2 className="text-2xl font-bold mb-6">Tizimga kirish</h2>
        <input type="email" placeholder="Email" className="w-full mb-4 border p-2 rounded" onChange={e => setForm({...form, email: e.target.value})} />
        <input type="password" placeholder="Parol" className="w-full mb-6 border p-2 rounded" onChange={e => setForm({...form, password: e.target.value})} />
        <button className="w-full bg-blue-600 text-white py-2 rounded font-bold">KIRISH</button>
      </form>
    </div>
  );
};

export default Login;