import React from 'react';
import CartoonGrid from '../components/CartoonGrid';

const Trending = () => {
  return (
    <div className="min-vh-100 bg-dark">
      <CartoonGrid title="Trending Now" fetchUrl="http://localhost:5000/api/cartoons/trending" />
    </div>
  );
};

export default Trending;
