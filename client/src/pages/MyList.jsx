import React from 'react';
import CartoonGrid from '../components/CartoonGrid';
import useAuthStore from '../store/authStore';

const MyList = () => {
  const { user } = useAuthStore();
  
  if (!user) {
    return (
      <div className="min-vh-100 bg-dark text-white d-flex align-items-center justify-content-center">
        <h2>Please log in to view your saved items!</h2>
      </div>
    );
  }

  return (
    <div className="min-vh-100 bg-dark pb-5">
      <CartoonGrid title="My Saved List" fetchUrl="http://localhost:5000/api/auth/favorites" />
      <hr className="border-secondary mx-5" />
      <CartoonGrid title="My Liked Videos" fetchUrl="http://localhost:5000/api/auth/likes" />
    </div>
  );
};

export default MyList;
