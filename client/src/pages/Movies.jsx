import React from 'react';
import CartoonGrid from '../components/CartoonGrid';

const Movies = () => {
  return (
    <div className="min-vh-100 bg-dark">
      <CartoonGrid title="Movies" fetchUrl="http://localhost:5000/api/cartoons?type=Movie" />
    </div>
  );
};

export default Movies;
