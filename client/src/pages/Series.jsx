import React from 'react';
import CartoonGrid from '../components/CartoonGrid';

const Series = () => {
  return (
    <div className="min-vh-100 bg-dark">
      <CartoonGrid title="Series" fetchUrl="http://localhost:5000/api/cartoons?type=Series" />
    </div>
  );
};

export default Series;
